import { toCandles, applyTick, percentChange, fitCandles } from './coinbase';

const bar = (time, open, close) => ({ time, open, close, high: Math.max(open, close), low: Math.min(open, close) });

test('rows become oldest-first candles and bad rows are dropped', () => {
  const rows = [[120, 9, 12, 10, 11, 1], [60, 8, 11, 9, 10, 1], ['x']];
  expect(toCandles(rows)).toEqual([
    { time: 60, low: 8, high: 11, open: 9, close: 10 },
    { time: 120, low: 9, high: 12, open: 10, close: 11 },
  ]);
  expect(toCandles({ message: 'error' })).toEqual([]);
});

test('a tick updates the current minute or opens the next one', () => {
  const start = [bar(60, 9, 10)];
  expect(applyTick(start, 12, 90000)).toEqual([{ time: 60, open: 9, close: 12, high: 12, low: 9 }]);
  expect(applyTick(start, 8, 125000, 2)[1]).toEqual({ time: 120, open: 8, close: 8, high: 8, low: 8 });
  expect(applyTick([bar(0, 1, 1), bar(60, 1, 1)], 2, 125000, 2)).toHaveLength(2);
  expect(applyTick(start, 5, 30000)).toBe(start);
  expect(applyTick(start, NaN, 90000)).toBe(start);
  expect(applyTick([], 5, 90000)).toEqual([]);
});

test('percent change', () => {
  expect(percentChange(100, 98)).toBeCloseTo(-2);
  expect(percentChange(0, 98)).toBe(0);
});

test('candles are scaled to the scene height around zero, flat data stays finite', () => {
  const fitted = fitCandles([bar(0, 100, 200)], 4);
  expect(fitted[0]).toMatchObject({ low: -2, high: 2, open: -2, close: 2 });
  expect(fitCandles([bar(0, 5, 5)], 4)[0].high).toBe(0);
  expect(fitCandles([], 4)).toEqual([]);
});
