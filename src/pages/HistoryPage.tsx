import React from 'react';
import { Camera, History, Loader2, MessageSquare, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const HistoryPage: React.FC = () => {
  const {
    history,
    historyLoading,
    openIdentificationDetails,
    deleteIdentification,
    askAssistantAboutPlant,
    navigateTo,
    user,
  } = useApp();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#263238]">
            Identification History
          </h1>
          <p className="text-sm text-[#455A64] mt-1">
            {user
              ? 'Your botanical scan log persisted in Cloud Firestore.'
              : 'Stored locally in your browser. Sign in with Google for cloud persistence.'}
          </p>
        </div>
        <p className="text-xs font-mono tabular-nums text-[#546E7A]">
          {history.length} recorded scan{history.length === 1 ? '' : 's'}
        </p>
      </div>

      {historyLoading ? (
        <div className="bg-white border border-[#DCE2D3] rounded-xl p-12 text-center space-y-3">
          <Loader2 className="w-6 h-6 animate-spin text-[#1B5E20] mx-auto" />
          <p className="text-sm text-[#546E7A]">Loading identification records...</p>
        </div>
      ) : history.length === 0 ? (
        <div className="bg-white border border-[#DCE2D3] rounded-xl p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#EDF5EE] text-[#1B5E20] mx-auto flex items-center justify-center">
            <History className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold text-[#263238]">
              No identification scans yet
            </h2>
            <p className="text-sm text-[#546E7A] max-w-md mx-auto">
              Identify a plant photograph or live camera capture to record its botanical dossier here.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('identify')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1B5E20] text-white text-xs font-semibold cursor-pointer"
          >
            <Camera className="w-4 h-4" />
            <span>Identify a Plant</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((record) => {
            const dt = new Date(record.createdAt);
            const dateStr = dt.toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });
            const timeStr = dt.toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <article
                key={record.id}
                className="bg-white border border-[#DCE2D3] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start sm:items-center gap-4 min-w-0">
                  {record.thumbnailDataUrl ? (
                    <img
                      src={record.thumbnailDataUrl}
                      alt={record.commonName}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-lg object-cover border border-[#DCE2D3] shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-[#EDF3EA] border border-[#DCE2D3] flex items-center justify-center text-[#1B5E20] shrink-0">
                      <Camera className="w-6 h-6" />
                    </div>
                  )}

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-lg font-semibold text-[#263238]">
                        {record.commonName}
                      </h2>
                      <span className="text-xs italic text-[#8D6E63]">
                        {record.scientificName}
                      </span>
                    </div>
                    <p className="text-xs text-[#546E7A] font-mono tabular-nums">
                      {dateStr} · {timeStr} <span aria-hidden="true">·</span> {record.family}{' '}
                      <span aria-hidden="true">·</span> Confidence: {record.confidence} ({record.confidenceScore}%)
                    </p>
                    <p className="text-xs text-[#455A64] line-clamp-2 max-w-2xl">
                      {record.isUnclear ? record.unclearReason || record.description : record.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!record.isUnclear && (
                    <>
                      <button
                        type="button"
                        onClick={() => openIdentificationDetails(record)}
                        className="px-3.5 py-2 rounded-lg bg-[#1B5E20] text-white text-xs font-semibold hover:bg-[#154A19] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Open Report
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          askAssistantAboutPlant({
                            commonName: record.commonName,
                            scientificName: record.scientificName,
                            family: record.family,
                            medicinalParts: record.medicinalParts,
                            toxicity: record.toxicity,
                          })
                        }
                        aria-label={`Ask AI about ${record.commonName}`}
                        className="p-2 rounded-lg border border-[#CED6C3] text-[#37474F] hover:border-[#1B5E20] hover:text-[#1B5E20] transition-colors cursor-pointer"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => void deleteIdentification(record.id)}
                    aria-label={`Delete identification ${record.commonName}`}
                    className="p-2 rounded-lg border border-[#CED6C3] text-[#607D8B] hover:text-[#991B1B] hover:border-[#F2C9C2] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
