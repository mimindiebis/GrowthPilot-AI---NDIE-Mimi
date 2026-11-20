import { useState } from 'react';
import type { FormEvent } from 'react';
import { Send } from 'lucide-react';
import type { AssistantMessage, DiagnosticApiResponse } from '../types/diagnostic';
import { BrandMark, OrbitLoader } from './BrandMark';
import { parseJsonResponse } from '../utils/api';

interface AssistantPanelProps {
  diagnosticContext: DiagnosticApiResponse | null;
  history: AssistantMessage[];
  completedCount: number;
  totalCount: number;
  onAppendMessages: (messages: AssistantMessage[]) => void;
}

export function AssistantPanel({
  diagnosticContext,
  history,
  completedCount,
  totalCount,
  onAppendMessages,
}: AssistantPanelProps) {
  const [question, setQuestion] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const defaultSuggestions = diagnosticContext
    ? [
        `Comment lancer la première action de la Semaine 1 cette semaine ?`,
        `Quels messages publier sur LinkedIn pour atteindre notre objectif ?`,
        `Comment réduire nos freins sur le domaine le plus faible du diagnostic ?`,
        `Quel email de prospection envoyer à nos prospects ${diagnosticContext.input.clientType} ?`,
      ]
    : [
        'Par où commencer pour générer des leads B2B sans gros budget ?',
        'Comment structurer ma visibilité sur Google et les moteurs IA ?',
        'Quels indicateurs marketing suivre chaque mois en PME ?',
      ];

  const latestSuggestions =
    [...history].reverse().find((m) => m.role === 'assistant' && m.suggestedFollowUps?.length)
      ?.suggestedFollowUps ?? defaultSuggestions;

  const sendQuestion = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isSending) return;

    setError(null);
    setIsSending(true);
    setQuestion('');

    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          history: history.map((m) => ({ role: m.role, content: m.content })),
          diagnosticContext: diagnosticContext
            ? {
                input: diagnosticContext.input,
                diagnostic: diagnosticContext.diagnostic,
              }
            : undefined,
          completedActionCount: completedCount,
          totalActionCount: totalCount,
        }),
      });

      const payload = await parseJsonResponse<{
        answer: string;
        suggestedFollowUps?: string[];
        error?: string;
      }>(response, "L'assistant IA n'a pas pu répondre.");
      if (!response.ok) {
        throw new Error(payload.error || "L'assistant IA n'a pas pu répondre.");
      }

      const assistantMsg: AssistantMessage = {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        content: payload.answer,
        suggestedFollowUps: Array.isArray(payload.suggestedFollowUps)
          ? payload.suggestedFollowUps
          : [],
        createdAt: new Date().toISOString(),
      };

      onAppendMessages([userMsg, assistantMsg]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue lors de l'échange avec l'assistant.",
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    sendQuestion(question);
  };

  return (
    <div className="rounded-[20px] border border-[#D9DCEB] bg-white shadow-(--shadow-soft) overflow-hidden flex flex-col">
      {/* Header with Orbit Avatar */}
      <div className="border-b border-[#D9DCEB] bg-[#F7F5FA] px-6 py-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-[#D9DCEB] bg-[#E8E2F5]">
            <BrandMark className="h-6 w-6" variant="lilac" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#30283E]">Assistant GrowthPilot AI</h2>
            <p className="text-xs text-[#5E5570]">
              {diagnosticContext
                ? `Appuyé sur votre diagnostic (${diagnosticContext.input.sector}) et votre plan 30 jours`
                : 'Conseils personnalisés pour votre stratégie marketing B2B'}
            </p>
          </div>
        </div>
      </div>

      {/* Conversation Body */}
      <div className="p-6 space-y-5 max-h-[460px] overflow-y-auto bg-white">
        {history.length === 0 ? (
          <div className="rounded-[16px] border border-[#D9DCEB] bg-[#E8E2F5]/35 p-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <BrandMark className="h-5 w-5" variant="lilac" />
              <p className="text-base font-semibold text-[#30283E]">
                Bonjour, je suis votre copilote Growth Marketing.
              </p>
            </div>
            <p className="text-sm leading-relaxed text-[#5E5570]">
              {diagnosticContext
                ? 'J’ai en mémoire votre diagnostic complet, vos cinq domaines analysés et votre plan sur 30 jours. Posez-moi une question pour rédiger un message, clarifier une action ou prioriser vos efforts.'
                : 'Posez-moi vos questions d’acquisition, de positionnement ou de contenu B2B. Vous pouvez aussi lancer votre diagnostic pour des réponses encore plus ciblées.'}
            </p>
          </div>
        ) : (
          history.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D9DCEB] bg-[#E8E2F5]">
                  <BrandMark className="h-4 w-4" variant="lilac" />
                </div>
              )}
              <div
                className={`max-w-[82%] rounded-[16px] px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-[#30283E] text-white'
                    : 'border border-[#D9DCEB] bg-[#F7F5FA] text-[#30283E]'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))
        )}

        {isSending && (
          <div className="flex items-center gap-3 justify-start">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D9DCEB] bg-[#E8E2F5]">
              <OrbitLoader size="sm" />
            </div>
            <div className="inline-flex items-center gap-2.5 rounded-[16px] border border-[#D9DCEB] bg-[#F7F5FA] px-4 py-3 text-sm text-[#5E5570]">
              <span>Analyse Gemini en cours…</span>
            </div>
          </div>
        )}
      </div>

      {/* Suggestions */}
      <div className="border-t border-[#D9DCEB] bg-[#F7F5FA] px-6 py-4">
        <p className="text-xs font-semibold text-[#5E5570] mb-2.5">Questions suggérées</p>
        <div className="flex flex-wrap gap-2">
          {latestSuggestions.map((item) => (
            <button
              key={item}
              type="button"
              disabled={isSending}
              onClick={() => sendQuestion(item)}
              className="rounded-[12px] border border-[#D9DCEB] bg-white px-3.5 py-2 text-xs font-medium text-[#30283E] hover:border-[#8270D8] hover:bg-[#E8E2F5]/50 transition-colors text-left disabled:opacity-60"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="border-t border-[#D9DCEB] bg-white p-4 sm:px-6">
        {error && (
          <p role="alert" className="mb-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-[12px] px-3.5 py-2.5">
            {error}
          </p>
        )}
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={question}
            disabled={isSending}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Posez votre question sur votre stratégie ou une action du plan…"
            className="flex-1 rounded-[12px] border border-[#D9DCEB] bg-[#F7F5FA]/60 px-4 py-3 text-sm text-[#30283E] placeholder:text-[#5E5570]/60 focus:border-[#8270D8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8270D8]/25"
          />
          <button
            type="submit"
            disabled={isSending || !question.trim()}
            aria-label="Envoyer la question"
            className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#8270D8] px-5 py-3 text-sm font-semibold text-white hover:bg-[#6E5BC7] disabled:opacity-50 transition-colors shrink-0"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Envoyer</span>
          </button>
        </div>
      </form>
    </div>
  );
}
