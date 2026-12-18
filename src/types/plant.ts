export type PageView =
  | 'dashboard'
  | 'identify'
  | 'library'
  | 'details'
  | 'assistant'
  | 'favorites'
  | 'history'
  | 'about';

export type ConfidenceTier = 'High' | 'Moderate' | 'Low' | 'Unclear';

export interface MedicinalPlant {
  id: string;
  commonName: string;
  scientificName: string;
  family: string;
  category: string;
  regionalNames: string[];
  description: string;
  leafCharacteristics: string;
  flowerCharacteristics: string;
  habitat: string;
  medicinalParts: string[];
  traditionalUses: string[];
  phytochemicals: string[];
  scientificEvidence: string;
  traditionalPreparation: string;
  safetyWarnings: string;
  toxicity: string;
  conservationStatus: string;
  imageUrl?: string;
  svgVariant:
    | 'tulsi'
    | 'neem'
    | 'ashwagandha'
    | 'aloe'
    | 'turmeric'
    | 'amla'
    | 'brahmi'
    | 'giloy'
    | 'hibiscus'
    | 'moringa';
  relatedIds: string[];
}

export interface PlantIdentificationResult {
  commonName: string;
  scientificName: string;
  family: string;
  confidence: ConfidenceTier;
  confidenceScore: number;
  isUnclear: boolean;
  unclearReason: string;
  visibleParts: string[];
  description: string;
  identifyingFeatures: string[];
  leafCharacteristics: string;
  flowerCharacteristics: string;
  medicinalParts: string[];
  traditionalUses: string[];
  phytochemicals: string[];
  scientificEvidence: string;
  traditionalPreparation: string;
  safetyWarnings: string;
  toxicity: string;
  habitat: string;
  regionalNames: string[];
  conservationStatus: string;
  matchedLibraryId?: string;
}

export interface IdentificationHistoryItem extends PlantIdentificationResult {
  id: string;
  createdAt: string;
  thumbnailDataUrl?: string;
}

export interface FavoritePlantItem {
  id: string;
  plantKey: string;
  commonName: string;
  scientificName: string;
  family: string;
  category: string;
  imageRef: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  plantContextName?: string;
  timestamp: string;
}
