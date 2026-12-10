import { referenceColors } from './reference-colors';
import type { CatalogPaint } from './catalog';
import { colorDistance, matchPaints } from './match';
import { mixPigments } from './spectral-mix';

export function correctMix(
  current: string,
  target: string,
  drops: number,
  paints: readonly CatalogPaint[],
) {
  if (!Number.isSafeInteger(drops) || drops < 1 || drops > 10000) {
    throw new RangeError('Invalid drops');
  }
  const before = colorDistance(current, target);
  const candidates = matchPaints(target, paints, 24).map((x) => x.paint);
  for (const anchor of referenceColors) {
    const paint = matchPaints(anchor, paints, 1)[0]?.paint;
    if (paint && !candidates.includes(paint)) candidates.push(paint);
  }
  return candidates
    .flatMap((paint) =>
      Array.from({ length: Math.min(12, drops) }, (_, index) => {
        const added = index + 1;
        const hex = mixPigments([
          { hex: current, drops },
          { hex: paint.hex, drops: added },
        ]);
        return { paint, added, hex, distance: colorDistance(hex, target) };
      }),
    )
    .filter((entry) => entry.distance < before)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 5);
}
