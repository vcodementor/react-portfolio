import { stationAt, cameraAt } from './path';

test('camera stays in a room and travels only near the next one', () => {
  const tops = [0, 1000, 3000];
  expect(stationAt(tops, 0, 500)).toBe(0);
  expect(stationAt(tops, 750, 500)).toBe(0.5);
  expect(stationAt(tops, 1000, 500)).toBe(1);
  expect(stationAt(tops, 2000, 500)).toBe(1);
  expect(stationAt(tops, 2750, 500)).toBe(1.5);
  expect(stationAt(tops, 9999, 500)).toBe(2);
  expect(stationAt([], 50, 500)).toBe(0);
});

test('camera moves between rooms and clamps at the ends', () => {
  const stops = [{ position: [0, 4, 0], target: [0, 0, -5] }, { position: [2, 4, -10], target: [2, 0, -15] }];
  expect(cameraAt(0, stops)).toEqual(stops[0]);
  expect(cameraAt(0.5, stops)).toEqual({ position: [1, 4, -5], target: [1, 0, -10] });
  expect(cameraAt(7, stops)).toEqual(stops[1]);
  expect(cameraAt(-1, stops)).toEqual(stops[0]);
  expect(cameraAt(NaN, stops)).toEqual(stops[0]);
});
