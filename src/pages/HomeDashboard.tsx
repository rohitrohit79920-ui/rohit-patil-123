import React from 'react';
import { ArrowRight, BookOpen, Camera, Heart, MessageSquare, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HERO_HERBARIUM_IMAGE } from '../data/plants';
import { BotanicalVisual } from '../components/BotanicalVisual';
import { SafetyBanner } from '../components/SafetyBanner';

export const HomeDashboard: React.FC = () => {
  const {
    plants,
    history,
    navigateTo,
    openPlantDetails,
    openIdentificationDetails,
    isFavorite,
    toggleFavorite,
  } = useApp();

  const featuredPlants = plants.slice(0, 6);
  const recentScans = history.slice(0, 4);

  return (
    <div className="space-y-10">
      {/* Asymmetric Editorial Welcome Hero */}
      <section className="bg-white border border-[#DCE2D3] rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-mono tracking-wide text-[#8D6E63]">
              Botanical Vision & Pharmacognosy Reference
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#263238] leading-tight text-balance">
              Identify medicinal plants with scientific clarity.
            </h1>
            <p className="text-sm sm:text-base text-[#455A64] leading-relaxed max-w-2xl">
              Upload a specimen photograph or use your live camera to examine leaf morphology, active phytochemicals, traditional uses, and evidence-based safety precautions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigateTo('identify')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1B5E20] text-white text-sm font-semibold hover:bg-[#154A19] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Plant Photo</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('identify')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#1B5E20] bg-white text-[#1B5E20] text-sm font-semibold hover:bg-[#F2F7F2] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Camera className="w-4 h-4" />
              <span>Use Live Camera</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('library')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium text-[#37474F] hover:text-[#1B5E20] transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" />
              <span>Browse Plant Library</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 min-h-[240px] lg:min-h-[340px] border-t lg:border-t-0 lg:border-l border-[#DCE2D3]">
          <BotanicalVisual
            src={HERO_HERBARIUM_IMAGE}
            alt="Herbarium table with fresh Tulsi sprigs, sliced turmeric rhizomes, neem leaves, and specimen jars"
            variant="tulsi"
            aspectClass="w-full h-full"
            className="lg:h-full"
          />
        </div>
      </section>

      {/* Safety Notice */}
      <SafetyBanner compact />

      {/* Featured Medicinal Plants */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#263238]">
              Featured Medicinal Plants
            </h2>
            <p className="text-sm text-[#546E7A] mt-0.5">
              Curated Indian and classical botanical profiles with phytochemical and safety notes
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('library')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B5E20] hover:underline cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>View all {plants.length} plants</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {featuredPlants.map((plant) => {
            const favored = isFavorite(plant.id);
            return (
              <article
                key={plant.id}
                className="bg-white border border-[#DCE2D3] rounded-xl overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5"
              >
                <button
                  type="button"
                  onClick={() => openPlantDetails(plant)}
                  className="text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1B5E20]"
                >
                  <BotanicalVisual
                    src={plant.imageUrl}
                    alt={`${plant.commonName} (${plant.scientificName})`}
                    variant={plant.svgVariant}
                    aspectClass="aspect-[4/3]"
                  />
                </button>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => openPlantDetails(plant)}
                        className="text-left cursor-pointer group"
                      >
                        <h3 className="font-display text-lg font-semibold text-[#263238] group-hover:text-[#1B5E20] transition-colors">
                          {plant.commonName}
                        </h3>
                        <p className="text-xs italic text-[#8D6E63]">{plant.scientificName}</p>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void toggleFavorite({
                            plantKey: plant.id,
                            commonName: plant.commonName,
                            scientificName: plant.scientificName,
                            family: plant.family,
                            category: plant.category,
                            imageRef: plant.imageUrl || `svg:${plant.svgVariant}`,
                          })
                        }
                        aria-label={favored ? `Remove ${plant.commonName} from favorites` : `Save ${plant.commonName} to favorites`}
                        className={`p-2 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                          favored
                            ? 'bg-[#EDF5EE] border-[#66BB6A] text-[#1B5E20]'
                            : 'bg-white border-[#DCE2D3] text-[#607D8B] hover:text-[#1B5E20]'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${favored ? 'fill-[#1B5E20]' : ''}`} />
                      </button>
                    </div>
                    <p className="text-xs text-[#607D8B]">
                      {plant.family} <span aria-hidden="true">·</span> {plant.category}
                    </p>
                    <p className="text-sm text-[#455A64] line-clamp-2 pt-1 leading-relaxed">
                      {plant.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#ECEFE5] flex items-center justify-between text-xs">
                    <span className="text-[#546E7A] truncate">
                      Parts: {plant.medicinalParts.slice(0, 2).join(', ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => openPlantDetails(plant)}
                      className="font-semibold text-[#1B5E20] hover:underline cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Inspect Profile
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Recently Identified Plants + Quick Assistant Card */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-[#DCE2D3] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#263238]">
                Recently Identified Specimens
              </h2>
              <p className="text-xs text-[#546E7A] mt-0.5">
                Your latest Gemini Vision botanical analyses
              </p>
            </div>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => navigateTo('history')}
                className="text-xs font-semibold text-[#1B5E20] hover:underline cursor-pointer whitespace-nowrap"
              >
                Full History
              </button>
            )}
          </div>

          {recentScans.length === 0 ? (
            <div className="py-8 text-center space-y-3 border border-dashed border-[#CED6C3] rounded-lg bg-[#FAFBF7]">
              <p className="text-sm font-medium text-[#263238]">No plant scans recorded yet</p>
              <p className="text-xs text-[#607D8B] max-w-md mx-auto">
                Upload a clear leaf, flower, or bark photograph to receive an instant botanical profile and save it to your research log.
              </p>
              <button
                type="button"
                onClick={() => navigateTo('identify')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1B5E20] text-white text-xs font-semibold hover:bg-[#154A19] transition-colors cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Start First Identification</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#ECEFE5]">
              {recentScans.map((scan) => (
                <div
                  key={scan.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {scan.thumbnailDataUrl ? (
                      <img
                        src={scan.thumbnailDataUrl}
                        alt={scan.commonName}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-lg object-cover border border-[#DCE2D3] shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-[#EDF3EA] border border-[#DCE2D3] flex items-center justify-center text-[#1B5E20] shrink-0">
                        <Camera className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#263238] truncate">
                        {scan.commonName}
                      </p>
                      <p className="text-xs text-[#607D8B] truncate">
                        <span className="italic text-[#8D6E63]">{scan.scientificName}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-mono tabular-nums">
                          {scan.confidence} ({scan.confidenceScore}%)
                        </span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openIdentificationDetails(scan)}
                    className="px-3 py-1.5 rounded-lg border border-[#CED6C3] text-xs font-medium text-[#263238] hover:border-[#1B5E20] hover:text-[#1B5E20] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Open Report
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-[#1B5E20] text-white rounded-xl p-6 space-y-4">
          <MessageSquare className="w-6 h-6 text-[#A5D6A7]" />
          <div className="space-y-2">
            <h2 className="font-display text-xl font-semibold">
              Ask the Botanical Assistant
            </h2>
            <p className="text-sm text-white/85 leading-relaxed">
              Query active phytochemicals, identification markers, toxicity risks, and how traditional uses compare with published research.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('assistant')}
            className="w-full py-2.5 px-4 rounded-lg bg-white text-[#1B5E20] text-sm font-semibold hover:bg-[#F2F5EB] transition-colors cursor-pointer"
          >
            Open AI Assistant
          </button>
        </div>
      </section>
    </div>
  );
};
