import { useState } from 'react';
import type { FormEvent } from 'react';
import { Check, CheckCircle2, Copy, Loader2, Mail } from 'lucide-react';
import type { DiagnosticApiResponse, ExpertRequestResponse } from '../types/diagnostic';
import { parseJsonResponse } from '../utils/api';

interface ExpertConnectSectionProps {
  diagnosticContext?: DiagnosticApiResponse | null;
  onSuccessClose?: () => void;
  compact?: boolean;
}

const NEED_OPTIONS = [
  'Mettre en œuvre le plan d’action 30 jours',
  'Structurer l’acquisition et la prospection B2B',
  'Développer la visibilité SEO et GEO (moteurs IA)',
  'Organiser le CRM, le suivi des KPI et l’automatisation',
  'Autre besoin d’accompagnement marketing',
];

export function ExpertConnectSection({
  diagnosticContext,
  onSuccessClose,
  compact = false,
}: ExpertConnectSectionProps) {
  const [fullName, setFullName] = useState('');
  const [company, setCompany] = useState(diagnosticContext?.input.companyName ?? '');
  const [workEmail, setWorkEmail] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [primaryNeed, setPrimaryNeed] = useState(NEED_OPTIONS[0]);
  const [message, setMessage] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<ExpertRequestResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage(null);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (
      !fullName.trim() ||
      !company.trim() ||
      !jobTitle.trim() ||
      !primaryNeed.trim() ||
      !emailRegex.test(workEmail.trim())
    ) {
      setErrorMessage(
        'Veuillez renseigner votre nom et prénom, votre entreprise, votre fonction, un e-mail professionnel valide et votre besoin principal.',
      );
      return;
    }

    if (!consentAccepted) {
      setErrorMessage(
        'Veuillez cocher la case de consentement afin de préparer votre demande d’accompagnement.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/expert-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          company: company.trim(),
          workEmail: workEmail.trim(),
          jobTitle: jobTitle.trim(),
          primaryNeed: primaryNeed.trim(),
          message: message.trim() || undefined,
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
        'Impossible de préparer votre demande pour le moment.',
      );
      if (!response.ok) {
        throw new Error(payload.error || 'Impossible de préparer votre demande pour le moment.');
      }

      setResult(payload as ExpertRequestResponse);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Une erreur est survenue lors du traitement de votre demande.',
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

  if (result) {
    return (
      <div className="space-y-5">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#E8E2F5] text-[#5B48B6]">
          <CheckCircle2 className="h-6 w-6" />
        </div>

        <div className="space-y-2">
          <p className="font-mono text-xs text-[#5E5570] tabular-nums">
            Référence {result.referenceId}
          </p>
          <h3 className="text-xl sm:text-2xl font-bold text-[#30283E]">
            {result.deliveryMode === 'webhook_sent'
              ? 'Demande d’accompagnement transmise'
              : 'Demande préparée pour envoi'}
          </h3>
          <p className="text-sm leading-relaxed text-[#5E5570]">{result.message}</p>
        </div>

        <div className="rounded-[16px] border border-[#D9DCEB] bg-[#F7F5FA] p-4">
          <p className="text-xs font-semibold text-[#5E5570]">Récapitulatif structuré</p>
          <pre className="mt-2 whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#30283E]">
            {result.formattedSummary}
          </pre>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={result.mailtoHref}
            className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#8270D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6E5BC7] transition-colors"
          >
            <Mail className="h-4 w-4" />
            <span>Envoyer par e-mail ({result.contactEmail})</span>
          </a>

          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center justify-center gap-2 rounded-[12px] border border-[#D9DCEB] bg-white px-4 py-2.5 text-sm font-medium text-[#30283E] hover:bg-[#E8E2F5]/60 transition-colors"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Récapitulatif copié' : 'Copier le récapitulatif'}</span>
          </button>

          {onSuccessClose && (
            <button
              type="button"
              onClick={onSuccessClose}
              className="ml-auto text-sm font-medium text-[#5E5570] hover:text-[#30283E]"
            >
              Fermer
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <p className="text-xs font-semibold text-[#5B48B6]">
          Expert Connect · Accompagnement humain
        </p>
        <h3 className="mt-1 text-xl sm:text-2xl font-bold text-[#30283E]">
          {diagnosticContext
            ? 'Passez à l’exécution avec l’équipe GrowthPilot AI'
            : 'Échanger avec un expert GrowthPilot AI'}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#5E5570]">
          {diagnosticContext
            ? 'Votre diagnostic révèle plusieurs opportunités de croissance. Nos experts peuvent vous accompagner dans leur mise en œuvre.'
            : 'Décrivez votre contexte commercial afin de préparer un échange personnalisé avec un spécialiste acquisition B2B.'}{' '}
          Échanges possibles à distance ou en physique au{' '}
          <span className="font-semibold text-[#30283E]">
            210 Avenue de Versailles, 75016 Paris
          </span>
          .
        </p>
      </div>

      {diagnosticContext && (
        <div className="rounded-[12px] border border-[#D9DCEB] bg-[#E8E2F5]/45 px-4 py-2.5 text-xs text-[#30283E]">
          Contexte rattaché :{' '}
          {diagnosticContext.input.companyName ? `${diagnosticContext.input.companyName} · ` : ''}
          {diagnosticContext.input.sector} · {diagnosticContext.input.companySize} · Maturité{' '}
          {diagnosticContext.diagnostic.maturityEvaluation.level} (
          <span className="font-mono font-semibold tabular-nums">
            {diagnosticContext.diagnostic.maturityEvaluation.score}/100
          </span>
          )
        </div>
      )}

      <div className={`grid grid-cols-1 gap-4 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'}`}>
        <div>
          <label htmlFor="ec-fullname" className="block text-sm font-medium text-[#30283E]">
            Nom et prénom
          </label>
          <input
            id="ec-fullname"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Camille Laurent"
            className="mt-1.5 w-full rounded-[12px] border border-[#D9DCEB] bg-white px-3.5 py-2.5 text-sm text-[#30283E] placeholder:text-[#5E5570]/55 focus:border-[#8270D8] focus:outline-none focus:ring-2 focus:ring-[#8270D8]/25"
          />
        </div>

        <div>
          <label htmlFor="ec-company" className="block text-sm font-medium text-[#30283E]">
            Entreprise
          </label>
          <input
            id="ec-company"
            type="text"
            required
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Nexia Solutions"
            className="mt-1.5 w-full rounded-[12px] border border-[#D9DCEB] bg-white px-3.5 py-2.5 text-sm text-[#30283E] placeholder:text-[#5E5570]/55 focus:border-[#8270D8] focus:outline-none focus:ring-2 focus:ring-[#8270D8]/25"
          />
        </div>

        <div>
          <label htmlFor="ec-email" className="block text-sm font-medium text-[#30283E]">
            Adresse e-mail professionnelle
          </label>
          <input
            id="ec-email"
            type="email"
            required
            value={workEmail}
            onChange={(e) => setWorkEmail(e.target.value)}
            placeholder="camille@entreprise.fr"
            className="mt-1.5 w-full rounded-[12px] border border-[#D9DCEB] bg-white px-3.5 py-2.5 text-sm text-[#30283E] placeholder:text-[#5E5570]/55 focus:border-[#8270D8] focus:outline-none focus:ring-2 focus:ring-[#8270D8]/25"
          />
        </div>

        <div>
          <label htmlFor="ec-job" className="block text-sm font-medium text-[#30283E]">
            Fonction
          </label>
          <input
            id="ec-job"
            type="text"
            required
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            placeholder="Dirigeante / Responsable marketing"
            className="mt-1.5 w-full rounded-[12px] border border-[#D9DCEB] bg-white px-3.5 py-2.5 text-sm text-[#30283E] placeholder:text-[#5E5570]/55 focus:border-[#8270D8] focus:outline-none focus:ring-2 focus:ring-[#8270D8]/25"
          />
        </div>
      </div>

      <div>
        <label htmlFor="ec-need" className="block text-sm font-medium text-[#30283E]">
          Besoin principal
        </label>
        <select
          id="ec-need"
          value={primaryNeed}
          onChange={(e) => setPrimaryNeed(e.target.value)}
          className="mt-1.5 w-full rounded-[12px] border border-[#D9DCEB] bg-white px-3.5 py-2.5 text-sm text-[#30283E] focus:border-[#8270D8] focus:outline-none focus:ring-2 focus:ring-[#8270D8]/25"
        >
          {NEED_OPTIONS.map((need) => (
            <option key={need} value={need}>
              {need}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="ec-message" className="block text-sm font-medium text-[#30283E]">
          Message <span className="font-normal text-[#5E5570]">(facultatif)</span>
        </label>
        <textarea
          id="ec-message"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Précisez vos échéances, contraintes ou attentes..."
          className="mt-1.5 w-full rounded-[12px] border border-[#D9DCEB] bg-white px-3.5 py-2 text-sm text-[#30283E] placeholder:text-[#5E5570]/55 focus:border-[#8270D8] focus:outline-none focus:ring-2 focus:ring-[#8270D8]/25"
        />
      </div>

      <label className="flex items-start gap-3 text-xs leading-relaxed text-[#5E5570] cursor-pointer">
        <input
          type="checkbox"
          checked={consentAccepted}
          onChange={(e) => setConsentAccepted(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-[#D9DCEB] accent-[#8270D8] focus:ring-[#8270D8]"
        />
        <span>
          J’accepte que ces informations soient utilisées uniquement pour préparer et traiter ma
          demande d’accompagnement auprès de l’équipe GrowthPilot AI, sans cession à des tiers.
        </span>
      </label>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-[12px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          {errorMessage}
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-1">
        {onSuccessClose && (
          <button
            type="button"
            onClick={onSuccessClose}
            className="rounded-[12px] border border-[#D9DCEB] bg-white px-4 py-2.5 text-sm font-medium text-[#30283E] hover:bg-[#E8E2F5]/60 transition-colors"
          >
            Annuler
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#8270D8] px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#6E5BC7] disabled:opacity-60 transition-colors"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitting ? 'Préparation...' : 'Demander un accompagnement'}
        </button>
      </div>
    </form>
  );
}
