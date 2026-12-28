import { firstQuality, lowerQuality } from './quality';

test('quality only steps down, and stops at the lowest', () => {
  expect(firstQuality({ width: 1440, dpr: 3 })).toEqual({ dpr: 2, shadows: true });
  expect(firstQuality({ width: 1440, dpr: 1 })).toEqual({ dpr: 1, shadows: true });
  expect(firstQuality({ width: 390, dpr: 3 })).toEqual({ dpr: 1.5, shadows: true });
  expect(lowerQuality({ dpr: 2, shadows: true })).toEqual({ dpr: 1.5, shadows: true });
  expect(lowerQuality({ dpr: 1.5, shadows: true })).toEqual({ dpr: 1, shadows: false });
  expect(lowerQuality({ dpr: 1, shadows: false })).toEqual({ dpr: 1, shadows: false });
});
