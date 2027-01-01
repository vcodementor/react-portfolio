import { Color, Group, Mesh, MeshStandardMaterial, PlaneGeometry, Scene } from 'three';
import { createExhibit } from './exhibit';
import { exhibitSpot, stepTo } from './path';

const made = [];
afterEach(() => made.splice(0).forEach((one) => one.dispose())); // or it keeps its place on the floor
const setup = () => {
  const calls = {};
  const scene = new Scene();
  const onReady = jest.fn();
  const loader = { load: (url, done, _, fail) => Object.assign(calls, { url, done, fail }) };
  const exhibit = createExhibit(loader, scene, onReady);
  made.push(exhibit);
  return { calls, scene, onReady, exhibit };
};
const room = () => {
  const scan = new Mesh(new PlaneGeometry(), new MeshStandardMaterial());
  return { scan, scene: new Group().add(scan) };
};

test('shows the scan and dims it at night, whichever comes first', () => {
  for (const early of [true, false]) {
    const { calls, scene, onReady, exhibit } = setup();
    const file = room();
    if (early) exhibit.dim(true);
    calls.done(file);
    if (!early) exhibit.dim(true);
    expect(onReady).toHaveBeenCalledTimes(1);
    expect(scene.children).toHaveLength(1);
    expect(file.scan.material.color.r).toBeLessThan(0.6); // the photo carries its own daylight
    exhibit.dim(false);
    expect(file.scan.material.color).toEqual(new Color('#ffffff'));
    exhibit.dispose();
    expect(scene.children).toHaveLength(0);
  }
});
test('a missing scan is quiet: no empty case', () => {
  const { calls, scene, exhibit } = setup();
  expect(() => { calls.fail(new Error('404')); exhibit.dim(true); exhibit.dispose(); }).not.toThrow();
  expect(scene.children).toHaveLength(0);
});
test('is not added after dispose', () => {
  const { calls, scene, onReady, exhibit } = setup();
  exhibit.dispose();
  calls.done(room());
  expect(scene.children).toHaveLength(0);
  expect(onReady).not.toHaveBeenCalled();
});
test('stops visitors only while it stands there', () => {
  const stopped = () => stepTo({ x: exhibitSpot.x, z: exhibitSpot.z + 1.6 }, 0, -1).z > exhibitSpot.z + 1;
  const { calls, exhibit } = setup();
  expect(stopped()).toBe(false); // phones have no scan, and a file can be missing
  calls.done(room());
  expect(stopped()).toBe(true);
  exhibit.dispose();
  expect(stopped()).toBe(false);
});
