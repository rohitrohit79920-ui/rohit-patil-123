import React, { useMemo, useState } from 'react';
import { Heart, Loader2, RotateCcw, Search, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BotanicalVisual } from '../components/BotanicalVisual';

export const PlantLibraryPage: React.FC = () => {
  const { plants, openPlantDetails, isFavorite, toggleFavorite } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedFamily, setSelectedFamily] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedPart, setSelectedPart] = useState('All');

  const [naturalSearchLoading, setNaturalSearchLoading] = useState(false);
  const [naturalMatchedIds, setNaturalMatchedIds] = useState<string[] | null>(null);
  const [naturalExplanation, setNaturalExplanation] = useState<string | null>(null);
  const [naturalError, setNaturalError] = useState<string | null>(null);

  const families = useMemo(
    () => ['All', ...Array.from(new Set(plants.map((p) => p.family))).sort()],
    [plants]
  );

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(plants.map((p) => p.category))).sort()],
    [plants]
  );

  const parts = useMemo(() => {
    const set = new Set<string>();
    for (const plant of plants) {
      for (const part of plant.medicinalParts) {
        set.add(part);
      }
    }
    return ['All', ...Array.from(set).sort()];
  }, [plants]);

  const autocompleteSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return plants
      .filter(
        (p) =>
          p.commonName.toLowerCase().includes(q) ||
          p.scientificName.toLowerCase().includes(q) ||
          p.regionalNames.some((r) => r.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [plants, searchQuery]);

  const filteredPlants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return plants.filter((plant) => {
      if (naturalMatchedIds !== null) {
        if (!naturalMatchedIds.includes(plant.id)) return false;
      } else if (q) {
        const matchesText =
          plant.commonName.toLowerCase().includes(q) ||
          plant.scientificName.toLowerCase().includes(q) ||
          plant.family.toLowerCase().includes(q) ||
          plant.regionalNames.some((r) => r.toLowerCase().includes(q)) ||
          plant.traditionalUses.some((u) => u.toLowerCase().includes(q));
        if (!matchesText) return false;
      }

      if (selectedFamily !== 'All' && plant.family !== selectedFamily) return false;
      if (selectedCategory !== 'All' && plant.category !== selectedCategory) return false;
      if (
        selectedPart !== 'All' &&
        !plant.medicinalParts.some((part) => part.toLowerCase() === selectedPart.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [plants, searchQuery, naturalMatchedIds, selectedFamily, selectedCategory, selectedPart]);

  const runNaturalLanguageSearch = async () => {
    const q = searchQuery.trim();
    if (!q) return;
    setNaturalSearchLoading(true);
    setNaturalError(null);
    setShowSuggestions(false);

    try {
      const response = await fetch('/api/search-natural', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          catalogSummary: plants.map((p) => ({
            id: p.id,
            commonName: p.commonName,
            scientificName: p.scientificName,
            family: p.family,
            category: p.category,
            medicinalParts: p.medicinalParts,
            traditionalUses: p.traditionalUses,
          })),
        }),
      });
      const data = (await response.json()) as {
        matchedIds?: string[];
        explanation?: string;
        error?: string;
      };
      if (!response.ok) {
        throw new Error(data.error || 'Natural search failed.');
      }
      setNaturalMatchedIds(data.matchedIds ?? []);
      setNaturalExplanation(data.explanation ?? null);
    } catch (err: unknown) {
      setNaturalError(err instanceof Error ? err.message : 'Unable to perform AI search.');
    } finally {
      setNaturalSearchLoading(false);
    }
  };

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedFamily('All');
    setSelectedCategory('All');
    setSelectedPart('All');
    setNaturalMatchedIds(null);
    setNaturalExplanation(null);
    setNaturalError(null);
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    selectedFamily !== 'All' ||
    selectedCategory !== 'All' ||
    selectedPart !== 'All' ||
    naturalMatchedIds !== null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#263238]">
            Medicinal Plant Library
          </h1>
          <p className="text-sm text-[#455A64] mt-1">
            Search botanical specimens by name, family, plant part, or natural-language properties.
          </p>
        </div>
        <p className="text-xs font-mono tabular-nums text-[#546E7A] shrink-0">
          Showing {filteredPlants.length} of {plants.length} species
        </p>
      </div>

      {/* Search & Multi-Axis Filters */}
      <section className="bg-white border border-[#DCE2D3] rounded-xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#607D8B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 160)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setNaturalMatchedIds(null);
                setNaturalExplanation(null);
                setShowSuggestions(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchQuery.trim().split(/\s+/).length >= 3) {
                  void runNaturalLanguageSearch();
                }
              }}
              placeholder="Search common, scientific, or regional names—or describe a property..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#CED6C3] bg-[#FAFBF7] text-sm text-[#263238] placeholder:text-[#78909C] focus:outline-none focus:bg-white focus:border-[#1B5E20]"
            />

            {showSuggestions && autocompleteSuggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 z-20 bg-white border border-[#DCE2D3] rounded-lg shadow-md divide-y divide-[#F0F2EA] overflow-hidden">
                {autocompleteSuggestions.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseDown={() => {
                      setSearchQuery(item.commonName);
                      setShowSuggestions(false);
                      openPlantDetails(item);
                    }}
                    className="w-full px-4 py-2.5 text-left hover:bg-[#F4F7EE] flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#263238]">{item.commonName}</p>
                      <p className="text-xs italic text-[#8D6E63]">{item.scientificName}</p>
                    </div>
                    <span className="text-xs text-[#607D8B]">{item.family}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!searchQuery.trim() || naturalSearchLoading}
            onClick={() => void runNaturalLanguageSearch()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#1B5E20] bg-white text-xs sm:text-sm font-semibold text-[#1B5E20] hover:bg-[#EDF5EE] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {naturalSearchLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>AI Natural Search</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3 pt-1">
          <div>
            <label htmlFor="filter-category" className="block text-[11px] font-medium text-[#546E7A] mb-1">
              Medicinal Category
            </label>
            <select
              id="filter-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-lg border border-[#CED6C3] bg-white px-3 py-2 text-xs text-[#263238] focus:outline-none focus:border-[#1B5E20]"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-family" className="block text-[11px] font-medium text-[#546E7A] mb-1">
              Plant Family
            </label>
            <select
              id="filter-family"
              value={selectedFamily}
              onChange={(e) => setSelectedFamily(e.target.value)}
              className="w-full rounded-lg border border-[#CED6C3] bg-white px-3 py-2 text-xs text-[#263238] focus:outline-none focus:border-[#1B5E20]"
            >
              {families.map((fam) => (
                <option key={fam} value={fam}>
                  {fam}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-part" className="block text-[11px] font-medium text-[#546E7A] mb-1">
              Medicinally Used Part
            </label>
            <select
              id="filter-part"
              value={selectedPart}
              onChange={(e) => setSelectedPart(e.target.value)}
              className="w-full rounded-lg border border-[#CED6C3] bg-white px-3 py-2 text-xs text-[#263238] focus:outline-none focus:border-[#1B5E20]"
            >
              {parts.map((part) => (
                <option key={part} value={part}>
                  {part}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              disabled={!hasActiveFilters}
              onClick={resetAllFilters}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#CED6C3] text-xs font-medium text-[#37474F] hover:bg-[#F8F9F3] disabled:opacity-40 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>
        </div>

        {naturalExplanation && (
          <div className="bg-[#EDF5EE] border border-[#C6DEC8] rounded-lg px-4 py-2.5 text-xs text-[#1B5E20] flex items-center justify-between gap-3">
            <span>{naturalExplanation}</span>
            <button
              type="button"
              onClick={() => {
                setNaturalMatchedIds(null);
                setNaturalExplanation(null);
              }}
              className="underline font-medium shrink-0 cursor-pointer"
            >
              Clear AI Filter
            </button>
          </div>
        )}

        {naturalError && (
          <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-4 py-2.5 text-xs text-[#991B1B]">
            {naturalError}
          </div>
        )}
      </section>

      {/* Plant Cards Grid */}
      {filteredPlants.length === 0 ? (
        <div className="bg-white border border-[#DCE2D3] rounded-xl p-12 text-center space-y-3">
          <p className="font-display text-xl font-semibold text-[#263238]">
            No medicinal plants match these criteria
          </p>
          <p className="text-sm text-[#546E7A]">
            Try clearing one of your active filters or searching with a broader term.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1B5E20] text-white text-xs font-semibold cursor-pointer"
          >
            <span>Show All Species</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPlants.map((plant) => {
            const favored = isFavorite(plant.id);
            return (
              <article
                key={plant.id}
                className="bg-white border border-[#DCE2D3] rounded-xl overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5"
              >
                <button
                  type="button"
                  onClick={() => openPlantDetails(plant)}
                  className="text-left cursor-pointer"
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
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => openPlantDetails(plant)}
                        className="text-left cursor-pointer group"
                      >
                        <h2 className="font-display text-lg font-semibold text-[#263238] group-hover:text-[#1B5E20] transition-colors">
                          {plant.commonName}
                        </h2>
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
                    <p className="text-xs text-[#546E7A]">
                      Regional: {plant.regionalNames.slice(0, 2).join(', ')}
                    </p>
                    <p className="text-sm text-[#455A64] line-clamp-2 pt-1 leading-relaxed">
                      {plant.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#ECEFE5] flex items-center justify-between text-xs">
                    <span className="text-[#546E7A] truncate">
                      Used: {plant.medicinalParts.join(', ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => openPlantDetails(plant)}
                      className="font-semibold text-[#1B5E20] hover:underline cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Details
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
