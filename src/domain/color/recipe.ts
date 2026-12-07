import { isHexColor } from './hex-color';
export type Ingredient = { hex: string; drops: number };
export function calculateRecipe(ingredients: Ingredient[], thinner: number) {
  if (
    !Number.isSafeInteger(thinner) ||
    thinner < 0 ||
    !ingredients.length ||
    ingredients.some(
      (p) =>
        !isHexColor(p.hex) || !Number.isSafeInteger(p.drops) || p.drops < 1,
    )
  )
    throw new RangeError('Invalid recipe');
  const paint = ingredients.reduce((sum, p) => sum + p.drops, 0);
  const total = paint + thinner;
  return {
    paint,
    total,
    dilution: thinner / total,
    thinnerPerPaint: thinner / paint,
  };
}
