import { scenes, DURATION, sceneAt, targetFor } from './scenes';

test('scenes follow each other without gaps', () => {
  expect(scenes.map((s) => s.id)).toEqual(['gate', 'reception', 'manager']);
  scenes.forEach((s, i) => expect(s.start).toBe(i ? scenes[i - 1].start + scenes[i - 1].length : 0));
  const last = scenes.at(-1);
  expect(DURATION).toBe(last.start + last.length - 1); // the last screen does not scroll away
});
test('every rest point lies inside its own scene', () => {
  scenes.forEach((s) => expect(sceneAt(s.rest).id).toBe(s.id));
});
test('sceneAt survives positions outside the page', () => {
  expect(sceneAt(-1).id).toBe('gate');
  expect(sceneAt(99).id).toBe('manager');
});
test('reception choices lead to a room that exists', () => {
  expect(targetFor('project')).toBe('manager');
  expect(targetFor('hiring')).toBe('manager');
  expect(targetFor('looking')).toBe('manager'); // becomes "team" in stage 2
});
