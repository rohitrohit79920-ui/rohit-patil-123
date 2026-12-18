import React, { useEffect, useRef, useState } from 'react';
import { Loader2, MessageSquare, Send, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafetyBanner } from '../components/SafetyBanner';

const STARTER_QUESTIONS = [
  'What is this plant used for?',
  'What are its medicinal properties?',
  'Which part of this plant is traditionally used?',
  'Is this plant toxic?',
  'Where does this plant grow?',
  'What are its common identification features?',
];

export const AiAssistantPage: React.FC = () => {
  const {
    plants,
    assistantContextPlant,
    askAssistantAboutPlant,
    assistantMessages,
    setAssistantMessages,
  } = useApp();

  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [assistantMessages, sending]);

  const sendQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || sending) return;

    setChatError(null);
    const userMsg = {
      id: `u_${Date.now()}`,
      role: 'user' as const,
      text: question,
      plantContextName: assistantContextPlant?.commonName,
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...assistantMessages, userMsg];
    setAssistantMessages(nextMessages);
    setInputText('');
    setSending(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: question,
          history: nextMessages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          plantContext: assistantContextPlant,
        }),
      });
      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'Assistant could not answer right now.');
      }

      setAssistantMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: data.reply!,
          plantContextName: assistantContextPlant?.commonName,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err: unknown) {
      setChatError(err instanceof Error ? err.message : 'Unable to reach AI assistant.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#263238]">
            AI Botanical Assistant
          </h1>
          <p className="text-sm text-[#455A64] mt-1">
            Ask evidence-aware questions on morphology, traditional uses, active phytochemicals, and plant toxicity.
          </p>
        </div>

        {assistantMessages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setAssistantMessages([]);
              setChatError(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#CED6C3] bg-white text-xs font-medium text-[#37474F] hover:text-[#991B1B] hover:border-[#F2C9C2] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Conversation</span>
          </button>
        )}
      </div>

      {/* Plant Context Pinning Bar */}
      <div className="bg-white border border-[#DCE2D3] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold text-[#263238]">Active Specimen Context</p>
          <p className="text-xs text-[#607D8B]">
            {assistantContextPlant
              ? `${assistantContextPlant.commonName} (${assistantContextPlant.scientificName})`
              : 'General Medicinal Botany (all species)'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Select plant context for assistant"
            value={
              assistantContextPlant
                ? plants.find((p) => p.commonName === assistantContextPlant.commonName)?.id || 'custom'
                : 'general'
            }
            onChange={(e) => {
              const val = e.target.value;
              if (val === 'general') {
                askAssistantAboutPlant(null);
                return;
              }
              const match = plants.find((p) => p.id === val);
              if (match) {
                askAssistantAboutPlant({
                  commonName: match.commonName,
                  scientificName: match.scientificName,
                  family: match.family,
                  medicinalParts: match.medicinalParts,
                  toxicity: match.toxicity,
                });
              }
            }}
            className="rounded-lg border border-[#CED6C3] bg-[#FAFBF7] px-3 py-2 text-xs text-[#263238] focus:outline-none focus:border-[#1B5E20]"
          >
            <option value="general">General Medicinal Botany</option>
            {assistantContextPlant &&
              !plants.some((p) => p.commonName === assistantContextPlant.commonName) && (
                <option value="custom">
                  Scanned: {assistantContextPlant.commonName}
                </option>
              )}
            {plants.map((p) => (
              <option key={p.id} value={p.id}>
                {p.commonName} ({p.scientificName})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chat Viewport */}
      <div className="bg-white border border-[#DCE2D3] rounded-xl flex flex-col min-h-[460px] max-h-[640px]">
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {assistantMessages.length === 0 ? (
            <div className="py-6 space-y-6">
              <div className="text-center space-y-2 max-w-lg mx-auto">
                <div className="w-11 h-11 rounded-full bg-[#EDF5EE] text-[#1B5E20] mx-auto flex items-center justify-center">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <h2 className="font-display text-xl font-semibold text-[#263238]">
                  Ask a Botanical or Phytochemical Question
                </h2>
                <p className="text-sm text-[#546E7A]">
                  Select a species above or ask directly below. Responses distinguish traditional ethnobotanical claims from clinical evidence.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-2xl mx-auto">
                {STARTER_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendQuestion(q)}
                    className="text-left px-4 py-3 rounded-lg border border-[#DCE2D3] bg-[#FAFBF7] text-xs font-medium text-[#263238] hover:border-[#1B5E20] hover:bg-[#EDF5EE] transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            assistantMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[78%] rounded-xl px-4 py-3 text-sm leading-relaxed space-y-1.5 ${
                    msg.role === 'user'
                      ? 'bg-[#1B5E20] text-white'
                      : 'bg-[#F4F6EE] border border-[#DCE2D3] text-[#263238]'
                  }`}
                >
                  {msg.plantContextName && msg.role === 'user' && (
                    <p className="text-[11px] font-mono text-white/75">
                      Context: {msg.plantContextName}
                    </p>
                  )}
                  <div className="whitespace-pre-wrap">{msg.text}</div>
                  <p
                    className={`text-[10px] font-mono tabular-nums ${
                      msg.role === 'user' ? 'text-white/70' : 'text-[#607D8B]'
                    }`}
                  >
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))
          )}

          {sending && (
            <div className="flex justify-start">
              <div className="bg-[#F4F6EE] border border-[#DCE2D3] rounded-xl px-4 py-3 inline-flex items-center gap-2 text-xs text-[#455A64]">
                <Loader2 className="w-4 h-4 animate-spin text-[#1B5E20]" />
                <span>Consulting botanical references...</span>
              </div>
            </div>
          )}

          {chatError && (
            <div className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-4 py-2.5 text-xs text-[#991B1B]">
              {chatError}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendQuestion(inputText);
          }}
          className="p-4 border-t border-[#DCE2D3] bg-[#FAFBF7] flex items-center gap-3 rounded-b-xl"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              assistantContextPlant
                ? `Ask about ${assistantContextPlant.commonName}...`
                : 'Ask about medicinal properties, identification, or toxicity...'
            }
            maxLength={1000}
            className="flex-1 rounded-lg border border-[#CED6C3] bg-white px-4 py-2.5 text-sm text-[#263238] placeholder:text-[#78909C] focus:outline-none focus:border-[#1B5E20]"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || sending}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1B5E20] text-white text-sm font-semibold hover:bg-[#154A19] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>

      <SafetyBanner compact />
    </div>
  );
};
