import { isHexColor } from './hex-color';
import { Color, mix } from 'spectral.js';
export type Pigment = { hex: string; drops: number; tintingStrength?: number };
// Spectral.js mix reads its source colors and memoizes their reflectance data.
const sourceColors = new Map<string, Color>();
const maxSourceColors = 256;
function sourceColor(hex: string, strength: number) {
  const key = hex.toLowerCase() + ':' + strength;
  const cached = sourceColors.get(key);
  if (cached) return cached;
  const color = new Color(hex);
  color.tintingStrength = strength;
  if (sourceColors.size >= maxSourceColors) {
    sourceColors.delete(sourceColors.keys().next().value!);
  }
  sourceColors.set(key, color);
  return color;
}

export function mixPigments(pigments: readonly Pigment[]): string {
  if (
    !pigments.length ||
    pigments.some(
      (p) =>
        !isHexColor(p.hex) ||
        !Number.isSafeInteger(p.drops) ||
        p.drops < 1 ||
        !Number.isFinite(p.tintingStrength ?? 1) ||
        (p.tintingStrength ?? 1) <= 0,
    )
  )
    throw new RangeError('Invalid pigment');
  const first = pigments[0]!;
  if (pigments.every((p) => p.hex.toLowerCase() === first.hex.toLowerCase()))
    return first.hex.toLowerCase();
  const colors = pigments.map((p): [Color, number] => [
    sourceColor(p.hex, p.tintingStrength ?? 1),
    p.drops,
  ]);
  return mix(...colors)
    .toString({ format: 'hex' })
    .toLowerCase();
}
