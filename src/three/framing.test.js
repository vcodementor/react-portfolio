import { propX } from './framing';

test('bull stays inside the right edge', () => {
  expect(propX(1.6)).toBeCloseTo(4.81, 2);
  expect(propX(2.4)).toBeCloseTo(8.97, 2);
});
