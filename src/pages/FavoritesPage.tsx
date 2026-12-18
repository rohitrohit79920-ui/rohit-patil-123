import React, { useState } from 'react';
import { BookOpen, Check, Heart, Loader2, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BotanicalVisual } from '../components/BotanicalVisual';

export const FavoritesPage: React.FC = () => {
  const {
    favorites,
    favoritesLoading,
    plants,
    openPlantDetails,
    updateFavoriteNotes,
    removeFavorite,
    navigateTo,
    user,
  } = useApp();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);

  const handleSaveNotes = async (favoriteId: string) => {
    setSavingId(favoriteId);
    try {
      await updateFavoriteNotes(favoriteId, draftNote);
      setEditingId(null);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#263238]">
            My Saved Favorites
          </h1>
          <p className="text-sm text-[#455A64] mt-1">
            {user
              ? 'Synced to your Google account in Cloud Firestore.'
              : 'Stored locally in your browser. Sign in with Google to sync across devices.'}
          </p>
        </div>
        <p className="text-xs font-mono tabular-nums text-[#546E7A]">
          {favorites.length} saved specimen{favorites.length === 1 ? '' : 's'}
        </p>
      </div>

      {favoritesLoading ? (
        <div className="bg-white border border-[#DCE2D3] rounded-xl p-12 text-center space-y-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#1B5E20] mx-auto" />
          <p className="text-sm text-[#546E7A]">Loading saved specimens...</p>
        </div>
      ) : favorites.length === 0 ? (
        <div className="bg-white border border-[#DCE2D3] rounded-xl p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#EDF5EE] text-[#1B5E20] mx-auto flex items-center justify-center">
            <Heart className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold text-[#263238]">
              No favorite plants saved yet
            </h2>
            <p className="text-sm text-[#546E7A] max-w-md mx-auto">
              Bookmark species from the Plant Library or after an AI plant scan to build your personal herbarium collection.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigateTo('library')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1B5E20] text-white text-xs font-semibold cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              <span>Explore Plant Library</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {favorites.map((fav) => {
            const matchedPlant = plants.find(
              (p) => p.id === fav.plantKey || p.scientificName === fav.scientificName
            );
            const isEditing = editingId === fav.id;

            return (
              <article
                key={fav.id}
                className="bg-white border border-[#DCE2D3] rounded-xl overflow-hidden flex flex-col"
              >
                <BotanicalVisual
                  src={matchedPlant?.imageUrl || (fav.imageRef.startsWith('/') ? fav.imageRef : undefined)}
                  alt={fav.commonName}
                  variant={matchedPlant?.svgVariant || 'tulsi'}
                  aspectClass="aspect-[4/3]"
                />
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="font-display text-lg font-semibold text-[#263238]">
                          {fav.commonName}
                        </h2>
                        <p className="text-xs italic text-[#8D6E63]">{fav.scientificName}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void removeFavorite(fav.id)}
                        aria-label={`Remove ${fav.commonName}`}
                        className="p-2 rounded-lg border border-[#DCE2D3] text-[#607D8B] hover:text-[#991B1B] hover:border-[#F2C9C2] transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#607D8B]">
                      {fav.family} <span aria-hidden="true">·</span> {fav.category}
                    </p>

                    {/* Editable Botanical Notes */}
                    {isEditing ? (
                      <div className="space-y-2 pt-1">
                        <textarea
                          rows={2}
                          maxLength={600}
                          value={draftNote}
                          onChange={(e) => setDraftNote(e.target.value)}
                          placeholder="Add field notes or research observations..."
                          className="w-full rounded-lg border border-[#CED6C3] p-2 text-xs text-[#263238] focus:outline-none focus:border-[#1B5E20]"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={savingId === fav.id}
                            onClick={() => void handleSaveNotes(fav.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B5E20] text-white text-xs font-medium cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Save Note</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-3 py-1.5 rounded-lg text-xs text-[#546E7A] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="pt-1">
                        <p className="text-xs text-[#455A64] leading-relaxed">
                          {fav.notes ? fav.notes : 'No personal notes added yet.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(fav.id);
                            setDraftNote(fav.notes);
                          }}
                          className="text-xs font-medium text-[#1B5E20] hover:underline mt-1 cursor-pointer"
                        >
                          {fav.notes ? 'Edit Note' : 'Add Note'}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#ECEFE5] flex items-center justify-between text-xs">
                    <span className="font-mono tabular-nums text-[#607D8B]">
                      Saved {new Date(fav.createdAt).toLocaleDateString()}
                    </span>
                    {matchedPlant && (
                      <button
                        type="button"
                        onClick={() => openPlantDetails(matchedPlant)}
                        className="font-semibold text-[#1B5E20] hover:underline cursor-pointer"
                      >
                        View Profile
                      </button>
                    )}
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
