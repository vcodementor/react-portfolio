import { loadDaylight } from './daylight';

let mockCalls;
jest.mock('three', () => ({ EquirectangularReflectionMapping: 303, Scene: class {} }));
jest.mock('three/examples/jsm/loaders/RGBELoader.js', () => ({ RGBELoader: class { load(url, done, _, fail) { mockCalls.push({ url, done, fail }); } } }));

const setup = () => {
  mockCalls = [];
  const target = { texture: { name: 'reflections' }, dispose: jest.fn() };
  const picture = { dispose: jest.fn() };
  const onReady = jest.fn();
  // as large as the studio light it replaces: another size makes three.js build every shader again
  const pmrem = { fromScene: (sky) => (sky.background === picture ? target : null) };
  const cancel = loadDaylight(pmrem, '/textures/day.hdr', onReady);
  return { target, picture, onReady, cancel, ...mockCalls[0] };
};

test('hands over the reflections once', () => {
  const { url, done, picture, target, onReady, cancel } = setup();
  done(picture);
  expect(url).toBe('/textures/day.hdr');
  expect(onReady).toHaveBeenCalledTimes(1);
  expect(onReady).toHaveBeenCalledWith(target.texture);
  expect(picture.dispose).toHaveBeenCalled();
  cancel();
  expect(target.dispose).toHaveBeenCalled();
});
test('does nothing after cancel', () => {
  const { done, picture, onReady, cancel } = setup();
  cancel();
  done(picture);
  expect(onReady).not.toHaveBeenCalled();
  expect(picture.dispose).toHaveBeenCalled();
});
test('a failed file is quiet', () => {
  const { fail, onReady } = setup();
  expect(() => fail(new Error('404'))).not.toThrow();
  expect(onReady).not.toHaveBeenCalled();
});
