export function materialCost(price: number, packageSize: number, used: number) {
  if (
    !Number.isFinite(price) ||
    price < 0 ||
    !Number.isFinite(packageSize) ||
    packageSize <= 0 ||
    !Number.isFinite(used) ||
    used < 0
  )
    return undefined;
  const cost = (used / packageSize) * price;
  return Number.isFinite(cost) ? cost : undefined;
}

export function roundCents(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Math.sign(value) * 1e-9) * 100) / 100;
}

export function calculateBatchQuote(
  materialsTotal: number,
  laborAndExtras: number,
  feePercent: number,
  marginPercent: number,
) {
  const productionCost = roundCents(materialsTotal + laborAndExtras);
  const divisor = 1 - (feePercent + marginPercent) / 100;
  const sale = divisor > 0 ? roundCents(productionCost / divisor) : 0;
  const feeAndMarginAmount =
    divisor > 0 && sale > 0 ? Math.max(0, roundCents(sale - productionCost)) : 0;
  return { productionCost, sale, feeAndMarginAmount };
}
