import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const VALID_CONFIDENCE_TIERS = new Set(['High', 'Moderate', 'Low', 'Unclear']);

function sanitizeString(value: unknown, fallback = '', maxLen = 2500): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

function sanitizeStringArray(value: unknown, maxItems = 15, maxLen = 240): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .slice(0, maxItems)
    .map((item) => item.trim().slice(0, maxLen));
}

async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      const isTransient = msg.includes('429') || msg.includes('503') || msg.includes('UNAVAILABLE');
      if (!isTransient || attempt === maxRetries) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 750 * (attempt + 1)));
    }
  }
  throw lastError;
}

function formatGeminiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error);
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('401') || raw.includes('403')) {
    return {
      status: 500,
      message: 'Gemini API key is missing or unauthorized. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'AI service rate limit reached. Please wait a moment and try again.',
    };
  }
  return {
    status: 500,
    message: 'Unable to complete botanical analysis right now. Please try again.',
  };
}

const IDENTIFICATION_SCHEMA = {
  type: 'object',
  properties: {
    commonName: { type: 'string', description: 'Primary common English name, or "Unclear Plant Specimen" if unidentifiable.' },
    scientificName: { type: 'string', description: 'Binomial Latin botanical name, or "Verification required" if unclear.' },
    family: { type: 'string', description: 'Botanical family (e.g., Lamiaceae), or "Unknown" if unclear.' },
    confidence: { type: 'string', enum: ['High', 'Moderate', 'Low', 'Unclear'] },
    confidenceScore: { type: 'number', description: 'Numeric confidence percentage between 0 and 100.' },
    isUnclear: { type: 'boolean', description: 'True if the image is blurry, non-botanical, poorly lit, or lacks diagnostic plant structures.' },
    unclearReason: { type: 'string', description: 'If unclear, explain what visual detail is missing and what kind of photo to capture next.' },
    visibleParts: {
      type: 'array',
      items: { type: 'string' },
      description: 'Plant structures clearly visible in the photo (e.g., Leaves, Flowers, Fruits, Bark, Roots, Stem).',
    },
    description: { type: 'string', description: 'Concise botanical overview of the plant morphology and identity.' },
    identifyingFeatures: {
      type: 'array',
      items: { type: 'string' },
      description: 'Key diagnostic traits observed in the photo or characteristic of the species.',
    },
    leafCharacteristics: { type: 'string', description: 'Leaf shape, margin, venation, arrangement, and texture.' },
    flowerCharacteristics: { type: 'string', description: 'Inflorescence, color, petal arrangement, or note if flowers are absent.' },
    medicinalParts: {
      type: 'array',
      items: { type: 'string' },
      description: 'Plant parts used traditionally or pharmacologically.',
    },
    traditionalUses: {
      type: 'array',
      items: { type: 'string' },
      description: 'Documented traditional ethnobotanical/Ayurvedic uses (clearly framed as traditional claims, never medical advice).',
    },
    phytochemicals: {
      type: 'array',
      items: { type: 'string' },
      description: 'Well-established active phytochemicals (e.g., Eugenol, Curcumin, Withanolides).',
    },
    scientificEvidence: {
      type: 'string',
      description: 'Summary distinguishing peer-reviewed preclinical/clinical research from unverified traditional claims.',
    },
    traditionalPreparation: {
      type: 'string',
      description: 'Historical preparation forms (e.g., decoction, poultice, infusion) without prescribing personal dosages.',
    },
    safetyWarnings: {
      type: 'string',
      description: 'Important precautions, contraindications, drug interactions, and allergic/toxic lookalike warnings.',
    },
    toxicity: {
      type: 'string',
      description: 'Known toxicity profile (e.g., Non-toxic in culinary amounts, Mildly toxic raw, Toxic — do not ingest).',
    },
    habitat: { type: 'string', description: 'Native range, climate preference, and geographic distribution.' },
    regionalNames: {
      type: 'array',
      items: { type: 'string' },
      description: 'Common regional names (e.g., Hindi, Sanskrit, Tamil, etc.).',
    },
    conservationStatus: { type: 'string', description: 'IUCN or regional conservation status if known, otherwise "Not evaluated / Cultivated".' },
  },
  required: [
    'commonName',
    'scientificName',
    'family',
    'confidence',
    'confidenceScore',
    'isUnclear',
    'unclearReason',
    'visibleParts',
    'description',
    'identifyingFeatures',
    'leafCharacteristics',
    'flowerCharacteristics',
    'medicinalParts',
    'traditionalUses',
    'phytochemicals',
    'scientificEvidence',
    'traditionalPreparation',
    'safetyWarnings',
    'toxicity',
    'habitat',
    'regionalNames',
    'conservationStatus',
  ],
};

const KNOWN_LIBRARY_SLUGS: Array<{ id: string; terms: string[] }> = [
  { id: 'tulsi', terms: ['ocimum tenuiflorum', 'ocimum sanctum', 'tulsi', 'holy basil'] },
  { id: 'neem', terms: ['azadirachta indica', 'neem'] },
  { id: 'ashwagandha', terms: ['withania somnifera', 'ashwagandha', 'indian ginseng'] },
  { id: 'aloe-vera', terms: ['aloe vera', 'aloe barbadensis'] },
  { id: 'turmeric', terms: ['curcuma longa', 'turmeric', 'haldi'] },
  { id: 'amla', terms: ['phyllanthus emblica', 'emblica officinalis', 'amla', 'indian gooseberry'] },
  { id: 'brahmi', terms: ['bacopa monnieri', 'brahmi', 'water hyssop'] },
  { id: 'giloy', terms: ['tinospora cordifolia', 'giloy', 'guduchi'] },
  { id: 'hibiscus', terms: ['hibiscus rosa-sinensis', 'hibiscus', 'gudhal'] },
  { id: 'moringa', terms: ['moringa oleifera', 'moringa', 'drumstick'] },
];

function matchLibrarySlug(commonName: string, scientificName: string): string | undefined {
  const combined = `${commonName} ${scientificName}`.toLowerCase();
  for (const entry of KNOWN_LIBRARY_SLUGS) {
    if (entry.terms.some((term) => combined.includes(term))) {
      return entry.id;
    }
  }
  return undefined;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // 1. Gemini Vision Medicinal Plant Identification
  app.post('/api/identify', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets.',
        });
        return;
      }

      const { imageBase64, mimeType, notes } = req.body ?? {};
      if (typeof imageBase64 !== 'string' || imageBase64.length < 32) {
        res.status(400).json({ error: 'Please provide a valid plant image.' });
        return;
      }

      const normalizedMime = typeof mimeType === 'string' && ALLOWED_MIME_TYPES.has(mimeType.toLowerCase())
        ? (mimeType.toLowerCase() === 'image/jpg' ? 'image/jpeg' : mimeType.toLowerCase())
        : 'image/jpeg';

      const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z+]+;base64,/, '');
      if (cleanBase64.length > 10 * 1024 * 1024) {
        res.status(400).json({ error: 'Image size exceeds 10MB limit. Please upload a smaller image.' });
        return;
      }

      const userNotes = typeof notes === 'string' && notes.trim()
        ? `User field notes: "${notes.trim().slice(0, 400)}".`
        : 'No additional field notes provided.';

      const systemInstruction = `You are HerbVision AI, a rigorous scientific botanist and pharmacognosy researcher.
Analyze the submitted image carefully for diagnostic plant morphology (leaf venation, phyllotaxy, margins, floral anatomy, fruit, bark, or rhizomes).
CRITICAL SAFETY & ACCURACY RULES:
1. Never guess or fabricate an identification. If the image is blurry, heavily obstructed, too dark, lacks diagnostic plant structures, or does not contain a plant, set isUnclear=true, confidence="Unclear", confidenceScore=0, and explain clearly in unclearReason what angle or plant part (leaves, flower, stem) the user should capture next.
2. Never invent scientific studies, clinical citations, or phytochemical names. Only state well-established botanical and phytochemical facts.
3. Clearly distinguish traditional medicinal claims (e.g., Ayurveda, folk medicine) from scientifically demonstrated preclinical or clinical evidence.
4. Never prescribe dosages or medical treatments. Highlight toxicity, toxic lookalikes, pregnancy/nursing cautions, and advise consulting a qualified healthcare professional or botanist.`;

      const interaction = await callWithRetry(() =>
        ai.interactions.create({
          model: 'gemini-4-hydrogen',
          system_instruction: systemInstruction,
          input: [
            {
              type: 'image',
              mime_type: normalizedMime,
              data: cleanBase64,
            },
            {
              type: 'text',
              text: `Identify the plant specimen in this photograph and provide structured botanical, phytochemical, and safety analysis. ${userNotes}`,
            },
          ],
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: IDENTIFICATION_SCHEMA,
          },
          store: false,
        })
      );

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: 'The model returned an empty analysis. Please retry with a clearer photo.' });
        return;
      }

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        res.status(502).json({ error: 'Received malformed structured response from AI. Please try again.' });
        return;
      }

      const isUnclear = Boolean(parsed.isUnclear);
      const rawConfidence = sanitizeString(parsed.confidence, isUnclear ? 'Unclear' : 'Moderate', 20);
      const confidence = VALID_CONFIDENCE_TIERS.has(rawConfidence) ? rawConfidence : isUnclear ? 'Unclear' : 'Moderate';
      const rawScore = typeof parsed.confidenceScore === 'number' && Number.isFinite(parsed.confidenceScore)
        ? Math.max(0, Math.min(100, Math.round(parsed.confidenceScore)))
        : isUnclear
          ? 0
          : 60;

      const commonName = sanitizeString(parsed.commonName, isUnclear ? 'Unclear Specimen' : 'Unclassified Botanical Specimen', 140);
      const scientificName = sanitizeString(parsed.scientificName, isUnclear ? 'Verification required' : 'Species pending verification', 160);

      const validatedResult = {
        commonName,
        scientificName,
        family: sanitizeString(parsed.family, 'Unknown', 100),
        confidence: isUnclear ? 'Unclear' : confidence,
        confidenceScore: isUnclear ? 0 : rawScore,
        isUnclear,
        unclearReason: sanitizeString(
          parsed.unclearReason,
          isUnclear ? 'Image lacks clear diagnostic plant features. Please capture a sharp, well-lit photo of the leaves, stem, or flowers.' : '',
          800
        ),
        visibleParts: sanitizeStringArray(parsed.visibleParts, 10, 80),
        description: sanitizeString(parsed.description, 'No botanical description available.', 3000),
        identifyingFeatures: sanitizeStringArray(parsed.identifyingFeatures, 15, 240),
        leafCharacteristics: sanitizeString(parsed.leafCharacteristics, 'Not clearly observable in image.', 600),
        flowerCharacteristics: sanitizeString(parsed.flowerCharacteristics, 'Flowers not visible in submitted photograph.', 600),
        medicinalParts: sanitizeStringArray(parsed.medicinalParts, 12, 80),
        traditionalUses: sanitizeStringArray(parsed.traditionalUses, 15, 260),
        phytochemicals: sanitizeStringArray(parsed.phytochemicals, 20, 140),
        scientificEvidence: sanitizeString(
          parsed.scientificEvidence,
          'Limited clinical data available; traditional uses require rigorous clinical verification.',
          2500
        ),
        traditionalPreparation: sanitizeString(
          parsed.traditionalPreparation,
          'Traditional preparations vary by region; consult qualified practitioners rather than self-preparing wild specimens.',
          1000
        ),
        safetyWarnings: sanitizeString(
          parsed.safetyWarnings,
          'Do not consume or apply any plant solely on automated identification. Consult a qualified botanist and healthcare professional.',
          2000
        ),
        toxicity: sanitizeString(parsed.toxicity, 'Toxicity unverified — treat as potentially hazardous until confirmed by an expert.', 1000),
        habitat: sanitizeString(parsed.habitat, 'Habitat information unavailable.', 1000),
        regionalNames: sanitizeStringArray(parsed.regionalNames, 15, 100),
        conservationStatus: sanitizeString(parsed.conservationStatus, 'Not evaluated / Cultivated', 240),
        matchedLibraryId: isUnclear ? undefined : matchLibrarySlug(commonName, scientificName),
      };

      res.json(validatedResult);
    } catch (error: unknown) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 2. Conversational AI Botanical Assistant
  app.post('/api/assistant', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: 'GEMINI_API_KEY is not configured on the server. Add it in Settings > Secrets.',
        });
        return;
      }

      const { message, history, plantContext } = req.body ?? {};
      if (typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'Please enter a botanical question.' });
        return;
      }

      const contextText = plantContext && typeof plantContext === 'object'
        ? `Active Plant Context: ${sanitizeString(plantContext.commonName, '', 120)} (${sanitizeString(plantContext.scientificName, '', 140)}), Family: ${sanitizeString(plantContext.family, '', 100)}. Parts: ${sanitizeStringArray(plantContext.medicinalParts, 8).join(', ')}. Safety: ${sanitizeString(plantContext.toxicity, '', 400)}`
        : 'No specific plant specimen is currently pinned; answer general medicinal botany questions accurately.';

      const systemInstruction = `You are the HerbVision AI Botanical & Pharmacognosy Assistant.
Help students, researchers, and enthusiasts understand medicinal plants accurately.
RULES:
1. Distinguish clearly between traditional medicinal claims (Ayurveda, ethnobotany) and peer-reviewed pharmacological/clinical evidence.
2. Never recommend personal dosages, medical diagnoses, or self-medication.
3. Highlight toxicity, drug interactions, and lookalike risks whenever relevant.
4. If uncertain about a fact, state the limitation transparently instead of inventing references.
5. Keep answers well-structured, concise, and scientifically grounded.
${contextText}`;

      const safeHistory = Array.isArray(history) ? history.slice(-8) : [];
      const inputSteps: Array<{ type: 'user_input' | 'model_output'; content: Array<{ type: 'text'; text: string }> }> = [];

      for (const turn of safeHistory) {
        if (!turn || typeof turn.text !== 'string' || !turn.text.trim()) continue;
        inputSteps.push({
          type: turn.role === 'assistant' ? 'model_output' : 'user_input',
          content: [{ type: 'text', text: turn.text.trim().slice(0, 2000) }],
        });
      }

      inputSteps.push({
        type: 'user_input',
        content: [{ type: 'text', text: message.trim().slice(0, 2000) }],
      });

      const interaction = await callWithRetry(() =>
        ai.interactions.create({
          model: 'gemini-4-hydrogen',
          system_instruction: systemInstruction,
          input: inputSteps.length === 1 ? message.trim().slice(0, 2000) : inputSteps,
          store: false,
        })
      );

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'Empty response from assistant. Please try again.' });
        return;
      }

      res.json({ reply });
    } catch (error: unknown) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 3. Natural Language Plant Library Search
  app.post('/api/search-natural', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: 'GEMINI_API_KEY is not configured.' });
        return;
      }

      const { query, catalogSummary } = req.body ?? {};
      if (typeof query !== 'string' || !query.trim() || !Array.isArray(catalogSummary)) {
        res.status(400).json({ error: 'Invalid search query or catalog.' });
        return;
      }

      const compactCatalog = catalogSummary.slice(0, 25).map((item: Record<string, unknown>) => ({
        id: sanitizeString(item.id, '', 60),
        commonName: sanitizeString(item.commonName, '', 80),
        scientificName: sanitizeString(item.scientificName, '', 100),
        family: sanitizeString(item.family, '', 60),
        category: sanitizeString(item.category, '', 60),
        medicinalParts: sanitizeStringArray(item.medicinalParts, 6, 40),
        traditionalUses: sanitizeStringArray(item.traditionalUses, 6, 120),
      }));

      const interaction = await callWithRetry(() =>
        ai.interactions.create({
          model: 'gemini-4-hydrogen',
          system_instruction:
            'You match natural-language botanical research queries to a provided medicinal plant catalog. Only return IDs that genuinely exist in the catalog and are relevant to the query. Frame results around traditional uses and phytochemical properties without medical claims.',
          input: `User search query: "${query.trim().slice(0, 300)}"\n\nCatalog JSON:\n${JSON.stringify(compactCatalog)}`,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                matchedIds: {
                  type: 'array',
                  items: { type: 'string' },
                  description: 'Array of matching plant IDs from the catalog, ordered by relevance.',
                },
                explanation: {
                  type: 'string',
                  description: 'Brief 1-sentence botanical summary explaining why these plants matched.',
                },
              },
              required: ['matchedIds', 'explanation'],
            },
          },
          store: false,
        })
      );

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.json({ matchedIds: [], explanation: 'No matching plants found.' });
        return;
      }

      const parsed = JSON.parse(raw) as { matchedIds?: unknown; explanation?: unknown };
      const validIds = new Set(compactCatalog.map((c) => c.id));
      const matchedIds = sanitizeStringArray(parsed.matchedIds, 15, 80).filter((id) => validIds.has(id));
      const explanation = sanitizeString(parsed.explanation, 'Matched based on botanical and traditional properties.', 300);

      res.json({ matchedIds, explanation });
    } catch (error: unknown) {
      const formatted = formatGeminiError(error);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HerbVision AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start HerbVision AI server:', err);
  process.exit(1);
});
