export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateVatAmount(priceHt: number, vatRate: number): number {
  return roundCurrency(priceHt * vatRate);
}

export function calculateTtc(priceHt: number, vatRate: number): number {
  return roundCurrency(priceHt * (1 + vatRate));
}

export function formatCurrencyEur(amount: number): string {
  const hasDecimals = Math.abs(amount % 1) > 0.001;
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatVatPercentage(vatRate: number): string {
  const pct = roundCurrency(vatRate * 100);
  return `${pct % 1 === 0 ? pct.toFixed(0) : pct.toFixed(1)} %`;
}

export function calculateGrossMargin(
  revenueHt: number,
  internalCostHt = 0,
  partnerFeeHt = 0,
  variableFeeHt = 0,
): {
  directProductionCostHt: number;
  grossMarginHt: number;
  grossMarginPct: number | null;
} {
  const directProductionCostHt = roundCurrency(internalCostHt + partnerFeeHt + variableFeeHt);
  const grossMarginHt = roundCurrency(revenueHt - directProductionCostHt);
  const grossMarginPct =
    revenueHt > 0 ? roundCurrency((grossMarginHt / revenueHt) * 100) : null;
  return {
    directProductionCostHt,
    grossMarginHt,
    grossMarginPct,
  };
}
