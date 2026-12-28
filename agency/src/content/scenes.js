// start, length and rest are in screen heights of scrolling; rest is where a scene is read
export const scenes = [
  { id: 'gate', label: 'Gate', start: 0, length: 2, rest: 0 },
  { id: 'reception', label: 'Reception', start: 2, length: 2, rest: 2.6 },
  { id: 'manager', label: "Manager's office", start: 4, length: 2.5, rest: 4.8 },
];

const last = scenes.at(-1);
export const DURATION = last.start + last.length - 1; // the last screen stays in view

export const sceneAt = (t) => scenes.findLast((s) => t >= s.start) ?? scenes[0];

export function targetFor(choice) {
  if (choice !== 'looking') return 'manager';
  return scenes.find((s) => s.id === 'team')?.id ?? last.id;
}
