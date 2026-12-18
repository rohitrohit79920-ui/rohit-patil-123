import React from 'react';
import {
  ArrowLeft,
  FlaskConical,
  Heart,
  MapPin,
  MessageSquare,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BotanicalVisual } from '../components/BotanicalVisual';
import { SafetyBanner } from '../components/SafetyBanner';

export const PlantDetailsPage: React.FC = () => {
  const {
    selectedPlant,
    selectedIdentification,
    plants,
    navigateTo,
    openPlantDetails,
    isFavorite,
    toggleFavorite,
    askAssistantAboutPlant,
  } = useApp();

  // Normalize either a curated MedicinalPlant or a scanned IdentificationHistoryItem
  const activeSpecimen = selectedPlant
    ? {
        key: selectedPlant.id,
        commonName: selectedPlant.commonName,
        scientificName: selectedPlant.scientificName,
        family: selectedPlant.family,
        category: selectedPlant.category,
        regionalNames: selectedPlant.regionalNames,
        description: selectedPlant.description,
        leafCharacteristics: selectedPlant.leafCharacteristics,
        flowerCharacteristics: selectedPlant.flowerCharacteristics,
        habitat: selectedPlant.habitat,
        medicinalParts: selectedPlant.medicinalParts,
        traditionalUses: selectedPlant.traditionalUses,
        phytochemicals: selectedPlant.phytochemicals,
        scientificEvidence: selectedPlant.scientificEvidence,
        traditionalPreparation: selectedPlant.traditionalPreparation,
        safetyWarnings: selectedPlant.safetyWarnings,
        toxicity: selectedPlant.toxicity,
        conservationStatus: selectedPlant.conservationStatus,
        imageUrl: selectedPlant.imageUrl,
        svgVariant: selectedPlant.svgVariant,
        relatedPlants: plants.filter((p) => selectedPlant.relatedIds.includes(p.id)),
        confidenceLabel: null as string | null,
      }
    : selectedIdentification
      ? {
          key: selectedIdentification.matchedLibraryId || selectedIdentification.scientificName,
          commonName: selectedIdentification.commonName,
          scientificName: selectedIdentification.scientificName,
          family: selectedIdentification.family,
          category: selectedIdentification.medicinalParts[0] || 'Identified Specimen',
          regionalNames: selectedIdentification.regionalNames,
          description: selectedIdentification.description,
          leafCharacteristics:
            selectedIdentification.leafCharacteristics ||
            'Observed morphological traits recorded during Gemini Vision inspection.',
          flowerCharacteristics:
            selectedIdentification.flowerCharacteristics ||
            'Floral structures not recorded or absent in submitted specimen.',
          habitat: selectedIdentification.habitat || 'Habitat details pending verification.',
          medicinalParts: selectedIdentification.medicinalParts,
          traditionalUses: selectedIdentification.traditionalUses,
          phytochemicals: selectedIdentification.phytochemicals,
          scientificEvidence: selectedIdentification.scientificEvidence,
          traditionalPreparation:
            selectedIdentification.traditionalPreparation ||
            'Traditional preparation methods vary; avoid self-preparation of unverified specimens.',
          safetyWarnings: selectedIdentification.safetyWarnings,
          toxicity: selectedIdentification.toxicity,
          conservationStatus: selectedIdentification.conservationStatus || 'Not evaluated',
          imageUrl: selectedIdentification.thumbnailDataUrl,
          svgVariant: 'tulsi' as const,
          relatedPlants: plants.slice(0, 3),
          confidenceLabel: `${selectedIdentification.confidence} (${selectedIdentification.confidenceScore}%)`,
        }
      : null;

  if (!activeSpecimen) {
    return (
      <div className="bg-white border border-[#DCE2D3] rounded-xl p-10 text-center space-y-4">
        <p className="font-display text-xl font-semibold text-[#263238]">
          No plant specimen selected
        </p>
        <button
          type="button"
          onClick={() => navigateTo('library')}
          className="px-4 py-2 rounded-lg bg-[#1B5E20] text-white text-sm font-semibold cursor-pointer"
        >
          Browse Plant Library
        </button>
      </div>
    );
  }

  const favored = isFavorite(activeSpecimen.key);

  return (
    <div className="space-y-8">
      <button
        type="button"
        onClick={() => navigateTo(selectedIdentification ? 'history' : 'library')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#37474F] hover:text-[#1B5E20] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{selectedIdentification ? 'Back to Identification History' : 'Back to Plant Library'}</span>
      </button>

      {/* Top Botanical Profile Split */}
      <section className="bg-white border border-[#DCE2D3] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-5 min-h-[260px] border-b lg:border-b-0 lg:border-r border-[#DCE2D3]">
          <BotanicalVisual
            src={activeSpecimen.imageUrl}
            alt={`${activeSpecimen.commonName} (${activeSpecimen.scientificName})`}
            variant={activeSpecimen.svgVariant}
            aspectClass="w-full h-full"
            className="lg:h-full"
          />
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-mono text-[#8D6E63]">
                Family {activeSpecimen.family} <span aria-hidden="true">·</span> {activeSpecimen.category}
              </p>
              {activeSpecimen.confidenceLabel && (
                <span className="text-xs font-mono tabular-nums text-[#1B5E20] font-semibold">
                  AI Confidence: {activeSpecimen.confidenceLabel}
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#263238]">
              {activeSpecimen.commonName}
            </h1>
            <p className="text-lg italic text-[#546E7A]">{activeSpecimen.scientificName}</p>
            <p className="text-sm text-[#37474F] leading-relaxed pt-1">
              {activeSpecimen.description}
            </p>
          </div>

          {/* Taxonomic & Regional Summary Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#ECEFE5] text-xs">
            <div>
              <p className="text-[#607D8B]">Regional Names</p>
              <p className="font-medium text-[#263238] mt-0.5">
                {activeSpecimen.regionalNames.length > 0
                  ? activeSpecimen.regionalNames.join(', ')
                  : 'Standard botanical name'}
              </p>
            </div>
            <div>
              <p className="text-[#607D8B]">Medicinally Used Parts</p>
              <p className="font-medium text-[#263238] mt-0.5">
                {activeSpecimen.medicinalParts.join(', ') || 'Not specified'}
              </p>
            </div>
            <div>
              <p className="text-[#607D8B]">Conservation Status</p>
              <p className="font-medium text-[#263238] mt-0.5">
                {activeSpecimen.conservationStatus}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                void toggleFavorite({
                  plantKey: activeSpecimen.key,
                  commonName: activeSpecimen.commonName,
                  scientificName: activeSpecimen.scientificName,
                  family: activeSpecimen.family,
                  category: activeSpecimen.category,
                  imageRef: activeSpecimen.imageUrl || `svg:${activeSpecimen.svgVariant}`,
                })
              }
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
                favored
                  ? 'bg-[#EDF5EE] border-[#66BB6A] text-[#1B5E20]'
                  : 'bg-white border-[#CED6C3] text-[#37474F] hover:border-[#1B5E20]'
              }`}
            >
              <Heart className={`w-4 h-4 ${favored ? 'fill-[#1B5E20]' : ''}`} />
              <span>{favored ? 'Saved in Favorites' : 'Save to Favorites'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                askAssistantAboutPlant({
                  commonName: activeSpecimen.commonName,
                  scientificName: activeSpecimen.scientificName,
                  family: activeSpecimen.family,
                  medicinalParts: activeSpecimen.medicinalParts,
                  toxicity: activeSpecimen.toxicity,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1B5E20] text-white text-sm font-semibold hover:bg-[#154A19] transition-colors cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Ask AI Assistant</span>
            </button>
          </div>
        </div>
      </section>

      {/* Morphological & Habitat Details */}
      <section className="bg-white border border-[#DCE2D3] rounded-xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-1.5">
          <h2 className="text-sm font-semibold text-[#263238]">Leaf Characteristics</h2>
          <p className="text-sm text-[#455A64] leading-relaxed">
            {activeSpecimen.leafCharacteristics}
          </p>
        </div>
        <div className="space-y-1.5">
          <h2 className="text-sm font-semibold text-[#263238]">Flower Characteristics</h2>
          <p className="text-sm text-[#455A64] leading-relaxed">
            {activeSpecimen.flowerCharacteristics}
          </p>
        </div>
        <div className="space-y-1.5">
          <h2 className="text-sm font-semibold text-[#263238] flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#8D6E63]" />
            <span>Habitat & Distribution</span>
          </h2>
          <p className="text-sm text-[#455A64] leading-relaxed">{activeSpecimen.habitat}</p>
        </div>
      </section>

      {/* Traditional Knowledge vs. Scientific Evidence */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#DCE2D3] rounded-xl p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold text-[#263238]">
              Traditional Medicinal Uses & Preparation
            </h2>
            <p className="text-xs text-[#8D6E63]">
              Ethnobotanical & historical claims — not clinical treatment recommendations
            </p>
          </div>
          <ul className="space-y-2 text-sm text-[#37474F] list-disc pl-5">
            {activeSpecimen.traditionalUses.map((use, idx) => (
              <li key={idx} className="leading-relaxed">
                {use}
              </li>
            ))}
          </ul>
          <div className="pt-4 border-t border-[#ECEFE5] space-y-1">
            <h3 className="text-xs font-semibold text-[#263238]">
              Traditional Preparation Methods
            </h3>
            <p className="text-sm text-[#455A64] leading-relaxed">
              {activeSpecimen.traditionalPreparation}
            </p>
          </div>
        </div>

        <div className="bg-[#F4F8F4] border border-[#CCE0CD] rounded-xl p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold text-[#1B5E20] flex items-center gap-2">
              <FlaskConical className="w-5 h-5" />
              <span>Research-Backed Evidence & Phytochemicals</span>
            </h2>
            <p className="text-xs text-[#3E6B42]">
              Peer-reviewed pharmacological status and documented bioactive constituents
            </p>
          </div>
          <p className="text-sm text-[#263238] leading-relaxed">
            {activeSpecimen.scientificEvidence}
          </p>
          <div className="pt-4 border-t border-[#D6E6D7] space-y-2">
            <h3 className="text-xs font-semibold text-[#263238]">
              Known Active Phytochemicals
            </h3>
            <p className="text-sm font-mono text-[#1B5E20] leading-relaxed">
              {activeSpecimen.phytochemicals.join(' · ') || 'No compounds cataloged'}
            </p>
          </div>
        </div>
      </section>

      {/* Safety Precautions & Toxicity */}
      <section className="bg-[#FDF4F2] border border-[#F2C9C2] rounded-xl p-6 space-y-3">
        <h2 className="text-base font-semibold text-[#991B1B] flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <span>Safety Precautions, Side Effects & Toxicity</span>
        </h2>
        <p className="text-sm text-[#263238] leading-relaxed">
          <span className="font-semibold">Toxicity Profile: </span>
          {activeSpecimen.toxicity}
        </p>
        <p className="text-sm text-[#37474F] leading-relaxed">
          {activeSpecimen.safetyWarnings}
        </p>
      </section>

      <SafetyBanner />

      {/* Related Plants */}
      {activeSpecimen.relatedPlants.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#263238]">
            Related Medicinal Species
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {activeSpecimen.relatedPlants.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => openPlantDetails(rel)}
                className="bg-white border border-[#DCE2D3] rounded-xl overflow-hidden text-left hover:border-[#1B5E20] transition-colors cursor-pointer"
              >
                <BotanicalVisual
                  src={rel.imageUrl}
                  alt={rel.commonName}
                  variant={rel.svgVariant}
                  aspectClass="aspect-[4/3]"
                />
                <div className="p-4 space-y-1">
                  <p className="font-display text-base font-semibold text-[#263238]">
                    {rel.commonName}
                  </p>
                  <p className="text-xs italic text-[#8D6E63]">{rel.scientificName}</p>
                  <p className="text-xs text-[#607D8B]">{rel.category}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
