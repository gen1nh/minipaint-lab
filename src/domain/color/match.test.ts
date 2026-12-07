import { expect, it } from 'vitest';
import {
  colorDistance,
  matchPaints,
  mixSelectedPaints,
  reverseMix,
} from './match';
const paints = [
  { brand: 'Test', name: 'Red', code: '1', range: 'Test', hex: '#ff0000' },
  { brand: 'Test', name: 'Yellow', code: '2', range: 'Test', hex: '#ffff00' },
];
it('ranks exact digital matches first', () => {
  expect(colorDistance('#ff0000', '#ff0000')).toBe(0);
  expect(matchPaints('#ff0000', paints)[0]?.paint.name).toBe('Red');
});
it('returns bounded two-paint recipes', () => {
  const result = reverseMix('#ff440f', paints);
  expect(result.length).toBe(5);
  expect(result[0]?.ingredients).toHaveLength(2);
});

it('uses every selected paint and ranks candidate ratios by distance', () => {
  for (const selected of [paints.slice(0, 2), paints.slice(0, 3)]) {
    const results = mixSelectedPaints('#bb5511', selected);
    expect(results.length).toBeGreaterThan(0);
    expect(results.length).toBeLessThanOrEqual(5);
    expect(new Set(results.map(({ hex }) => hex)).size).toBe(results.length);
    for (const entry of results) {
      expect(entry.ingredients.map(({ paint }) => paint)).toEqual(selected);
      expect(entry.ingredients.every(({ drops }) => drops >= 1)).toBe(true);
    }
    expect(results.map(({ distance }) => distance)).toEqual(
      results
        .map(({ distance }) => distance)
        .sort((left, right) => left - right),
    );
  }
});
