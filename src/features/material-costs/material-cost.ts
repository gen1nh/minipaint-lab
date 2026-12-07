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
