import { useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Check,
  Clock,
  FileCheck2,
  Plus,
  Sparkles,
} from 'lucide-react';
import type {
  CommercialSettings,
  PublicCommercialService,
  PublicConsultingOffer,
} from '../types/commercial';
import {
  calculateTtc,
  formatCurrencyEur,
  formatVatPercentage,
} from '../utils/pricing';

interface CommercialCatalogSectionProps {
  section?: 'all' | 'services' | 'consulting';
  services: PublicCommercialService[];
  consultingOffers: PublicConsultingOffer[];
  settings: CommercialSettings;
  selectedServiceIds: string[];
  onInspectService: (service: PublicCommercialService) => void;
  onToggleService: (serviceId: string) => void;
  onOpenSelectionCheckout: () => void;
  onSelectConsultingOffer: (offer: PublicConsultingOffer) => void;
}

export function CommercialCatalogSection({
  section = 'all',
  services,
  consultingOffers,
  settings,
  selectedServiceIds,
  onInspectService,
  onToggleService,
  onOpenSelectionCheckout,
  onSelectConsultingOffer,
}: CommercialCatalogSectionProps) {
  const [selectedDomain, setSelectedDomain] = useState<string>('Tous');

  const availableDomains = [
    'Tous',
    ...Array.from(new Set(services.map((svc) => svc.domain))),
  ];

  const visibleServices =
    selectedDomain === 'Tous'
      ? services
      : services.filter((svc) => svc.domain === selectedDomain);

  return (
    <>
      {/* UNIVERS 2 : GROWTH SERVICES (PRESTATIONS PONCTUELLES STANDARDISÉES) */}
      {(section === 'all' || section === 'services') && (
      <section id="services" className="bg-white py-16 lg:py-22 border-b border-[#D9DCEB]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#5B48B6]">
                Univers 02 <span aria-hidden="true">·</span> Growth Services
              </p>
              <h2 className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#30283E] text-balance">
                Audits spécialisés et sessions de conseil à tarif transparent
              </h2>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5E5570]">
                Chaque prestation répond à un besoin concret identifié lors du diagnostic.
                Consultez le périmètre complet, les livrables et les tarifs HT/TTC avant toute
                décision.
              </p>
            </div>

            {selectedServiceIds.length > 0 && (
              <button
                type="button"
                onClick={onOpenSelectionCheckout}
                className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#30283E] px-5 py-3 text-sm font-semibold text-white hover:bg-[#463B59] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
              >
                <span>
                  Voir « Mon accompagnement » ({selectedServiceIds.length})
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Filtres par domaine */}
          <div
            role="tablist"
            aria-label="Filtrer les prestations par domaine d'expertise"
            className="mt-8 flex flex-wrap items-center gap-2"
          >
            {availableDomains.map((domain) => {
              const active = selectedDomain === domain;
              return (
                <button
                  key={domain}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedDomain(domain)}
                  className={`rounded-[12px] border px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#8270D8] bg-[#8270D8] text-white'
                      : 'border-[#D9DCEB] bg-[#F7F5FA] text-[#30283E] hover:border-[#B7A9E8] hover:bg-[#E8E2F5]/50'
                  }`}
                >
                  {domain}
                </button>
              );
            })}
          </div>

          {/* Grille catalogue */}
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleServices.map((service) => {
              const selected = selectedServiceIds.includes(service.id);
              const priceTtc = calculateTtc(service.priceHt, settings.vatRate);
              return (
                <article
                  key={service.id}
                  className={`flex flex-col justify-between rounded-[20px] border p-6 transition-all shadow-(--shadow-soft) ${
                    selected
                      ? 'border-[#8270D8] bg-[#E8E2F5]/35'
                      : 'border-[#D9DCEB] bg-[#F7F5FA]/65 hover:border-[#B7A9E8] hover:bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-xs font-semibold text-[#5B48B6]">
                        {service.domain}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#5E5570] shrink-0">
                        <Clock className="h-3.5 w-3.5 text-[#8270D8]" />
                        <span>{service.estimatedDelay}</span>
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-lg font-bold text-[#30283E]">
                      {service.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5E5570]">
                      {service.presentation}
                    </p>

                    <div className="mt-4 border-t border-[#D9DCEB] pt-3">
                      <p className="text-[11px] font-semibold text-[#30283E]">
                        Livrables clés
                      </p>
                      <ul className="mt-1.5 space-y-1 text-xs text-[#5E5570]">
                        {service.deliverables.slice(0, 2).map((item) => (
                          <li key={item} className="flex items-start gap-1.5">
                            <FileCheck2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8270D8]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-[#D9DCEB] pt-4 space-y-3">
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <span className="font-mono text-2xl font-bold text-[#30283E] tabular-nums">
                          {formatCurrencyEur(service.priceHt)}
                        </span>
                        <span className="ml-1.5 text-xs font-semibold text-[#5E5570]">
                          HT
                        </span>
                      </div>
                      <span className="font-mono text-xs text-[#5E5570] tabular-nums">
                        {formatCurrencyEur(priceTtc)} TTC (TVA {formatVatPercentage(settings.vatRate)})
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => onInspectService(service)}
                        className="rounded-[12px] border border-[#D9DCEB] bg-white px-3 py-2.5 text-xs font-semibold text-[#30283E] hover:bg-[#E8E2F5]/60 transition-colors"
                      >
                        Voir la fiche
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleService(service.id)}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-[12px] px-3 py-2.5 text-xs font-semibold transition-colors ${
                          selected
                            ? 'bg-[#30283E] text-white hover:bg-[#463B59]'
                            : 'bg-[#8270D8] text-white hover:bg-[#6E5BC7]'
                        }`}
                      >
                        {selected ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Sélectionnée</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3.5 w-3.5" />
                            <span>Ajouter</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* UNIVERS 3 : GROWTH CONSULTING (ABONNEMENTS RÉCURRENTS — ENGAGEMENT 3 MOIS) */}
      {(section === 'all' || section === 'consulting') && (
      <section
        id="consulting"
        className="bg-[#F7F5FA] py-16 lg:py-22 border-b border-[#D9DCEB]"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold text-[#5B48B6]">
              Univers 03 <span aria-hidden="true">·</span> Growth Consulting
            </p>
            <h2 className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#30283E] text-balance">
              Accompagnement mensuel continu, engagement initial de 3 mois
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5E5570]">
              Passez de l’analyse à l’exécution pilotée dans la durée. Toutes nos formules
              d’abonnement reposent sur un engagement ferme initial de 3 mois afin d’installer des
              résultats mesurables sur votre acquisition B2B.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {consultingOffers.map((offer) => {
              const monthlyTtc = calculateTtc(offer.priceHtMonthly, settings.vatRate);
              const total3MonthsHt = offer.priceHtMonthly * offer.initialCommitmentMonths;
              const total3MonthsTtc = calculateTtc(total3MonthsHt, settings.vatRate);
              const isHighlighted = offer.id === 'growth-performance';

              return (
                <article
                  key={offer.id}
                  className={`flex flex-col justify-between rounded-[20px] border p-7 shadow-(--shadow-soft) ${
                    isHighlighted
                      ? 'border-[#8270D8] bg-[#30283E] text-white'
                      : 'border-[#D9DCEB] bg-white text-[#30283E]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-semibold ${
                          isHighlighted ? 'text-[#B7A9E8]' : 'text-[#5B48B6]'
                        }`}
                      >
                        Engagement {offer.initialCommitmentMonths} mois
                      </span>
                      {offer.requiresCustomProposal && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5B48B6]">
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>Sur devis</span>
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2 font-editorial text-2xl font-semibold">
                      {offer.name}
                    </h3>
                    <p
                      className={`mt-1.5 text-sm leading-relaxed ${
                        isHighlighted ? 'text-[#E8E2F5]/85' : 'text-[#5E5570]'
                      }`}
                    >
                      {offer.tagline}
                    </p>

                    <div
                      className={`mt-5 rounded-[16px] border p-4 ${
                        isHighlighted
                          ? 'border-white/15 bg-white/8'
                          : 'border-[#D9DCEB] bg-[#F7F5FA]'
                      }`}
                    >
                      <p
                        className={`text-[11px] font-semibold ${
                          isHighlighted ? 'text-[#B7A9E8]' : 'text-[#5E5570]'
                        }`}
                      >
                        {offer.isStartingFrom ? 'À partir de' : 'Tarif mensuel'}
                      </p>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="font-mono text-2xl sm:text-3xl font-bold tabular-nums">
                          {formatCurrencyEur(offer.priceHtMonthly)}
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            isHighlighted ? 'text-[#E8E2F5]/80' : 'text-[#5E5570]'
                          }`}
                        >
                          HT / mois
                        </span>
                      </div>
                      <p
                        className={`mt-1 font-mono text-xs tabular-nums ${
                          isHighlighted ? 'text-[#E8E2F5]/80' : 'text-[#5E5570]'
                        }`}
                      >
                        Soit {formatCurrencyEur(monthlyTtc)} TTC / mois (TVA{' '}
                        {formatVatPercentage(settings.vatRate)})
                      </p>
                      <div
                        className={`mt-3 border-t pt-2.5 text-xs ${
                          isHighlighted
                            ? 'border-white/15 text-[#E8E2F5]'
                            : 'border-[#D9DCEB] text-[#30283E]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-semibold">
                          <CalendarClock className="h-3.5 w-3.5 shrink-0" />
                          <span className="tabular-nums">
                            Total engagement initial ({offer.initialCommitmentMonths} mois) :{' '}
                            {offer.isStartingFrom ? 'à partir de ' : ''}
                            {formatCurrencyEur(total3MonthsHt)} HT (
                            {formatCurrencyEur(total3MonthsTtc)} TTC)
                          </span>
                        </div>
                      </div>
                    </div>

                    <ul className="mt-5 space-y-2.5 text-sm">
                      {offer.includedItems.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              isHighlighted ? 'text-[#B7A9E8]' : 'text-[#8270D8]'
                            }`}
                          />
                          <span
                            className={
                              isHighlighted ? 'text-[#E8E2F5]/90' : 'text-[#30283E]/85'
                            }
                          >
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    className={`mt-6 border-t pt-5 space-y-4 ${
                      isHighlighted ? 'border-white/15' : 'border-[#D9DCEB]'
                    }`}
                  >
                    <div
                      className={`text-[11px] leading-relaxed space-y-1 ${
                        isHighlighted ? 'text-[#E8E2F5]/75' : 'text-[#5E5570]'
                      }`}
                    >
                      <p>
                        <strong className={isHighlighted ? 'text-white' : 'text-[#30283E]'}>
                          Renouvellement :
                        </strong>{' '}
                        {offer.renewalTerms}
                      </p>
                      <p>
                        <strong className={isHighlighted ? 'text-white' : 'text-[#30283E]'}>
                          Résiliation :
                        </strong>{' '}
                        {offer.cancellationTerms}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectConsultingOffer(offer)}
                      className={`flex w-full items-center justify-center gap-2 rounded-[12px] px-4 py-3 text-sm font-semibold transition-colors ${
                        isHighlighted
                          ? 'bg-[#8270D8] text-white hover:bg-[#6E5BC7]'
                          : 'border border-[#D9DCEB] bg-[#F7F5FA] text-[#30283E] hover:bg-[#E8E2F5]'
                      }`}
                    >
                      <span>
                        {offer.requiresCustomProposal
                          ? 'Demander une proposition sur mesure'
                          : `Préparer l’engagement ${offer.name}`}
                      </span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      )}
    </>
  );
}
