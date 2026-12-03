import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  PhoneCall,
  X,
} from 'lucide-react';
import type { DiagnosticApiResponse, ExpertRequestResponse } from '../types/diagnostic';
import { parseJsonResponse } from '../utils/api';

interface CallbackPopupModalProps {
  isOpen: boolean;
  onDismissToToast: () => void;
  onSubmitted: () => void;
  diagnosticContext?: DiagnosticApiResponse | null;
}

const CALLBACK_TOPICS = [
  'En savoir plus sur la méthode GrowthPilot AI',
  'Être recontacté pour un accompagnement sur mesure',
  'Poser une question sur les audits ou tarifs',
];

const CALLBACK_SLOTS = ['Indifférent', 'Matin (9h–12h)', 'Après-midi (14h–18h30)'];

export function CallbackPopupModal({
  isOpen,
  onDismissToToast,
  onSubmitted,
  diagnosticContext,
}: CallbackPopupModalProps) {
  const [topic, setTopic] = useState(CALLBACK_TOPICS[0]);
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState(diagnosticContext?.input.companyName ?? '');
  const [workEmail, setWorkEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredSlot, setPreferredSlot] = useState(CALLBACK_SLOTS[0]);
  const [note, setNote] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<ExpertRequestResponse | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (diagnosticContext?.input.companyName && !company) {
      setCompany(diagnosticContext.input.companyName);
    }
  }, [diagnosticContext, company]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onDismissToToast();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onDismissToToast]);

  if (!isOpen) return null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!fullName.trim() || !company.trim() || !emailRegex.test(workEmail.trim())) {
      setErrorMessage(
        'Veuillez renseigner votre nom, votre entreprise et un e-mail professionnel valide.',
      );
      return;
    }

    if (!consentAccepted) {
      setErrorMessage('Veuillez confirmer votre accord pour être recontacté par notre équipe.');
      return;
    }

    const composedMessage = [
      phone.trim() ? `Téléphone pour rappel : ${phone.trim()}` : null,
      `Créneau souhaité : ${preferredSlot}`,
      note.trim() ? `Précision : ${note.trim()}` : null,
    ]
      .filter(Boolean)
      .join(' · ');

    setSubmitting(true);
    try {
      const response = await fetch('/api/expert-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          company: company.trim(),
          workEmail: workEmail.trim(),
          jobTitle: 'Demande de rappel découverte',
          primaryNeed: topic,
          message: composedMessage,
          consentAccepted,
          diagnosticContext: diagnosticContext
            ? {
                companyName: diagnosticContext.input.companyName,
                sector: diagnosticContext.input.sector,
                companySize: diagnosticContext.input.companySize,
                maturityLevel: diagnosticContext.diagnostic.maturityEvaluation.level,
                maturityScore: diagnosticContext.diagnostic.maturityEvaluation.score,
                topGrowthOpportunity:
                  diagnosticContext.diagnostic.maturityEvaluation.topGrowthOpportunity,
              }
            : undefined,
        }),
      });

      const payload = await parseJsonResponse<ExpertRequestResponse & { error?: string }>(
        response,
        'Impossible d’enregistrer votre demande pour le moment.',
      );
      if (!response.ok) {
        throw new Error(payload.error || 'Impossible d’enregistrer votre demande pour le moment.');
      }

      setResult(payload as ExpertRequestResponse);
      onSubmitted();
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Une erreur est survenue lors de l’envoi de votre demande.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySummary = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.formattedSummary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#30283E]/55 px-4 py-6 backdrop-blur-xs animate-fade-in-soft"
      role="dialog"
      aria-modal="true"
      aria-label="Être recontacté par l'équipe GrowthPilot AI"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onDismissToToast();
        }
      }}
    >
      <div className="relative my-auto w-full max-w-lg rounded-[20px] border border-[#D9DCEB] bg-white p-6 sm:p-7 shadow-(--shadow-soft)">
        <button
          type="button"
          onClick={onDismissToToast}
          aria-label="Fermer et conserver le rappel"
          className="absolute right-4 top-4 rounded-[12px] p-2 text-[#5E5570] hover:bg-[#E8E2F5]/60 hover:text-[#30283E] transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {result ? (
          <div className="space-y-4">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#E8E2F5] text-[#5B48B6]">
              <CheckCircle2 className="h-6 w-6" />
            </div>

            <div className="space-y-1.5">
              <p className="font-mono text-xs text-[#5E5570] tabular-nums">
                Référence {result.referenceId}
              </p>
              <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-[#30283E]">
                {result.deliveryMode === 'webhook_sent'
                  ? 'Demande de rappel enregistrée'
                  : 'Votre demande est prête'}
              </h3>
              <p className="text-sm leading-relaxed text-[#5E5570]">{result.message}</p>
            </div>

            <div className="rounded-[14px] border border-[#D9DCEB] bg-[#F7F5FA] p-3.5">
              <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#30283E]">
                {result.formattedSummary}
              </pre>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={result.mailtoHref}
                className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#8270D8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6E5BC7] transition-colors"
              >
                <Mail className="h-4 w-4" />
                <span>Envoyer par e-mail</span>
              </a>

              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center justify-center gap-2 rounded-[12px] border border-[#D9DCEB] bg-white px-4 py-2.5 text-sm font-medium text-[#30283E] hover:bg-[#E8E2F5]/60 transition-colors"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-700" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span>{copied ? 'Copié' : 'Copier'}</span>
              </button>

              <button
                type="button"
                onClick={onDismissToToast}
                className="ml-auto text-sm font-medium text-[#5E5570] hover:text-[#30283E]"
              >
                Fermer
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="pr-8">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#5B48B6]">
                <PhoneCall className="h-3.5 w-3.5" />
                <span>Échange découverte · Paris 16e &amp; visio</span>
              </div>
              <h3 className="mt-1.5 font-editorial text-2xl font-semibold tracking-tight text-[#30283E] text-balance">
                Envie d’en savoir plus ?
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5E5570]">
                Laissez vos coordonnées : un consultant de notre équipe vous recontacte sous 24 h
                ouvrées, sans engagement.
              </p>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#30283E]">
                Quel est votre besoin ?
              </span>
              <div className="mt-1.5 grid grid-cols-1 gap-1.5">
                {CALLBACK_TOPICS.map((item) => {
                  const active = topic === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTopic(item)}
                      className={`flex items-center justify-between rounded-[11px] border px-3 py-2 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#8270D8] bg-[#E8E2F5] font-semibold text-[#5B48B6]'
                          : 'border-[#D9DCEB] bg-[#F7F5FA]/60 text-[#30283E] hover:border-[#B7A9E8]'
                      }`}
                    >
                      <span>{item}</span>
                      {active && <Check className="h-3.5 w-3.5 shrink-0 text-[#5B48B6]" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="cb-fullname" className="block text-xs font-semibold text-[#30283E]">
                  Nom et prénom
                </label>
                <input
                  id="cb-fullname"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Camille Laurent"
                  className="gp-input mt-1 w-full px-3 py-2 text-sm placeholder:text-[#5E5570]/50"
                />
              </div>

              <div>
                <label htmlFor="cb-company" className="block text-xs font-semibold text-[#30283E]">
                  Entreprise
                </label>
                <input
                  id="cb-company"
                  type="text"
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Nexia Solutions"
                  className="gp-input mt-1 w-full px-3 py-2 text-sm placeholder:text-[#5E5570]/50"
                />
              </div>

              <div>
                <label htmlFor="cb-email" className="block text-xs font-semibold text-[#30283E]">
                  E-mail professionnel
                </label>
                <input
                  id="cb-email"
                  type="email"
                  required
                  value={workEmail}
                  onChange={(e) => setWorkEmail(e.target.value)}
                  placeholder="camille@entreprise.fr"
                  className="gp-input mt-1 w-full px-3 py-2 text-sm placeholder:text-[#5E5570]/50"
                />
              </div>

              <div>
                <label htmlFor="cb-phone" className="block text-xs font-semibold text-[#30283E]">
                  Téléphone <span className="font-normal text-[#5E5570]">(facultatif)</span>
                </label>
                <input
                  id="cb-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="06 12 34 56 78"
                  className="gp-input mt-1 w-full px-3 py-2 text-sm placeholder:text-[#5E5570]/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="cb-slot" className="block text-xs font-semibold text-[#5E5570]">
                  Créneau souhaité
                </label>
                <select
                  id="cb-slot"
                  value={preferredSlot}
                  onChange={(e) => setPreferredSlot(e.target.value)}
                  className="gp-input mt-1 w-full px-3 py-2 text-sm"
                >
                  {CALLBACK_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="cb-note" className="block text-xs font-semibold text-[#5E5570]">
                  Question rapide <span className="font-normal">(facultatif)</span>
                </label>
                <input
                  id="cb-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ex. : audit SEO, devis…"
                  className="gp-input mt-1 w-full px-3 py-2 text-sm placeholder:text-[#5E5570]/50"
                />
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#5E5570] cursor-pointer">
              <input
                type="checkbox"
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#D9DCEB] accent-[#8270D8] focus:ring-[#8270D8]"
              />
              <span>
                J’accepte d’être recontacté par l’équipe GrowthPilot AI uniquement suite à cette
                demande.
              </span>
            </label>

            {errorMessage && (
              <div
                role="alert"
                className="rounded-[12px] border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700"
              >
                {errorMessage}
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={onDismissToToast}
                className="text-xs font-medium text-[#5E5570] hover:text-[#30283E] transition-colors"
              >
                Plus tard
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#8270D8] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#6E5BC7] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{submitting ? 'Envoi…' : 'Être recontacté'}</span>
                {!submitting && <ArrowRight className="h-4 w-4" />}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
