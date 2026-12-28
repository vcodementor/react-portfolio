import { restScroll } from './driver';

test('rest points map to scroll pixels', () => {
  expect(restScroll('gate', 5500)).toBe(0);
  expect(restScroll('reception', 5500)).toBe(2600);
  expect(restScroll('manager', 5500)).toBe(4800);
});
