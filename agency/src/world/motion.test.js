import { DURATION } from '../content/scenes';
import layout from './layout.json';
import { createTimeline, initialState } from './timeline';
import { cameraAt, gait, headingAt, pointAt, stepClient } from './motion';

const distance = (p, [x1, z1, x2, z2]) => {
  const [dx, dz] = [x2 - x1, z2 - z1];
  const k = Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.z - z1) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(p.x - x1 - k * dx, p.z - z1 - k * dz);
};

test('the path passes its stops', () => {
  expect(pointAt(0)).toEqual({ x: 0, z: 16 });
  expect(pointAt(-3)).toEqual({ x: 0, z: 19 });
  expect(pointAt(31.2).x).toBeCloseTo(9.6);
  expect(pointAt(99).x).toBeCloseTo(9.6);
  expect(Math.cos(headingAt(5) - Math.PI)).toBeCloseTo(1);
  expect(headingAt(25)).toBeCloseTo(Math.PI / 2);
});
test('nobody walks or films through a wall', () => {
  const state = initialState();
  const tl = createTimeline(state);
  for (let t = 0; t <= DURATION; t += 0.02) {
    tl.time(t);
    const [x, , z] = cameraAt(state).position;
    layout.walls.forEach((w) => {
      expect(distance(pointAt(state.walk), w)).toBeGreaterThan(0.4);
      expect(distance({ x, z }, w)).toBeGreaterThan(0.3);
    });
  }
});
test('walking back turns the client around, stopping faces forward again', () => {
  let c = { walk: 10, heading: headingAt(10), phase: 0, amount: 0 };
  for (let i = 1; i <= 60; i += 1) c = stepClient(c, 10 - i * 0.02, 1 / 60);
  expect(Math.cos(c.heading - headingAt(9))).toBeLessThan(-0.9);
  expect(c.amount).toBeGreaterThan(0.5);
  for (let i = 0; i < 120; i += 1) c = stepClient(c, c.walk, 1 / 60);
  expect(Math.cos(c.heading - headingAt(9))).toBeGreaterThan(0.99);
  expect(c.amount).toBeLessThan(0.01);
});
test('a huge scroll jump does not spin the legs', () => {
  const c = stepClient({ walk: 0, heading: Math.PI, phase: 0, amount: 0 }, 31.2, 1 / 60);
  expect(c.phase).toBeLessThan(0.4);
  expect(c.amount).toBeLessThanOrEqual(1);
});
test('a frame that took no time changes nothing', () => {
  const c = stepClient({ walk: 5, heading: Math.PI, phase: 1, amount: 0.5 }, 5, 0);
  expect(c).toEqual({ walk: 5, heading: Math.PI, phase: 1, amount: 0.5 });
});
test('legs swing in opposition and rest when still', () => {
  const g = gait(1, 1);
  expect(g.hipL).toBeCloseTo(-g.hipR);
  expect(Math.sign(g.shoulderL)).toBe(-Math.sign(g.hipL));
  expect(g.kneeL).toBeGreaterThanOrEqual(0);
  Object.values(gait(1, 0)).forEach((v) => expect(v).toBeCloseTo(0));
});
