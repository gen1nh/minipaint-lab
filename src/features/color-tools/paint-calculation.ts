import type { CatalogPaint } from '../../domain/color/catalog';
import { correctMix } from '../../domain/color/correct';
import { mixSelectedPaints, reverseMix } from '../../domain/color/match';

export type MixSearchRequest = {
  type: 'mix';
  target: string;
  paints: CatalogPaint[];
  selected: boolean;
  advanced: boolean;
};

export type CorrectionRequest = {
  type: 'correction';
  current: string;
  target: string;
  drops: number;
  paints: CatalogPaint[];
};

export type PaintCalculation = MixSearchRequest | CorrectionRequest;
export type PaintCalculationResult<T extends PaintCalculation> =
  T extends CorrectionRequest
    ? ReturnType<typeof correctMix>
    : ReturnType<typeof reverseMix>;

export function calculatePaint(request: PaintCalculation) {
  if (request.type === 'correction') {
    return correctMix(
      request.current,
      request.target,
      request.drops,
      request.paints,
    );
  }
  return request.selected
    ? mixSelectedPaints(request.target, request.paints)
    : reverseMix(request.target, request.paints, request.advanced);
}
