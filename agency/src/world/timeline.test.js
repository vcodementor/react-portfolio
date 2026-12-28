import { DURATION } from '../content/scenes';
import { createTimeline, initialState } from './timeline';

const at = (t) => {
  const state = initialState();
  createTimeline(state).time(t);
  return state;
};

test('doors are fully open whenever the client is in the gate', () => {
  let checked = 0;
  for (let t = 0; t <= DURATION; t += 0.02) {
    const s = at(t);
    if (s.walk > 14 && s.walk < 18) {
      expect(s.doors).toBe(1);
      checked += 1;
    }
  }
  expect(checked).toBeGreaterThan(0);
});
test('the client stands still while each scene is read', () => {
  expect(at(2.45).walk).toBeCloseTo(21.6);
  expect(at(3.0).walk).toBeCloseTo(21.6);
  expect(at(4.5)).toMatchObject({ sit: 1, greet: 1, shotManager: 1 });
  expect(at(DURATION).walk).toBeCloseTo(31.2);
});
test('the timeline is as long as the page', () => {
  expect(createTimeline(initialState()).duration()).toBe(DURATION);
});
test('scrolling back restores the start', () => {
  const state = initialState();
  const tl = createTimeline(state);
  tl.time(DURATION);
  tl.time(0);
  expect(state).toMatchObject(initialState()); // GSAP keeps its own _gsap note on the object
});
