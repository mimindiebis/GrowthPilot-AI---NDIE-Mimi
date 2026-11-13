import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Layers,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  CommercialSettings,
  ExpertiseDomain,
  PublicCommercialService,
} from '../types/commercial';
import { EXPERTISE_DOMAINS } from '../types/commercial';
import {
  calculateTtc,
  calculateVatAmount,
  formatCurrencyEur,
  formatVatPercentage,
} from '../utils/pricing';

interface AccompanimentConfiguratorProps {
  services: PublicCommercialService[];
  settings: CommercialSettings;
  selectedServiceIds: string[];
  onToggleService: (serviceId: string) => void;
  onInspectService: (service: PublicCommercialService) => void;
  onOpenParcoursA: () => void;
  onOpenCustomQuoteWithDomains: (domains: ExpertiseDomain[]) => void;
}

export function AccompanimentConfigurator({
  services,
  settings,
  selectedServiceIds,
  onToggleService,
  onInspectService,
  onOpenParcoursA,
  onOpenCustomQuoteWithDomains,
}: AccompanimentConfiguratorProps) {
  const [mode, setMode] = useState<'standard' | 'custom'>('standard');
  const [activeDomainFilter, setActiveDomainFilter] = useState<ExpertiseDomain | 'Tous'>('Tous');
  const [customDomains, setCustomDomains] = useState<ExpertiseDomain[]>([
    'Stratégie marketing',
    'Acquisition et prospection',
  ]);

  const selectedServices = services.filter((svc) => selectedServiceIds.includes(svc.id));
  const totalHt = selectedServices.reduce((sum, svc) => sum + svc.priceHt, 0);
  const vatAmount = calculateVatAmount(totalHt, settings.vatRate);
  const totalTtc = calculateTtc(totalHt, settings.vatRate);

  const visibleServices =
    activeDomainFilter === 'Tous'
      ? services
      : services.filter((s) => s.domain === activeDomainFilter);

  const toggleCustomDomain = (domain: ExpertiseDomain) => {
    setCustomDomains((prev) =>
      prev.includes(domain) ? prev.filter((d) => d !== domain) : [...prev, domain],
    );
  };

  return (
    <section
      id="configurateur"
      className="bg-white py-16 lg:py-22 border-b border-[#D9DCEB]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#5B48B6]">
              Configurateur interactif
            </p>
            <h2 className="mt-2 font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-[#30283E] text-balance">
              Construisez votre accompagnement
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5E5570]">
              Composez librement votre sélection à partir de nos prestations standardisées ou
              sélectionnez plusieurs domaines pour solliciter une proposition commerciale sur
              mesure.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Mode du configurateur d'accompagnement"
            className="inline-flex rounded-[12px] border border-[#D9DCEB] bg-[#F7F5FA] p-1 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'standard'}
              onClick={() => setMode('standard')}
              className={`inline-flex items-center gap-2 rounded-[10px] px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                mode === 'standard'
                  ? 'bg-[#8270D8] text-white shadow-xs'
                  : 'text-[#5E5570] hover:text-[#30283E]'
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Prestations standardisées</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'custom'}
              onClick={() => setMode('custom')}
              className={`inline-flex items-center gap-2 rounded-[10px] px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                mode === 'custom'
                  ? 'bg-[#8270D8] text-white shadow-xs'
                  : 'text-[#5E5570] hover:text-[#30283E]'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Accompagnement sur mesure</span>
            </button>
          </div>
        </div>

        {mode === 'standard' ? (
          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-5">
              {/* Sélection par domaine */}
              <div className="flex flex-wrap gap-2">
                {(['Tous', ...EXPERTISE_DOMAINS] as const).map((dom) => {
                  const active = activeDomainFilter === dom;
                  return (
                    <button
                      key={dom}
                      type="button"
                      onClick={() => setActiveDomainFilter(dom)}
                      className={`rounded-[12px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#8270D8] bg-[#E8E2F5] font-semibold text-[#5B48B6]'
                          : 'border-[#D9DCEB] bg-white text-[#5E5570] hover:border-[#B7A9E8]'
                      }`}
                    >
                      {dom}
                    </button>
                  );
                })}
              </div>

              {/* Liste sélectionnable */}
              <div className="divide-y divide-[#D9DCEB] rounded-[20px] border border-[#D9DCEB] bg-[#F7F5FA]/55 overflow-hidden">
                {visibleServices.map((svc) => {
                  const selected = selectedServiceIds.includes(svc.id);
                  return (
                    <div
                      key={svc.id}
                      className={`p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between transition-colors ${
                        selected ? 'bg-[#E8E2F5]/45' : 'bg-white'
                      }`}
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="text-[11px] font-semibold text-[#5B48B6]">{svc.domain}</p>
                        <h3 className="text-base font-bold text-[#30283E]">{svc.name}</h3>
                        <p className="text-xs leading-relaxed text-[#5E5570] line-clamp-2">
                          {svc.problemAddressed}
                        </p>
                        <button
                          type="button"
                          onClick={() => onInspectService(svc)}
                          className="text-xs font-semibold text-[#5B48B6] hover:underline underline-offset-4"
                        >
                          Consulter la fiche détaillée →
                        </button>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                        <div className="text-left sm:text-right">
                          <p className="font-mono text-lg font-bold text-[#30283E] tabular-nums">
                            {formatCurrencyEur(svc.priceHt)} HT
                          </p>
                          <p className="font-mono text-[11px] text-[#5E5570] tabular-nums">
                            {formatCurrencyEur(calculateTtc(svc.priceHt, settings.vatRate))} TTC
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleService(svc.id)}
                          className={`inline-flex items-center gap-1.5 rounded-[12px] px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                            selected
                              ? 'bg-[#30283E] text-white hover:bg-[#463B59]'
                              : 'bg-[#8270D8] text-white hover:bg-[#6E5BC7]'
                          }`}
                        >
                          {selected ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Ajoutée</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" />
                              <span>Sélectionner</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Récapitulatif dynamique HT / TVA / TTC */}
            <aside className="lg:col-span-4">
              <div className="sticky top-22 rounded-[20px] border border-[#D9DCEB] bg-[#F7F5FA] p-6 shadow-(--shadow-soft) space-y-5">
                <div>
                  <p className="text-xs font-semibold text-[#5B48B6]">
                    Récapitulatif en temps réel
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-[#30283E]">
                    Mon accompagnement
                  </h3>
                </div>

                {selectedServices.length === 0 ? (
                  <p className="rounded-[12px] border border-dashed border-[#D9DCEB] bg-white p-4 text-xs leading-relaxed text-[#5E5570]">
                    Aucune prestation sélectionnée pour le moment. Cochez une ou plusieurs
                    prestations ci-contre pour obtenir votre chiffrage HT / TVA / TTC immédiat.
                  </p>
                ) : (
                  <ul className="space-y-2.5 text-sm">
                    {selectedServices.map((svc) => (
                      <li
                        key={svc.id}
                        className="flex items-start justify-between gap-2 rounded-[12px] border border-[#D9DCEB] bg-white px-3.5 py-2.5"
                      >
                        <span className="font-medium text-[#30283E] text-xs">{svc.name}</span>
                        <span className="font-mono text-xs font-semibold text-[#5B48B6] tabular-nums shrink-0">
                          {formatCurrencyEur(svc.priceHt)} HT
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="space-y-2 border-t border-[#D9DCEB] pt-4 text-sm">
                  <div className="flex items-center justify-between text-[#5E5570]">
                    <span>Total HT</span>
                    <span className="font-mono font-semibold text-[#30283E] tabular-nums">
                      {formatCurrencyEur(totalHt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#5E5570]">
                    <span>TVA ({formatVatPercentage(settings.vatRate)})</span>
                    <span className="font-mono font-semibold text-[#30283E] tabular-nums">
                      {formatCurrencyEur(vatAmount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-[#D9DCEB] pt-2.5 text-base font-bold text-[#30283E]">
                    <span>Total TTC</span>
                    <span className="font-mono text-lg text-[#5B48B6] tabular-nums">
                      {formatCurrencyEur(totalTtc)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={selectedServices.length === 0}
                  onClick={onOpenParcoursA}
                  className="flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#8270D8] px-5 py-3 text-sm font-semibold text-white hover:bg-[#6E5BC7] disabled:opacity-50 transition-colors"
                >
                  <span>Préparer ma commande</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </aside>
          </div>
        ) : (
          <div className="mt-10 rounded-[20px] border border-[#D9DCEB] bg-[#F7F5FA]/75 p-6 sm:p-8 shadow-(--shadow-soft)">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#5B48B6]">
                  <Layers className="h-4 w-4" />
                  <span>Mode 2 — Mission complexe ou multi-expertises</span>
                </div>
                <h3 className="font-editorial text-2xl font-semibold text-[#30283E]">
                  Sélectionnez les expertises à combiner dans votre dispositif
                </h3>
                <p className="text-sm leading-relaxed text-[#5E5570]">
                  Les missions sur mesure impliquent un cadrage spécifique de votre organisation et
                  de vos priorités. Aucun tarif forfaitaire approximatif n’est calculé
                  automatiquement : vous recevez un devis personnalisé après étude par un
                  conseiller.
                </p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {EXPERTISE_DOMAINS.map((domain) => {
                    const active = customDomains.includes(domain);
                    return (
                      <button
                        key={domain}
                        type="button"
                        onClick={() => toggleCustomDomain(domain)}
                        className={`flex items-center justify-between rounded-[12px] border px-4 py-3 text-left text-sm transition-colors ${
                          active
                            ? 'border-[#8270D8] bg-[#8270D8] font-semibold text-white'
                            : 'border-[#D9DCEB] bg-white text-[#30283E] hover:border-[#B7A9E8]'
                        }`}
                      >
                        <span>{domain}</span>
                        {active && <Check className="h-4 w-4 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-5 rounded-[16px] border border-[#D9DCEB] bg-white p-6 space-y-4">
                <p className="text-xs font-semibold text-[#5B48B6]">
                  Devis personnalisé — Sans engagement immédiat
                </p>
                <p className="text-sm font-bold text-[#30283E]">
                  {customDomains.length} domaine{customDomains.length > 1 ? 's' : ''} sélectionné
                  {customDomains.length > 1 ? 's' : ''}
                </p>
                <p className="text-xs leading-relaxed text-[#5E5570]">
                  {customDomains.length > 0
                    ? customDomains.join(' · ')
                    : 'Sélectionnez au moins un domaine d’expertise pour préparer votre demande.'}
                </p>

                <button
                  type="button"
                  disabled={customDomains.length === 0}
                  onClick={() => onOpenCustomQuoteWithDomains(customDomains)}
                  className="flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#8270D8] px-5 py-3 text-sm font-semibold text-white hover:bg-[#6E5BC7] disabled:opacity-50 transition-colors"
                >
                  <span>Compléter ma demande de devis</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
