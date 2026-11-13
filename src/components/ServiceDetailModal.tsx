import { useEffect } from 'react';
import {
  Check,
  Clock,
  FileText,
  Layers,
  ListChecks,
  Plus,
  ShoppingBag,
  Target,
  X,
} from 'lucide-react';
import type { CommercialSettings, PublicCommercialService } from '../types/commercial';
import {
  calculateTtc,
  calculateVatAmount,
  formatCurrencyEur,
  formatVatPercentage,
} from '../utils/pricing';

interface ServiceDetailModalProps {
  service: PublicCommercialService | null;
  settings: CommercialSettings;
  isSelected: boolean;
  onClose: () => void;
  onToggleSelect: (serviceId: string) => void;
  onProceedToOrder: (serviceId: string) => void;
}

export function ServiceDetailModal({
  service,
  settings,
  isSelected,
  onClose,
  onToggleSelect,
  onProceedToOrder,
}: ServiceDetailModalProps) {
  useEffect(() => {
    if (!service) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [service, onClose]);

  if (!service) return null;

  const vatAmount = calculateVatAmount(service.priceHt, settings.vatRate);
  const priceTtc = calculateTtc(service.priceHt, settings.vatRate);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#30283E]/55 px-4 py-6 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-fiche-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative my-auto w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[20px] border border-[#D9DCEB] bg-white p-6 sm:p-8 shadow-(--shadow-soft)">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer la fiche prestation"
          className="absolute right-4 top-4 rounded-[12px] p-2 text-[#5E5570] hover:bg-[#E8E2F5]/60 hover:text-[#30283E] transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* En-tête fiche */}
        <div className="border-b border-[#D9DCEB] pb-5 pr-10">
          <p className="text-xs font-semibold text-[#5B48B6]">
            {service.domain} <span aria-hidden="true">·</span> Fiche prestation Growth Services
          </p>
          <h2
            id="service-fiche-title"
            className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold text-[#30283E]"
          >
            {service.name}
          </h2>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5E5570]">
            {service.presentation}
          </p>
        </div>

        {/* Bandeau tarifaire HT / TVA / TTC */}
        <div className="mt-5 grid grid-cols-1 gap-3 rounded-[16px] border border-[#D9DCEB] bg-[#F7F5FA] p-4 sm:grid-cols-4 sm:items-center">
          <div>
            <p className="text-[11px] font-semibold text-[#5E5570]">Prix HT</p>
            <p className="mt-0.5 font-mono text-xl font-bold text-[#30283E] tabular-nums">
              {formatCurrencyEur(service.priceHt)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[#5E5570]">
              TVA ({formatVatPercentage(settings.vatRate)})
            </p>
            <p className="mt-0.5 font-mono text-base font-semibold text-[#5E5570] tabular-nums">
              {formatCurrencyEur(vatAmount)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[#5B48B6]">Total TTC</p>
            <p className="mt-0.5 font-mono text-xl font-bold text-[#5B48B6] tabular-nums">
              {formatCurrencyEur(priceTtc)}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[#5E5570]">Délai estimatif</p>
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#30283E]">
              <Clock className="h-3.5 w-3.5 text-[#8270D8] shrink-0" />
              <span>{service.estimatedDelay}</span>
            </p>
          </div>
        </div>

        {/* Problématique & Objectifs */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-[16px] border border-[#D9DCEB] bg-white p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#5B48B6]">
              <Target className="h-4 w-4" />
              <span>Problématique traitée</span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#30283E]/85">
              {service.problemAddressed}
            </p>
          </div>

          <div className="rounded-[16px] border border-[#D9DCEB] bg-white p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#5B48B6]">
              <ListChecks className="h-4 w-4" />
              <span>Objectifs de la prestation</span>
            </div>
            <ul className="mt-2.5 space-y-2 text-sm text-[#30283E]/85">
              {service.objectives.map((obj) => (
                <li key={obj} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#8270D8]" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Contenu de la mission & Livrables */}
        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-[16px] border border-[#D9DCEB] bg-white p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#30283E]">
              <Layers className="h-4 w-4 text-[#8270D8]" />
              <span>Contenu détaillé de la mission</span>
            </div>
            <ul className="mt-2.5 space-y-2 text-sm text-[#5E5570]">
              {service.missionContent.map((step, i) => (
                <li key={step} className="flex items-start gap-2">
                  <span className="font-mono text-xs font-semibold text-[#5B48B6] mt-0.5 tabular-nums">
                    0{i + 1}.
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[16px] border border-[#D9DCEB] bg-[#E8E2F5]/45 p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#5B48B6]">
              <FileText className="h-4 w-4" />
              <span>Livrables remis</span>
            </div>
            <ul className="mt-2.5 space-y-2 text-sm text-[#30283E]">
              {service.deliverables.map((deliv) => (
                <li key={deliv} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#5B48B6]" />
                  <span>{deliv}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Informations nécessaires au démarrage */}
        <div className="mt-5 rounded-[16px] border border-[#D9DCEB] bg-[#F7F5FA] p-5">
          <p className="text-xs font-semibold text-[#30283E]">
            Informations nécessaires au démarrage
          </p>
          <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs sm:text-sm text-[#5E5570]">
            {service.kickoffRequirements.map((req) => (
              <li key={req} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#8270D8] shrink-0" />
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3 border-t border-[#D9DCEB] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => onToggleSelect(service.id)}
            className={`inline-flex items-center justify-center gap-2 rounded-[12px] border px-4 py-2.5 text-sm font-semibold transition-colors ${
              isSelected
                ? 'border-[#8270D8] bg-[#E8E2F5] text-[#5B48B6]'
                : 'border-[#D9DCEB] bg-white text-[#30283E] hover:bg-[#F7F5FA]'
            }`}
          >
            {isSelected ? (
              <>
                <Check className="h-4 w-4" />
                <span>Ajoutée à « Mon accompagnement »</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                <span>Ajouter à ma sélection</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onProceedToOrder(service.id)}
            className="inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#8270D8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#6E5BC7] transition-colors"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Préparer la commande ({formatCurrencyEur(service.priceHt)} HT)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
