import { makeCandles } from './candles';

test('candles are valid, continuous, repeatable', () => {
  const c = makeCandles(40);
  expect(c).toHaveLength(40);
  c.forEach((k, i) => {
    expect(k.high).toBeGreaterThanOrEqual(Math.max(k.open, k.close));
    expect(k.low).toBeLessThanOrEqual(Math.min(k.open, k.close));
    if (i) expect(k.open).toBe(c[i - 1].close);
  });
  expect(makeCandles(40)).toEqual(c);
  expect(c.some(k => k.close > k.open)).toBe(true);
  expect(c.some(k => k.close < k.open)).toBe(true);
});
