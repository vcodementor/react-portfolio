import { AnimationClip, Group, NumberKeyframeTrack, PerspectiveCamera, Scene } from 'three';
import { clipFor, createGreeter } from './greeter';
import { greeterSpot, stands, stepTo } from './path';

const robot = () => {
  const scene = new Group();
  const turn = (name, seconds, to) => new AnimationClip(name, seconds, [new NumberKeyframeTrack('.userData[lift]', [0, seconds / 2, seconds], [0, to, 0])]);
  scene.userData.lift = 0;
  return { scene, animations: [turn('idle', 4, 1), turn('wave', 2, 100)] };
};
const made = [];
afterEach(() => made.splice(0).forEach((one) => one.dispose())); // or it keeps its place on the floor
const setup = (reduced = false) => {
  const calls = {};
  const loader = { load: (url, done, _, fail) => Object.assign(calls, { url, done, fail }) };
  const scene = new Scene();
  const onReady = jest.fn();
  const greeter = createGreeter(loader, scene, { reduced, onReady });
  made.push(greeter);
  return { calls, scene, onReady, greeter };
};
const at = (away) => {
  const camera = new PerspectiveCamera();
  camera.position.set(greeterSpot.x, 1.9, greeterSpot.z + away);
  return camera;
};
const run = (greeter, camera, seconds) => { for (let t = 0; t < seconds; t += 0.05) greeter.update(0.05, camera); };

test('waves at visitors who are near, unless motion is reduced', () => {
  expect(clipFor(3, false)).toBe('wave');
  expect(clipFor(9, false)).toBe('idle');
  expect(clipFor(3, true)).toBeNull();
  const welcome = stands[0];
  expect(clipFor(Math.hypot(welcome.x - greeterSpot.x, welcome.z - greeterSpot.z), false)).toBe('wave'); // where every visit starts
});
test('waves once per approach', () => {
  const { calls, scene, onReady, greeter } = setup();
  const model = robot();
  calls.done(model);
  expect(onReady).toHaveBeenCalledTimes(1);
  expect(scene.children).toContain(model.scene);
  const lift = () => model.scene.userData.lift;
  run(greeter, at(12), 1);
  expect(lift()).toBeLessThan(2);
  run(greeter, at(3), 1);
  expect(lift()).toBeGreaterThan(50);
  run(greeter, at(3), 3); // stays near: no second wave
  expect(lift()).toBeLessThan(2);
  run(greeter, at(12), 1);
  run(greeter, at(3), 1); // comes back
  expect(lift()).toBeGreaterThan(50);
});
test('stands still with reduced motion', () => {
  const { calls, greeter } = setup(true);
  const model = robot();
  calls.done(model);
  run(greeter, at(3), 1);
  expect(model.scene.userData.lift).toBe(0);
});
test('a missing robot leaves the office alone', () => {
  const { calls, scene, greeter } = setup();
  expect(() => { calls.fail(new Error('404')); greeter.update(0.05, at(3)); greeter.dispose(); }).not.toThrow();
  expect(scene.children).toHaveLength(0);
});
test('is not added after dispose', () => {
  const { calls, scene, onReady, greeter } = setup();
  greeter.dispose();
  calls.done(robot());
  expect(scene.children).toHaveLength(0);
  expect(onReady).not.toHaveBeenCalled();
});
test('stops visitors only while it stands there', () => {
  const stopped = () => stepTo({ x: greeterSpot.x, z: greeterSpot.z + 1.3 }, 0, -1.2).z > greeterSpot.z + 0.7;
  const { calls, greeter } = setup();
  expect(stopped()).toBe(false); // still loading, or the file is missing
  calls.done(robot());
  expect(stopped()).toBe(true);
  greeter.dispose();
  expect(stopped()).toBe(false);
});
