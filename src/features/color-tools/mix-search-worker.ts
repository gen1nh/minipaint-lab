import { calculatePaint, type PaintCalculation } from './paint-calculation';

self.onmessage = ({ data }: MessageEvent<PaintCalculation>) => {
  self.postMessage(calculatePaint(data));
};
