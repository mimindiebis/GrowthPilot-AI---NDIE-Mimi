import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Check,
  Clock,
  FileCheck2,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import type {
  CommercialSettings,
  ExpertiseDomain,
  PublicCommercialService,
  PublicConsultingOffer,
} from '../types/commercial';
import { EXPERTISE_DOMAINS } from '../types/commercial';
import {
  calculateTtc,
  formatCurrencyEur,
  formatVatPercentage,
} from '../utils/pricing';

interface CommercialCatalogSectionProps {
  services: PublicCommercialService[];
  consultingOffers: PublicConsultingOffer[];
  settings: CommercialSettings;
  selectedServiceIds: string[];
  onInspectService: (service: PublicCommercialService) => void;
  onToggleService: (serviceId: string) => void;
  onOpenSelectionCheckout: () => void;
  onSelectConsultingOffer: (offer: PublicConsultingOffer) => void;
  onOpenCustomQuoteWithDomains: (domains: ExpertiseDomain[]) => void;
}

type PriceRangeFilter = 'all' | 'under-500' | '500-1000' | '1000-2500' | 'over-2500';
type DurationFilter = 'all' | '1h' | '5-8j' | '6-10j' | '3m';

const PRICE_RANGE_OPTIONS: Array<{ value: PriceRangeFilter; label: string }> = [
  { value: 'all', label: 'Toutes les fourchettes de prix' },
  { value: 'under-500', label: 'Moins de 500 € HT' },
  { value: '500-1000', label: '500 € à 1 000 € HT' },
  { value: '1000-2500', label: '1 000 € à 2 500 € HT' },
  { value: 'over-2500', label: 'Plus de 2 500 € HT' },
];

const DURATION_OPTIONS: Array<{ value: DurationFilter; label: string }> = [
  { value: 'all', label: 'Toutes les durées' },
  { value: '1h', label: 'Session express (1 heure)' },
  { value: '5-8j', label: 'Format court (5 à 8 jours ouvrés)' },
  { value: '6-10j', label: 'Format complet (6 à 10 jours ouvrés)' },
  { value: '3m', label: 'Accompagnement continu (3 mois)' },
];

const CONSULTING_THEMES: Record<string, ExpertiseDomain[]> = {
  'growth-strategy': ['Stratégie marketing', 'Coaching et Consulting'],
  'growth-performance': [
    'Acquisition et prospection',
    'Content Marketing et GEO',
    'Automatisation et CRM',
  ],
  'growth-partner': [
    'Stratégie marketing',
    'Acquisition et prospection',
    'Content Marketing et GEO',
    'Automatisation et CRM',
    'Performance et Analytics',
  ],
};

function matchesPriceRange(priceHt: number, range: PriceRangeFilter): boolean {
  switch (range) {
    case 'under-500':
      return priceHt < 500;
    case '500-1000':
      return priceHt >= 500 && priceHt <= 1000;
    case '1000-2500':
      return priceHt > 1000 && priceHt <= 2500;
    case 'over-2500':
      return priceHt > 2500;
    default:
      return true;
  }
}

function resolveServiceDurationBucket(service: PublicCommercialService): DurationFilter {
  const delay = service.estimatedDelay.toLowerCase();
  if (service.id.includes('1h') || delay.includes('3 à 5')) {
    return '1h';
  }
  if (delay.includes('5 à 7') || delay.includes('5 à 8')) {
    return '5-8j';
  }
  return '6-10j';
}

function getConsultingThemes(offerId: string): ExpertiseDomain[] {
  return (
    CONSULTING_THEMES[offerId] ?? [
      'Stratégie marketing',
      'Coaching et Consulting',
    ]
  );
}

type UnifiedCatalogEntry =
  | {
      kind: 'service';
      id: string;
      priceHt: number;
      themes: ExpertiseDomain[];
      durationLabel: string;
      service: PublicCommercialService;
    }
  | {
      kind: 'consulting';
      id: string;
      priceHt: number;
      themes: ExpertiseDomain[];
      durationLabel: string;
      offer: PublicConsultingOffer;
    };

export function CommercialCatalogSection({
  services,
  consultingOffers,
  settings,
  selectedServiceIds,
  onInspectService,
  onToggleService,
  onOpenSelectionCheckout,
  onSelectConsultingOffer,
  onOpenCustomQuoteWithDomains,
}: CommercialCatalogSectionProps) {
  const [selectedTheme, setSelectedTheme] = useState<string>('all');
  const [selectedPriceRange, setSelectedPriceRange] = useState<PriceRangeFilter>('all');
  const [selectedDuration, setSelectedDuration] = useState<DurationFilter>('all');

  const availableThemes = useMemo(() => {
    const dynamicServiceThemes = services.map((s) => s.domain);
    return Array.from(new Set([...EXPERTISE_DOMAINS, ...dynamicServiceThemes]));
  }, [services]);

  const filteredEntries = useMemo<UnifiedCatalogEntry[]>(() => {
    const serviceEntries: UnifiedCatalogEntry[] = services
      .filter((service) => {
        if (selectedTheme !== 'all' && service.domain !== selectedTheme) return false;
        if (!matchesPriceRange(service.priceHt, selectedPriceRange)) return false;
        if (
          selectedDuration !== 'all' &&
          resolveServiceDurationBucket(service) !== selectedDuration
        ) {
          return false;
        }
        return true;
      })
      .map((service) => ({
        kind: 'service',
        id: service.id,
        priceHt: service.priceHt,
        themes: [service.domain],
        durationLabel:
          resolveServiceDurationBucket(service) === '1h'
            ? 'Session de 1 heure'
            : service.estimatedDelay,
        service,
      }));

    const consultingEntries: UnifiedCatalogEntry[] = consultingOffers
      .filter((offer) => {
        const themes = getConsultingThemes(offer.id);
        if (
          selectedTheme !== 'all' &&
          !themes.includes(selectedTheme as ExpertiseDomain)
        ) {
          return false;
        }
        if (!matchesPriceRange(offer.priceHtMonthly, selectedPriceRange)) return false;
        if (selectedDuration !== 'all' && selectedDuration !== '3m') return false;
        return true;
      })
      .map((offer) => ({
        kind: 'consulting',
        id: offer.id,
        priceHt: offer.priceHtMonthly,
        themes: getConsultingThemes(offer.id),
        durationLabel: `Engagement ${offer.initialCommitmentMonths} mois`,
        offer,
      }));

    return [...serviceEntries, ...consultingEntries];
  }, [services, consultingOffers, selectedTheme, selectedPriceRange, selectedDuration]);

  const hasActiveFilters =
    selectedTheme !== 'all' ||
    selectedPriceRange !== 'all' ||
    selectedDuration !== 'all';

  const resetFilters = () => {
    setSelectedTheme('all');
    setSelectedPriceRange('all');
    setSelectedDuration('all');
  };

  return (
    <section id="services" className="bg-white py-14 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#5B48B6]">
              Services &amp; Consulting B2B
            </p>
            <h1 className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#30283E] text-balance">
              Formations, audits et accompagnements adaptés à vos objectifs
            </h1>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5E5570]">
              Filtrez l’ensemble de nos prestations ponctuelles et accompagnements mensuels selon
              votre budget, la durée souhaitée et votre thématique prioritaire.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            {selectedServiceIds.length > 0 && (
              <button
                type="button"
                onClick={onOpenSelectionCheckout}
                className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#30283E] px-4 py-3 text-sm font-semibold text-white hover:bg-[#463B59] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Mon accompagnement ({selectedServiceIds.length})</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                onOpenCustomQuoteWithDomains(
                  selectedTheme !== 'all'
                    ? [selectedTheme as ExpertiseDomain]
                    : ['Stratégie marketing'],
                )
              }
              className="inline-flex items-center justify-center gap-2 rounded-[12px] border border-[#D9DCEB] bg-[#F7F5FA] px-4 py-3 text-sm font-semibold text-[#30283E] hover:bg-[#E8E2F5] transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-4 w-4 text-[#5B48B6]" />
              <span>Demander un devis sur mesure</span>
            </button>
          </div>
        </div>

        {/* Barre de filtres : Fourchette de prix, Durée de la formation, Thème */}
        <div
          aria-label="Filtres du catalogue Services et Consulting"
          className="mt-8 rounded-[20px] border border-[#D9DCEB] bg-[#F7F5FA] p-5 sm:p-6 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D9DCEB]">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#30283E]">
              <SlidersHorizontal className="h-4 w-4 text-[#5B48B6]" />
              <span>Filtrer les offres</span>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <span className="font-mono font-semibold text-[#5B48B6] tabular-nums">
                {filteredEntries.length} offre{filteredEntries.length > 1 ? 's' : ''} trouvée
                {filteredEntries.length > 1 ? 's' : ''}
              </span>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#30283E] hover:text-[#5B48B6] transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Réinitialiser</span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label
                htmlFor="filter-price"
                className="block text-xs font-semibold text-[#30283E]"
              >
                Fourchette de prix
              </label>
              <select
                id="filter-price"
                value={selectedPriceRange}
                onChange={(e) => setSelectedPriceRange(e.target.value as PriceRangeFilter)}
                className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
              >
                {PRICE_RANGE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-duration"
                className="block text-xs font-semibold text-[#30283E]"
              >
                Durée de la formation / mission
              </label>
              <select
                id="filter-duration"
                value={selectedDuration}
                onChange={(e) => setSelectedDuration(e.target.value as DurationFilter)}
                className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
              >
                {DURATION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-theme"
                className="block text-xs font-semibold text-[#30283E]"
              >
                Thème
              </label>
              <select
                id="filter-theme"
                value={selectedTheme}
                onChange={(e) => setSelectedTheme(e.target.value)}
                className="gp-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
              >
                <option value="all">Tous les thèmes</option>
                {availableThemes.map((theme) => (
                  <option key={theme} value={theme}>
                    {theme}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Grille unifiée des résultats filtrés */}
        {filteredEntries.length === 0 ? (
          <div className="mt-8 rounded-[20px] border border-[#D9DCEB] bg-[#F7F5FA] p-10 text-center">
            <p className="text-base font-bold text-[#30283E]">
              Aucune offre ne correspond exactement à cette combinaison de filtres.
            </p>
            <p className="mt-2 text-sm text-[#5E5570]">
              Élargissez l’un des critères ou demandez un accompagnement sur mesure adapté à votre
              budget et votre calendrier.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-2 rounded-[12px] bg-[#8270D8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6E5BC7] transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Afficher toutes les offres</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenCustomQuoteWithDomains(
                    selectedTheme !== 'all'
                      ? [selectedTheme as ExpertiseDomain]
                      : ['Stratégie marketing'],
                  )
                }
                className="inline-flex items-center gap-2 rounded-[12px] border border-[#D9DCEB] bg-white px-4 py-2.5 text-sm font-semibold text-[#30283E] hover:bg-[#E8E2F5]/60 transition-colors"
              >
                <span>Demander un devis sur mesure</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredEntries.map((entry) => {
              if (entry.kind === 'service') {
                const { service, durationLabel } = entry;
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
                          <span>{durationLabel}</span>
                        </span>
                      </div>

                      <h2 className="mt-2.5 text-lg font-bold text-[#30283E]">
                        {service.name}
                      </h2>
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
              }

              const { offer, themes, durationLabel } = entry;
              const monthlyTtc = calculateTtc(offer.priceHtMonthly, settings.vatRate);
              const total3MonthsHt = offer.priceHtMonthly * offer.initialCommitmentMonths;
              const total3MonthsTtc = calculateTtc(total3MonthsHt, settings.vatRate);
              const isHighlighted = offer.id === 'growth-performance';

              return (
                <article
                  key={offer.id}
                  className={`flex flex-col justify-between rounded-[20px] border p-6 shadow-(--shadow-soft) ${
                    isHighlighted
                      ? 'border-[#8270D8] bg-[#30283E] text-white'
                      : 'border-[#D9DCEB] bg-white text-[#30283E]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`text-xs font-semibold ${
                          isHighlighted ? 'text-[#B7A9E8]' : 'text-[#5B48B6]'
                        }`}
                      >
                        Consulting · {themes[0]}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs shrink-0 ${
                          isHighlighted ? 'text-[#E8E2F5]/85' : 'text-[#5E5570]'
                        }`}
                      >
                        <CalendarClock className="h-3.5 w-3.5 text-[#8270D8]" />
                        <span>{durationLabel}</span>
                      </span>
                    </div>

                    <h2 className="mt-2.5 font-editorial text-2xl font-semibold">
                      {offer.name}
                    </h2>
                    <p
                      className={`mt-1.5 text-sm leading-relaxed ${
                        isHighlighted ? 'text-[#E8E2F5]/85' : 'text-[#5E5570]'
                      }`}
                    >
                      {offer.tagline}
                    </p>

                    <ul className="mt-4 space-y-2 text-xs">
                      {offer.includedItems.slice(0, 3).map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Check
                            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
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
                    className={`mt-6 border-t pt-4 space-y-3 ${
                      isHighlighted ? 'border-white/15' : 'border-[#D9DCEB]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <div>
                        <span className="font-mono text-2xl font-bold tabular-nums">
                          {offer.isStartingFrom ? 'Dès ' : ''}
                          {formatCurrencyEur(offer.priceHtMonthly)}
                        </span>
                        <span
                          className={`ml-1 text-xs font-semibold ${
                            isHighlighted ? 'text-[#E8E2F5]/80' : 'text-[#5E5570]'
                          }`}
                        >
                          HT / mois
                        </span>
                      </div>
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          isHighlighted ? 'text-[#E8E2F5]/80' : 'text-[#5E5570]'
                        }`}
                      >
                        {formatCurrencyEur(monthlyTtc)} TTC / mois
                      </span>
                    </div>

                    <p
                      className={`text-[11px] tabular-nums ${
                        isHighlighted ? 'text-[#E8E2F5]/75' : 'text-[#5E5570]'
                      }`}
                    >
                      Engagement {offer.initialCommitmentMonths} mois ({formatCurrencyEur(total3MonthsHt)}{' '}
                      HT / {formatCurrencyEur(total3MonthsTtc)} TTC) · puis mensuel sans frais.
                    </p>

                    <button
                      type="button"
                      onClick={() => onSelectConsultingOffer(offer)}
                      className={`flex w-full items-center justify-center gap-2 rounded-[12px] px-4 py-2.5 text-xs font-semibold transition-colors ${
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
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
