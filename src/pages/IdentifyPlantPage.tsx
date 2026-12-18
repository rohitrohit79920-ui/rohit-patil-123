import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  FlaskConical,
  Heart,
  Loader2,
  MapPin,
  MessageSquare,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PlantIdentificationResult } from '../types/plant';
import { SafetyBanner } from '../components/SafetyBanner';

function createCompactThumbnail(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 240;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      } else {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export const IdentifyPlantPage: React.FC = () => {
  const {
    saveIdentification,
    isFavorite,
    toggleFavorite,
    askAssistantAboutPlant,
    plants,
    openPlantDetails,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>('image/jpeg');
  const [notes, setNotes] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [result, setResult] = useState<PlantIdentificationResult | null>(null);

  const stopCameraStream = () => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  const startCamera = async (mode: 'environment' | 'user' = facingMode) => {
    setCameraError(null);
    setAnalysisError(null);
    stopCameraStream();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Live camera capture is not supported in this browser. Please upload a plant photo instead.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: mode }, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setResult(null);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
    } catch {
      setCameraError('Camera permission was denied or no camera device is available. You can upload a photo from your device.');
    }
  };

  const capturePhotoFromCamera = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1024;
    canvas.height = video.videoHeight || 768;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setPreviewUrl(dataUrl);
    setImageMimeType('image/jpeg');
    setResult(null);
    setAnalysisError(null);
    stopCameraStream();
  };

  const processFile = (file: File) => {
    setAnalysisError(null);
    setCameraError(null);
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      setAnalysisError('Please upload a JPG, JPEG, PNG, or WEBP plant image.');
      return;
    }
    if (file.size > 9 * 1024 * 1024) {
      setAnalysisError('Image exceeds 9MB. Please select a smaller image file.');
      return;
    }

    stopCameraStream();
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
        setImageMimeType(file.type.toLowerCase() === 'image/jpg' ? 'image/jpeg' : file.type.toLowerCase());
        setResult(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!previewUrl) return;
    setAnalyzing(true);
    setAnalysisError(null);

    try {
      const response = await fetch('/api/identify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: previewUrl,
          mimeType: imageMimeType,
          notes,
        }),
      });

      const payload = (await response.json()) as PlantIdentificationResult & { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || 'Plant identification failed.');
      }

      setResult(payload);
      const compactThumb = await createCompactThumbnail(previewUrl);
      await saveIdentification(payload, compactThumb);
    } catch (err: unknown) {
      setAnalysisError(err instanceof Error ? err.message : 'Unable to analyze plant image.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReset = () => {
    stopCameraStream();
    setPreviewUrl(null);
    setResult(null);
    setNotes('');
    setAnalysisError(null);
    setCameraError(null);
  };

  const favKey = result ? (result.matchedLibraryId || result.scientificName || result.commonName) : '';
  const favored = result ? isFavorite(favKey) : false;
  const linkedLibraryPlant = result?.matchedLibraryId
    ? plants.find((p) => p.id === result.matchedLibraryId)
    : undefined;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-semibold text-[#263238]">
          Botanical Plant Identification
        </h1>
        <p className="text-sm text-[#455A64] max-w-2xl">
          Capture or upload a clear photograph of leaves, flowers, bark, or fruits. Gemini Vision evaluates morphological traits and returns structured phytochemical and safety notes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Capture & Upload Column */}
        <div className="lg:col-span-5 bg-white border border-[#DCE2D3] rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-[#263238]">Specimen Image</h2>
            {(previewUrl || cameraActive) && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#546E7A] hover:text-[#263238] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {/* Camera Stream View */}
          {cameraActive ? (
            <div className="space-y-3">
              <div className="relative rounded-xl overflow-hidden bg-black aspect-[4/3]">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={capturePhotoFromCamera}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#1B5E20] text-white text-sm font-semibold hover:bg-[#154A19] transition-colors cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>Capture Specimen</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = facingMode === 'environment' ? 'user' : 'environment';
                    setFacingMode(next);
                    void startCamera(next);
                  }}
                  className="px-3 py-2.5 rounded-lg border border-[#CED6C3] text-xs font-medium text-[#37474F] hover:bg-[#F8F9F3] cursor-pointer whitespace-nowrap"
                >
                  Flip Camera
                </button>
              </div>
            </div>
          ) : previewUrl ? (
            <div className="space-y-3">
              <div className="relative rounded-xl overflow-hidden border border-[#DCE2D3] bg-[#EEF2E7] aspect-[4/3]">
                <img
                  src={previewUrl}
                  alt="Uploaded plant specimen preview"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 py-2 px-3 rounded-lg border border-[#CED6C3] text-xs font-medium text-[#37474F] hover:bg-[#F8F9F3] cursor-pointer"
                >
                  Replace Image
                </button>
                <button
                  type="button"
                  onClick={() => void startCamera()}
                  className="flex-1 py-2 px-3 rounded-lg border border-[#CED6C3] text-xs font-medium text-[#37474F] hover:bg-[#F8F9F3] cursor-pointer"
                >
                  Retake with Camera
                </button>
              </div>
            </div>
          ) : (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) processFile(dropped);
              }}
              className={`rounded-xl border-2 border-dashed p-8 text-center space-y-4 transition-colors ${
                isDragging
                  ? 'border-[#1B5E20] bg-[#EDF5EE]'
                  : 'border-[#C8D2BC] bg-[#FAFBF7]'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-[#EDF5EE] text-[#1B5E20] mx-auto flex items-center justify-center">
                <Upload className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#263238]">
                  Drop a plant photograph here
                </p>
                <p className="text-xs text-[#607D8B]">
                  Supports JPG, JPEG, PNG, or WEBP up to 9MB
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#1B5E20] text-white text-xs font-semibold hover:bg-[#154A19] transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Choose Image</span>
                </button>
                <button
                  type="button"
                  onClick={() => void startCamera()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-[#1B5E20] bg-white text-[#1B5E20] text-xs font-semibold hover:bg-[#F2F7F2] transition-colors cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Open Camera</span>
                </button>
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) processFile(file);
              e.target.value = '';
            }}
          />

          {cameraError && (
            <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2.5">
              {cameraError}
            </p>
          )}

          <div className="space-y-1.5">
            <label htmlFor="field-notes" className="block text-xs font-medium text-[#37474F]">
              Optional Field Notes (aroma, region, habitat)
            </label>
            <textarea
              id="field-notes"
              rows={2}
              maxLength={400}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g., Woody shrub found in dry rocky soil, clove-scented leaves..."
              className="w-full rounded-lg border border-[#CED6C3] bg-white px-3 py-2 text-sm text-[#263238] placeholder:text-[#90A4AE] focus:outline-none focus:border-[#1B5E20]"
            />
          </div>

          <button
            type="button"
            disabled={!previewUrl || analyzing}
            onClick={() => void handleAnalyze()}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#1B5E20] text-white text-sm font-semibold hover:bg-[#154A19] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            {analyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing Botanical Features...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Analyze Plant</span>
              </>
            )}
          </button>

          {analysisError && (
            <div className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-3 text-xs text-[#991B1B] flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{analysisError}</span>
            </div>
          )}
        </div>

        {/* Right Identification Results Column */}
        <div className="lg:col-span-7 space-y-5">
          {analyzing && (
            <div className="bg-white border border-[#DCE2D3] rounded-xl p-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#EDF5EE] text-[#1B5E20] mx-auto flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-lg font-semibold text-[#263238]">
                  Inspecting Specimen Morphology
                </h3>
                <p className="text-sm text-[#546E7A] max-w-md mx-auto">
                  Examining leaf venation, margins, floral anatomy, and cross-referencing established phytochemical and safety records.
                </p>
              </div>
            </div>
          )}

          {!analyzing && !result && (
            <div className="bg-white border border-[#DCE2D3] rounded-xl p-8 space-y-4">
              <h2 className="font-display text-xl font-semibold text-[#263238]">
                Tips for Accurate Botanical Identification
              </h2>
              <ul className="space-y-2.5 text-sm text-[#455A64]">
                <li>1. Capture sharp, well-lit photos of both the upper and lower leaf surfaces.</li>
                <li>2. Include flowers, berries, bark, or stems whenever present—floral anatomy dramatically improves species confidence.</li>
                <li>3. Avoid heavy shadows or cluttered multi-species backgrounds.</li>
                <li>4. If the image is ambiguous, HerbVision AI will request a clearer angle rather than guessing.</li>
              </ul>
              <SafetyBanner compact />
            </div>
          )}

          {!analyzing && result && result.isUnclear && (
            <div className="bg-white border border-[#E5C4A8] rounded-xl p-6 sm:p-8 space-y-5">
              <div className="flex items-start gap-3.5">
                <AlertTriangle className="w-6 h-6 text-[#B45309] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h2 className="font-display text-2xl font-semibold text-[#263238]">
                    Specimen Unclear — Additional Photo Needed
                  </h2>
                  <p className="text-xs font-mono text-[#B45309]">
                    Confidence: Unclear (0%) · Expert verification required
                  </p>
                </div>
              </div>
              <p className="text-sm text-[#37474F] leading-relaxed">
                {result.unclearReason}
              </p>
              <div className="bg-[#FAFBF7] border border-[#DCE2D3] rounded-lg p-4 text-xs text-[#455A64] leading-relaxed">
                For safety, HerbVision AI declines to guess species identity when diagnostic traits are obscured. Never consume or handle an unidentified plant medicinally.
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1B5E20] text-white text-sm font-semibold hover:bg-[#154A19] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Upload a Clearer Photograph</span>
              </button>
            </div>
          )}

          {!analyzing && result && !result.isUnclear && (
            <div className="bg-white border border-[#DCE2D3] rounded-xl p-6 sm:p-8 space-y-6">
              {/* Header & Actions */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#ECEFE5]">
                <div className="space-y-1.5">
                  <p className="text-xs font-mono text-[#8D6E63]">
                    {result.family} <span aria-hidden="true">·</span> Saved to History
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#263238]">
                    {result.commonName}
                  </h2>
                  <p className="text-base italic text-[#546E7A]">{result.scientificName}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      void toggleFavorite({
                        plantKey: favKey,
                        commonName: result.commonName,
                        scientificName: result.scientificName,
                        family: result.family,
                        category: result.medicinalParts[0] || 'Identified Specimen',
                        imageRef: linkedLibraryPlant?.imageUrl || '',
                      })
                    }
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                      favored
                        ? 'bg-[#EDF5EE] border-[#66BB6A] text-[#1B5E20]'
                        : 'bg-white border-[#CED6C3] text-[#37474F] hover:border-[#1B5E20]'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${favored ? 'fill-[#1B5E20]' : ''}`} />
                    <span>{favored ? 'Saved' : 'Save Favorite'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      askAssistantAboutPlant({
                        commonName: result.commonName,
                        scientificName: result.scientificName,
                        family: result.family,
                        medicinalParts: result.medicinalParts,
                        toxicity: result.toxicity,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B5E20] text-white text-xs font-semibold hover:bg-[#154A19] transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Ask AI Assistant</span>
                  </button>
                </div>
              </div>

              {/* Confidence & Visible Parts Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#FAFBF7] border border-[#DCE2D3] rounded-lg p-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#546E7A]">Identification Confidence</span>
                    <span className="font-mono font-semibold tabular-nums text-[#1B5E20]">
                      {result.confidence} · {result.confidenceScore}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#E1E7D8] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        result.confidenceScore >= 75
                          ? 'bg-[#1B5E20]'
                          : result.confidenceScore >= 50
                            ? 'bg-[#66BB6A]'
                            : 'bg-[#D97706]'
                      }`}
                      style={{ width: `${result.confidenceScore}%` }}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#546E7A]">Visible Plant Parts</p>
                  <p className="text-xs text-[#263238]">
                    {result.visibleParts.length > 0
                      ? result.visibleParts.join(' · ')
                      : 'General foliage'}
                  </p>
                </div>
              </div>

              {linkedLibraryPlant && (
                <div className="flex items-center justify-between gap-4 bg-[#EDF5EE] border border-[#C6DEC8] rounded-lg px-4 py-3 text-xs">
                  <div className="flex items-center gap-2 text-[#1B5E20]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Matches curated library dossier for {linkedLibraryPlant.commonName}.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openPlantDetails(linkedLibraryPlant)}
                    className="font-semibold text-[#1B5E20] underline shrink-0 cursor-pointer"
                  >
                    Open Full Profile
                  </button>
                </div>
              )}

              {/* Botanical Overview & Morphology */}
              <div className="space-y-4">
                <p className="text-sm text-[#37474F] leading-relaxed">{result.description}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <p className="font-semibold text-[#263238]">Leaf Characteristics</p>
                    <p className="text-[#455A64] leading-relaxed">{result.leafCharacteristics}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-[#263238]">Flower Characteristics</p>
                    <p className="text-[#455A64] leading-relaxed">{result.flowerCharacteristics}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-[#263238] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#8D6E63]" />
                      <span>Habitat & Distribution</span>
                    </p>
                    <p className="text-[#455A64] leading-relaxed">{result.habitat}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-[#263238]">Regional Names & Conservation</p>
                    <p className="text-[#455A64] leading-relaxed">
                      {result.regionalNames.length > 0 ? result.regionalNames.join(', ') : 'None listed'}
                      {' · '}
                      <span className="text-[#263238] font-medium">{result.conservationStatus}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Traditional Uses vs Scientific Evidence */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#ECEFE5]">
                <div className="bg-[#FAFBF7] border border-[#DCE2D3] rounded-lg p-4 space-y-2.5">
                  <h3 className="text-sm font-semibold text-[#263238]">
                    Traditional Medicinal Claims
                  </h3>
                  <p className="text-[11px] text-[#8D6E63]">
                    Historical ethnobotanical practice — not proof of clinical efficacy
                  </p>
                  <ul className="space-y-1.5 text-xs text-[#455A64] list-disc pl-4">
                    {result.traditionalUses.map((use, i) => (
                      <li key={i}>{use}</li>
                    ))}
                  </ul>
                  <div className="pt-2 border-t border-[#E5EAE0] text-xs text-[#455A64]">
                    <span className="font-semibold text-[#263238]">Parts Used: </span>
                    {result.medicinalParts.join(', ') || 'Not specified'}
                  </div>
                  <div className="text-xs text-[#455A64]">
                    <span className="font-semibold text-[#263238]">Traditional Preparation: </span>
                    {result.traditionalPreparation}
                  </div>
                </div>

                <div className="bg-[#F4F8F4] border border-[#CCE0CD] rounded-lg p-4 space-y-2.5">
                  <h3 className="text-sm font-semibold text-[#1B5E20] flex items-center gap-1.5">
                    <FlaskConical className="w-4 h-4" />
                    <span>Scientific & Pharmacological Evidence</span>
                  </h3>
                  <p className="text-xs text-[#37474F] leading-relaxed">
                    {result.scientificEvidence}
                  </p>
                  <div className="pt-2 border-t border-[#D9E8DA] space-y-1">
                    <p className="text-xs font-semibold text-[#263238]">
                      Known Active Phytochemicals
                    </p>
                    <p className="text-xs font-mono text-[#1B5E20]">
                      {result.phytochemicals.join(' · ') || 'Further phytochemical assay needed'}
                    </p>
                  </div>
                  {result.identifyingFeatures.length > 0 && (
                    <div className="pt-2 border-t border-[#D9E8DA] space-y-1">
                      <p className="text-xs font-semibold text-[#263238]">Observed Key Traits</p>
                      <p className="text-xs text-[#455A64]">
                        {result.identifyingFeatures.join(' · ')}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Safety & Toxicity Highlight */}
              <div className="bg-[#FDF4F2] border border-[#F2C9C2] rounded-lg p-4 space-y-2">
                <h3 className="text-sm font-semibold text-[#991B1B] flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>Safety Precautions & Toxicity</span>
                </h3>
                <p className="text-xs text-[#37474F] leading-relaxed">
                  <span className="font-semibold text-[#263238]">Toxicity Profile: </span>
                  {result.toxicity}
                </p>
                <p className="text-xs text-[#37474F] leading-relaxed">{result.safetyWarnings}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
