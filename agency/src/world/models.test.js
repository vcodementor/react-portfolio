// @vitest-environment node
import { existsSync, readFileSync, statSync } from 'node:fs';

const joints = ['body', 'head', 'hip_L', 'hip_R', 'knee_L', 'knee_R', 'shoulder_L', 'shoulder_R', 'elbow_L', 'elbow_R'];
const expected = {
  'public/models/arrival.glb': ['building', 'door_left', 'door_right', 'reception', 'office', 'ceiling', 'client_chair'],
  'public/models/people.glb': ['client', 'manager', 'robot', 'robot_head', 'robot_arm_R',
    ...joints.map((j) => `client_${j}`), ...joints.map((j) => `manager_${j}`)],
};
// bytes 12-16 hold the length of the JSON part, which starts at byte 20
const gltfJson = (file) => {
  const data = readFileSync(file);
  return JSON.parse(data.subarray(20, 20 + data.readUInt32LE(12)).toString());
};

test.each(Object.entries(expected))('%s has every part the site moves', (file, names) => {
  expect(existsSync(file)).toBe(true);
  const nodes = gltfJson(file).nodes.map((n) => n.name);
  names.forEach((n) => expect(nodes).toContain(n));
});
test('stage 1 models stay within 3 MB', () => {
  const total = Object.keys(expected).reduce((n, f) => n + statSync(f).size, 0);
  expect(total).toBeLessThanOrEqual(3 * 1024 * 1024);
});
