import { useEffect, useState } from 'react';
import type {
  PaintCalculation,
  PaintCalculationResult,
} from './paint-calculation';

export function usePaintCalculation<T extends PaintCalculation>(
  request: T | null,
) {
  type Result = PaintCalculationResult<T>;
  const [completed, setCompleted] = useState<{ request: T; result?: Result }>();
  useEffect(() => {
    if (!request) return;
    let active = true;
    let worker: Worker | undefined;
    let fallbackTimer: number | undefined;

    function fallback() {
      worker?.terminate();
      if (!active || fallbackTimer !== undefined) return;
      fallbackTimer = window.setTimeout(() => {
        if (!active || !request) return;
        void import('./paint-calculation')
          .then(({ calculatePaint }) => {
            if (!active) return;
            const result = calculatePaint(request) as Result;
            setCompleted({ request, result });
          })
          .catch(() => {
            if (active) setCompleted({ request });
          });
      }, 0);
    }

    try {
      worker = new Worker(new URL('./mix-search-worker.ts', import.meta.url), {
        type: 'module',
      });
      worker.onmessage = ({ data }: MessageEvent<Result>) => {
        if (active) setCompleted({ request, result: data });
        worker?.terminate();
      };
      worker.onerror = fallback;
      worker.onmessageerror = fallback;
      worker.postMessage(request);
    } catch {
      fallback();
    }

    return () => {
      active = false;
      worker?.terminate();
      window.clearTimeout(fallbackTimer);
    };
  }, [request]);

  const current =
    request && completed?.request === request ? completed : undefined;
  return {
    results: current?.result,
    loading: Boolean(request && !current),
    failed: Boolean(current && !current.result),
  };
}
