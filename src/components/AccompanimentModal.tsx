import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertCircle,
  CalendarClock,
  Check,
  CheckCircle2,
  ExternalLink,
  FileText,
  Info,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CommercialSettings,
  CompanyBillingProfile,
  ExpertiseDomain,
  OrderPreparationRecord,
  PublicCommercialService,
  PublicConsultingOffer,
  QuoteRequestRecord,
} from '../types/commercial';
import { EXPERTISE_DOMAINS } from '../types/commercial';
import type { DiagnosticApiResponse } from '../types/diagnostic';
import { parseJsonResponse } from '../utils/api';
import {
  calculateTtc,
  calculateVatAmount,
  formatCurrencyEur,
  formatVatPercentage,
} from '../utils/pricing';

export type AccompanimentModalMode =
  | { type: 'services' }
  | { type: 'consulting'; offer: PublicConsultingOffer }
  | { type: 'quote'; preselectedDomains?: ExpertiseDomain[]; relatedOfferId?: string };

interface AccompanimentModalProps {
  isOpen: boolean;
  initialMode: AccompanimentModalMode;
  services: PublicCommercialService[];
  consultingOffers: PublicConsultingOffer[];
  settings: CommercialSettings;
  selectedServiceIds: string[];
  companyProfile: CompanyBillingProfile | null;
  diagnosticContext: DiagnosticApiResponse | null;
  onClose: () => void;
  onToggleService: (serviceId: string) => void;
  onClearServices: () => void;
  onOrderPrepared: (order: OrderPreparationRecord, billingProfile: CompanyBillingProfile) => void;
  onQuoteSubmitted: (quote: QuoteRequestRecord) => void;
  onOpenWorkspaceCommercial: () => void;
}

export function AccompanimentModal({
  isOpen,
  initialMode,
  services,
  settings,
  selectedServiceIds,
  companyProfile,
  diagnosticContext,
  onClose,
  onToggleService,
  onClearServices,
  onOrderPrepared,
  onQuoteSubmitted,
  onOpenWorkspaceCommercial,
}: AccompanimentModalProps) {
  const [activeFlow, setActiveFlow] = useState<'order' | 'quote'>(
    initialMode.type === 'quote' ? 'quote' : 'order',
  );
  const [consultingOffer, setConsultingOffer] = useState<PublicConsultingOffer | null>(
    initialMode.type === 'consulting' ? initialMode.offer : null,
  );

  // Parcours A — Facturation & Conditions
  const [companyName, setCompanyName] = useState('');
  const [siretOrVat, setSiretOrVat] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactRole, setContactRole] = useState('');
  const [projectNotes, setProjectNotes] = useState('');
  const [cgvAccepted, setCgvAccepted] = useState(false);
  const [engagement3MonthsAccepted, setEngagement3MonthsAccepted] = useState(false);

  // Parcours B — Devis personnalisé
  const [quoteDomains, setQuoteDomains] = useState<ExpertiseDomain[]>([
    'Stratégie marketing',
  ]);
  const [needSummary, setNeedSummary] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [targetObjectives, setTargetObjectives] = useState('');
  const [indicativeBudget, setIndicativeBudget] = useState('');
  const [desiredTimeline, setDesiredTimeline] = useState('');
  const [phone, setPhone] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<OrderPreparationRecord | null>(null);
  const [createdQuote, setCreatedQuote] = useState<{
    quote: QuoteRequestRecord;
    mailtoHref: string;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setCreatedOrder(null);
    setCreatedQuote(null);
    setCgvAccepted(false);
    setEngagement3MonthsAccepted(false);

    if (initialMode.type === 'quote') {
      setActiveFlow('quote');
      setConsultingOffer(null);
      if (initialMode.preselectedDomains && initialMode.preselectedDomains.length > 0) {
        setQuoteDomains(initialMode.preselectedDomains);
      }
    } else if (initialMode.type === 'consulting') {
      setActiveFlow('order');
      setConsultingOffer(initialMode.offer);
    } else {
      setActiveFlow('order');
      setConsultingOffer(null);
    }

    setCompanyName(
      companyProfile?.companyName || diagnosticContext?.input.companyName || '',
    );
    setSiretOrVat(companyProfile?.siretOrVat || '');
    setBillingAddress(companyProfile?.billingAddress || '');
    setContactName(companyProfile?.contactName || '');
    setContactEmail(companyProfile?.contactEmail || '');
    setContactRole(companyProfile?.contactRole || '');

    if (diagnosticContext?.input.primaryGoal && !targetObjectives) {
      setTargetObjectives(diagnosticContext.input.primaryGoal);
    }
    if (diagnosticContext?.input.mainChallenge && !needSummary) {
      setNeedSummary(diagnosticContext.input.mainChallenge.slice(0, 220));
    }
  }, [isOpen, initialMode, companyProfile, diagnosticContext]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedServices = services.filter((svc) => selectedServiceIds.includes(svc.id));
  const isConsultingOrder = Boolean(consultingOffer);

  const baseHt = consultingOffer
    ? consultingOffer.priceHtMonthly
    : selectedServices.reduce((sum, s) => sum + s.priceHt, 0);
  const vatAmount = calculateVatAmount(baseHt, settings.vatRate);
  const totalTtc = calculateTtc(baseHt, settings.vatRate);
  const total3MonthsHt = consultingOffer
    ? consultingOffer.priceHtMonthly * consultingOffer.initialCommitmentMonths
    : 0;
  const total3MonthsTtc = consultingOffer
    ? calculateTtc(total3MonthsHt, settings.vatRate)
    : 0;

  const toggleQuoteDomain = (domain: ExpertiseDomain) => {
    setQuoteDomains((prev) =>
      prev.includes(domain) ? prev.filter((d) => d !== domain) : [...prev, domain],
    );
  };

  const handlePrepareOrder = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const billing: CompanyBillingProfile = {
      companyName: companyName.trim(),
      siretOrVat: siretOrVat.trim() || undefined,
      billingAddress: billingAddress.trim(),
      contactName: contactName.trim(),
      contactEmail: contactEmail.trim(),
      contactRole: contactRole.trim() || undefined,
    };

    try {
      const response = await fetch('/api/orders/prepare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderType: isConsultingOrder ? 'consulting_retainer' : 'standard_services',
          serviceIds: isConsultingOrder ? undefined : selectedServices.map((s) => s.id),
          consultingOfferId: consultingOffer?.id,
          billingProfile: billing,
          cgvAccepted,
          engagement3MonthsAccepted: isConsultingOrder ? engagement3MonthsAccepted : true,
          projectNotes: projectNotes.trim() || undefined,
        }),
      });
      const payload = await parseJsonResponse<{ order?: OrderPreparationRecord; error?: string }>(
        response,
        'Impossible d’enregistrer la préparation.',
      );
      if (!response.ok || !payload.order) {
        throw new Error(payload.error || 'Impossible d’enregistrer la préparation.');
      }
      const order = payload.order;
      setCreatedOrder(order);
      onOrderPrepared(order, billing);
      if (!isConsultingOrder) {
        onClearServices();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erreur lors de la préparation de la commande.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitQuote = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domains: quoteDomains,
          needSummary: needSummary.trim(),
          projectDescription: projectDescription.trim(),
          targetObjectives: targetObjectives.trim(),
          indicativeBudget: indicativeBudget.trim() || undefined,
          desiredTimeline: desiredTimeline.trim() || undefined,
          companyName: companyName.trim(),
          contactName: contactName.trim(),
          contactEmail: contactEmail.trim(),
          contactRole: contactRole.trim() || undefined,
          phone: phone.trim() || undefined,
          relatedConsultingOfferId:
            initialMode.type === 'quote' ? initialMode.relatedOfferId : undefined,
          diagnosticContext: diagnosticContext
            ? {
                maturityScore: diagnosticContext.diagnostic.maturityEvaluation.score,
                maturityLevel: diagnosticContext.diagnostic.maturityEvaluation.level,
                sector: diagnosticContext.input.sector,
              }
            : undefined,
        }),
      });
      const payload = await parseJsonResponse<{
        quote?: QuoteRequestRecord;
        mailtoHref?: string;
        message?: string;
        error?: string;
      }>(response, 'Impossible d’enregistrer votre demande de devis.');
      if (!response.ok || !payload.quote) {
        throw new Error(payload.error || 'Impossible d’enregistrer votre demande de devis.');
      }
      const quote = payload.quote;
      setCreatedQuote({
        quote,
        mailtoHref: payload.mailtoHref || '',
        message: payload.message || '',
      });
      onQuoteSubmitted(quote);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erreur lors de l’envoi de la demande.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#30283E]/55 px-4 py-6 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="accompaniment-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative my-auto w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-[20px] border border-[#D9DCEB] bg-white p-6 sm:p-8 shadow-(--shadow-soft)">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer Mon accompagnement"
          className="absolute right-4 top-4 rounded-[12px] p-2 text-[#5E5570] hover:bg-[#E8E2F5]/60 hover:text-[#30283E] transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* En-tête */}
        <div className="border-b border-[#D9DCEB] pb-4 pr-10">
          <p className="text-xs font-semibold text-[#5B48B6]">
            Parcours commercial GrowthPilot AI
          </p>
          <h2
            id="accompaniment-modal-title"
            className="mt-1 font-editorial text-2xl sm:text-3xl font-semibold text-[#30283E]"
          >
            {activeFlow === 'order' ? 'Mon accompagnement' : 'Demande de devis personnalisé'}
          </h2>

          <div className="mt-4 inline-flex rounded-[12px] border border-[#D9DCEB] bg-[#F7F5FA] p-1">
            <button
              type="button"
              onClick={() => {
                setActiveFlow('order');
                setError(null);
              }}
              className={`inline-flex items-center gap-2 rounded-[10px] px-3.5 py-2 text-xs font-semibold transition-colors ${
                activeFlow === 'order'
                  ? 'bg-[#8270D8] text-white'
                  : 'text-[#5E5570] hover:text-[#30283E]'
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Parcours A — Préparation de commande</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveFlow('quote');
                setError(null);
              }}
              className={`inline-flex items-center gap-2 rounded-[10px] px-3.5 py-2 text-xs font-semibold transition-colors ${
                activeFlow === 'quote'
                  ? 'bg-[#8270D8] text-white'
                  : 'text-[#5E5570] hover:text-[#30283E]'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Parcours B — Devis sur mesure</span>
            </button>
          </div>
        </div>

        {/* CONFIRMATION PARCOURS A */}
        {createdOrder ? (
          <div className="mt-6 space-y-5">
            <div className="rounded-[16px] border border-[#B7A9E8] bg-[#E8E2F5]/45 p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#30283E]">
                <CheckCircle2 className="h-5 w-5 text-[#5B48B6]" />
                <span>
                  Préparation enregistrée — Référence{' '}
                  <span className="font-mono text-[#5B48B6]">{createdOrder.referenceId}</span>
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[#5E5570]">
                Votre dossier est enregistré dans « Mon espace » sous le statut{' '}
                <strong className="text-[#30283E]">En attente de règlement</strong>. Aucun paiement
                n’a été prélevé car le module de paiement en ligne (Phase 2) n’est pas encore
                activé.
              </p>
            </div>

            <div className="rounded-[16px] border border-[#D9DCEB] bg-[#F7F5FA] p-5 text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-[#5E5570]">Entreprise facturée</span>
                <span className="font-semibold text-[#30283E]">
                  {createdOrder.billingProfile.companyName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5E5570]">Total HT</span>
                <span className="font-mono font-semibold tabular-nums">
                  {formatCurrencyEur(createdOrder.totalHt)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5E5570]">
                  TVA ({formatVatPercentage(createdOrder.vatRate)})
                </span>
                <span className="font-mono font-semibold tabular-nums">
                  {formatCurrencyEur(createdOrder.vatAmount)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#D9DCEB] pt-2 font-bold">
                <span>Total TTC</span>
                <span className="font-mono text-[#5B48B6] tabular-nums">
                  {formatCurrencyEur(createdOrder.totalTtc)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-[12px] border border-[#D9DCEB] bg-white px-4 py-2.5 text-sm font-medium text-[#30283E] hover:bg-[#F7F5FA]"
              >
                Fermer
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenWorkspaceCommercial();
                }}
                className="rounded-[12px] bg-[#8270D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6E5BC7]"
              >
                Suivre dans Mon espace
              </button>
            </div>
          </div>
        ) : createdQuote ? (
          /* CONFIRMATION PARCOURS B */
          <div className="mt-6 space-y-5">
            <div className="rounded-[16px] border border-[#B7A9E8] bg-[#E8E2F5]/45 p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#30283E]">
                <CheckCircle2 className="h-5 w-5 text-[#5B48B6]" />
                <span>
                  Demande de devis enregistrée — Référence{' '}
                  <span className="font-mono text-[#5B48B6]">
                    {createdQuote.quote.referenceId}
                  </span>
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[#5E5570]">{createdQuote.message}</p>
            </div>

            <div className="rounded-[16px] border border-[#D9DCEB] bg-[#F7F5FA] p-5 text-xs sm:text-sm space-y-2 text-[#5E5570]">
              <p>
                <strong className="text-[#30283E]">Domaines :</strong>{' '}
                {createdQuote.quote.domains.join(', ')}
              </p>
              <p>
                <strong className="text-[#30283E]">Besoin :</strong>{' '}
                {createdQuote.quote.needSummary}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <a
                href={createdQuote.mailtoHref}
                className="inline-flex items-center gap-2 rounded-[12px] border border-[#D9DCEB] bg-white px-4 py-2.5 text-xs font-semibold text-[#30283E] hover:bg-[#E8E2F5]/60"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#5B48B6]" />
                <span>Ouvrir un récapitulatif e-mail</span>
              </a>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-[12px] border border-[#D9DCEB] bg-white px-4 py-2.5 text-sm font-medium text-[#30283E]"
                >
                  Fermer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenWorkspaceCommercial();
                  }}
                  className="rounded-[12px] bg-[#8270D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6E5BC7]"
                >
                  Voir dans Mon espace
                </button>
              </div>
            </div>
          </div>
        ) : activeFlow === 'order' ? (
          /* FORMULAIRE PARCOURS A */
          <form onSubmit={handlePrepareOrder} className="mt-6 space-y-6">
            {/* Sélection courante */}
            <div className="rounded-[16px] border border-[#D9DCEB] bg-[#F7F5FA] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#30283E]">
                  {consultingOffer
                    ? `Formule mensuelle : ${consultingOffer.name}`
                    : `Prestations sélectionnées (${selectedServices.length})`}
                </h3>
                {consultingOffer && (
                  <button
                    type="button"
                    onClick={() => setConsultingOffer(null)}
                    className="text-xs font-semibold text-[#5B48B6] hover:underline"
                  >
                    Revenir aux prestations unitaires
                  </button>
                )}
              </div>

              {consultingOffer ? (
                <div className="rounded-[12px] border border-[#D9DCEB] bg-white p-4 space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <p className="font-bold text-[#30283E]">{consultingOffer.name}</p>
                      <p className="text-xs text-[#5E5570]">{consultingOffer.tagline}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-base font-bold text-[#5B48B6] tabular-nums">
                        {formatCurrencyEur(consultingOffer.priceHtMonthly)} HT / mois
                      </p>
                      <p className="font-mono text-xs text-[#5E5570] tabular-nums">
                        {formatCurrencyEur(totalTtc)} TTC / mois
                      </p>
                    </div>
                  </div>
                  <div className="border-t border-[#D9DCEB] pt-3 text-xs text-[#30283E] space-y-1">
                    <p className="font-semibold inline-flex items-center gap-1.5 text-[#5B48B6]">
                      <CalendarClock className="h-3.5 w-3.5" />
                      <span className="tabular-nums">
                        Engagement initial obligatoire : {consultingOffer.initialCommitmentMonths}{' '}
                        mois — soit {formatCurrencyEur(total3MonthsHt)} HT (
                        {formatCurrencyEur(total3MonthsTtc)} TTC) sur la période initiale
                      </span>
                    </p>
                    <p className="text-[#5E5570]">
                      <strong>Renouvellement :</strong> {consultingOffer.renewalTerms}
                    </p>
                    <p className="text-[#5E5570]">
                      <strong>Résiliation :</strong> {consultingOffer.cancellationTerms}
                    </p>
                  </div>
                </div>
              ) : selectedServices.length === 0 ? (
                <div className="rounded-[12px] border border-dashed border-[#D9DCEB] bg-white p-4 text-xs text-[#5E5570]">
                  Aucune prestation sélectionnée. Ajoutez une prestation depuis le catalogue
                  « Growth Services » ou basculez vers le configurateur.
                </div>
              ) : (
                <ul className="space-y-2">
                  {selectedServices.map((svc) => (
                    <li
                      key={svc.id}
                      className="flex items-center justify-between gap-3 rounded-[12px] border border-[#D9DCEB] bg-white px-4 py-2.5 text-xs sm:text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#30283E] truncate">{svc.name}</p>
                        <p className="text-[11px] text-[#5E5570]">{svc.domain}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono font-semibold text-[#30283E] tabular-nums">
                          {formatCurrencyEur(svc.priceHt)} HT
                        </span>
                        <button
                          type="button"
                          aria-label={`Retirer ${svc.name}`}
                          onClick={() => onToggleService(svc.id)}
                          className="rounded-lg p-1.5 text-[#5E5570] hover:bg-red-50 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {/* Totaux HT / TVA / TTC */}
              {(consultingOffer || selectedServices.length > 0) && (
                <div className="border-t border-[#D9DCEB] pt-3 space-y-1 text-xs sm:text-sm">
                  <div className="flex justify-between text-[#5E5570]">
                    <span>{consultingOffer ? 'Montant mensuel HT' : 'Total HT'}</span>
                    <span className="font-mono font-semibold text-[#30283E] tabular-nums">
                      {formatCurrencyEur(baseHt)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#5E5570]">
                    <span>TVA ({formatVatPercentage(settings.vatRate)})</span>
                    <span className="font-mono font-semibold text-[#30283E] tabular-nums">
                      {formatCurrencyEur(vatAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-[#30283E] pt-1">
                    <span>{consultingOffer ? 'Mensualité TTC' : 'Total TTC'}</span>
                    <span className="font-mono text-base text-[#5B48B6] tabular-nums">
                      {formatCurrencyEur(totalTtc)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Coordonnées de facturation */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-[#30283E]">
                Informations de facturation et de contact
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#30283E]">
                    Raison sociale / Entreprise *
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Ex. : Atelier Lumière SAS"
                    className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#30283E]">
                    SIRET ou N° TVA intracommunautaire{' '}
                    <span className="font-normal text-[#5E5570]">(facultatif)</span>
                  </label>
                  <input
                    type="text"
                    value={siretOrVat}
                    onChange={(e) => setSiretOrVat(e.target.value)}
                    placeholder="Ex. : 842 123 456 00019"
                    className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#30283E]">
                  Adresse complète de facturation *
                </label>
                <input
                  type="text"
                  required
                  value={billingAddress}
                  onChange={(e) => setBillingAddress(e.target.value)}
                  placeholder="Ex. : 14 rue de la Paix, 75002 Paris"
                  className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-[#30283E]">
                    Nom du contact *
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Camille Laurent"
                    className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#30283E]">
                    E-mail professionnel *
                  </label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="camille@entreprise.fr"
                    className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#30283E]">Fonction</label>
                  <input
                    type="text"
                    value={contactRole}
                    onChange={(e) => setContactRole(e.target.value)}
                    placeholder="Directrice générale"
                    className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#30283E]">
                  Précisions de démarrage{' '}
                  <span className="font-normal text-[#5E5570]">(facultatif)</span>
                </label>
                <textarea
                  rows={2}
                  value={projectNotes}
                  onChange={(e) => setProjectNotes(e.target.value)}
                  placeholder="Contraintes de planning, contexte spécifique ou disponibilités..."
                  className="gp-input mt-1.5 w-full px-3.5 py-2 text-sm"
                />
              </div>
            </div>

            {/* Transparence Phase 2 sur le paiement */}
            <div className="rounded-[16px] border border-[#D9DCEB] bg-[#E8E2F5]/45 p-4 flex items-start gap-3 text-xs leading-relaxed text-[#30283E]">
              <Info className="h-4 w-4 shrink-0 text-[#5B48B6] mt-0.5" />
              <div>
                <p className="font-semibold">
                  Préparation de commande — Paiement en ligne non encore connecté (Phase 2)
                </p>
                <p className="mt-1 text-[#5E5570]">
                  {settings.paymentProviderNote} Aucune donnée bancaire n’est demandée ici : votre
                  dossier est enregistré en attente de règlement pour finalisation dès activation du
                  prestataire de paiement ou émission de facture.
                </p>
              </div>
            </div>

            {/* Consentements explicites */}
            <div className="space-y-2.5">
              {isConsultingOrder && consultingOffer && (
                <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#30283E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={engagement3MonthsAccepted}
                    onChange={(e) => setEngagement3MonthsAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-[#D9DCEB] accent-[#8270D8]"
                  />
                  <span>
                    Je confirme avoir pris connaissance de l’engagement initial obligatoire de{' '}
                    <strong>{consultingOffer.initialCommitmentMonths} mois</strong> (soit{' '}
                    {formatCurrencyEur(total3MonthsHt)} HT / {formatCurrencyEur(total3MonthsTtc)}{' '}
                    TTC sur la période initiale) ainsi que des conditions de renouvellement et de
                    résiliation.
                  </span>
                </label>
              )}

              <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#30283E] cursor-pointer">
                <input
                  type="checkbox"
                  checked={cgvAccepted}
                  onChange={(e) => setCgvAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#D9DCEB] accent-[#8270D8]"
                />
                <span>
                  J’accepte les conditions commerciales applicables et je valide l’enregistrement de
                  cette préparation de commande (sans encaissement automatique à ce stade).
                </span>
              </label>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#D9DCEB] pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-[12px] border border-[#D9DCEB] bg-white px-4 py-2.5 text-sm font-medium text-[#30283E]"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={submitting || (!consultingOffer && selectedServices.length === 0)}
                className="rounded-[12px] bg-[#8270D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6E5BC7] disabled:opacity-50 transition-colors"
              >
                {submitting
                  ? 'Enregistrement…'
                  : 'Enregistrer la préparation de commande'}
              </button>
            </div>
          </form>
        ) : (
          /* FORMULAIRE PARCOURS B — DEMANDE DE DEVIS PERSONNALISÉ */
          <form onSubmit={handleSubmitQuote} className="mt-6 space-y-5">
            <div className="rounded-[16px] border border-[#D9DCEB] bg-[#F7F5FA] p-4 text-xs leading-relaxed text-[#5E5570]">
              Cette démarche permet de formaliser un besoin complexe ou multi-expertises.{' '}
              <strong className="text-[#30283E]">
                Elle constitue une demande de devis et ne vaut pas commande ferme.
              </strong>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#30283E]">
                Domaines d’expertise concernés *
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {EXPERTISE_DOMAINS.map((domain) => {
                  const active = quoteDomains.includes(domain);
                  return (
                    <button
                      key={domain}
                      type="button"
                      onClick={() => toggleQuoteDomain(domain)}
                      className={`inline-flex items-center gap-1.5 rounded-[12px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#8270D8] bg-[#8270D8] text-white'
                          : 'border-[#D9DCEB] bg-white text-[#30283E] hover:border-[#B7A9E8]'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" />}
                      <span>{domain}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#30283E]">
                Présentation synthétique du besoin *
              </label>
              <input
                type="text"
                required
                value={needSummary}
                onChange={(e) => setNeedSummary(e.target.value)}
                placeholder="Ex. : Refonte de notre tunnel d'acquisition B2B et automatisation HubSpot"
                className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#30283E]">
                Description détaillée du projet *
              </label>
              <textarea
                rows={3}
                required
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                placeholder="Contexte actuel, équipes impliquées, outils déjà en place et contraintes éventuelles..."
                className="gp-input mt-1.5 w-full px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#30283E]">
                Objectifs visés *
              </label>
              <input
                type="text"
                required
                value={targetObjectives}
                onChange={(e) => setTargetObjectives(e.target.value)}
                placeholder="Ex. : Doubler les demandes de démo qualifiées d'ici 6 mois"
                className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#30283E]">
                  Budget indicatif{' '}
                  <span className="font-normal text-[#5E5570]">(facultatif)</span>
                </label>
                <input
                  type="text"
                  value={indicativeBudget}
                  onChange={(e) => setIndicativeBudget(e.target.value)}
                  placeholder="Ex. : 3 000 € – 6 000 € HT"
                  className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#30283E]">
                  Délai souhaité{' '}
                  <span className="font-normal text-[#5E5570]">(facultatif)</span>
                </label>
                <input
                  type="text"
                  value={desiredTimeline}
                  onChange={(e) => setDesiredTimeline(e.target.value)}
                  placeholder="Ex. : Démarrage sous 3 semaines"
                  className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#30283E]">
                  Entreprise *
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Raison sociale"
                  className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#30283E]">
                  Nom complet du contact *
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Prénom Nom"
                  className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#30283E]">
                  E-mail professionnel *
                </label>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="nom@entreprise.fr"
                  className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#30283E]">
                  Fonction / Téléphone{' '}
                  <span className="font-normal text-[#5E5570]">(facultatif)</span>
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Directrice marketing · 06..."
                  className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#D9DCEB] pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-[12px] border border-[#D9DCEB] bg-white px-4 py-2.5 text-sm font-medium text-[#30283E]"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-[12px] bg-[#8270D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6E5BC7] disabled:opacity-50 transition-colors"
              >
                {submitting ? 'Envoi en cours…' : 'Envoyer ma demande de devis'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
