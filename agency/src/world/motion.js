import layout from './layout.json';

const { path, camera } = layout;
const STRIDE = 1.4; // metres in one walking cycle
const MAX_CYCLES = 3; // a second, so a flicked page does not whirl the legs

const legs = path.slice(1).map(([x, z], i) => {
  const [fromX, fromZ] = path[i];
  const length = Math.hypot(x - fromX, z - fromZ);
  return { x: fromX, z: fromZ, dx: (x - fromX) / length, dz: (z - fromZ) / length, length };
});

// the leg at `s` metres, and how far along it; before the start it runs on backwards
function legAt(s) {
  let left = s;
  let i = 0;
  while (i < legs.length - 1 && left > legs[i].length) {
    left -= legs[i].length;
    i += 1;
  }
  return [legs[i], Math.min(left, legs[i].length)];
}

export function pointAt(s) {
  const [leg, along] = legAt(s);
  return { x: leg.x + leg.dx * along, z: leg.z + leg.dz * along };
}

export function headingAt(s) {
  const [leg] = legAt(s);
  return Math.atan2(leg.dx, leg.dz);
}

export function stepClient(prev, walk, dt) {
  if (dt <= 0) return { ...prev, walk };
  const moved = walk - prev.walk;
  const speed = Math.abs(moved) / dt;
  const goal = headingAt(walk) + (moved < 0 && speed > 0.05 ? Math.PI : 0);
  const turn = Math.atan2(Math.sin(goal - prev.heading), Math.cos(goal - prev.heading));
  const ease = 1 - Math.exp(-dt / 0.15);
  return {
    walk,
    heading: prev.heading + turn * ease,
    phase: prev.phase + 2 * Math.PI * Math.min(Math.abs(moved) / STRIDE, MAX_CYCLES * dt),
    amount: prev.amount + (Math.min(1, speed / 1.2) - prev.amount) * ease,
  };
}

// Joint angles around x. Positive swings a leg back or folds a knee.
export function gait(phase, amount) {
  const hip = Math.sin(phase) * 0.55 * amount;
  const fold = -Math.cos(phase) * 0.9 * amount; // a knee folds while its leg swings forward
  return {
    hipL: hip,
    hipR: -hip,
    kneeL: Math.max(0, fold),
    kneeR: Math.max(0, -fold),
    shoulderL: -hip * 0.7,
    shoulderR: hip * 0.7,
    bob: Math.cos(phase * 2) * 0.025 * amount,
  };
}

const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

export function cameraAt({ walk, shotReception, shotManager }) {
  const from = pointAt(walk - camera.behind); // on the walked line, so it passes every door
  const client = pointAt(walk);
  const eyes = 1.3 + 0.25 * Math.max(0, 1 - Math.max(0, walk) / 14); // outside, look up at the sign
  const blend = (part, follow) =>
    mix(mix(follow, camera.reception[part], shotReception), camera.manager[part], shotManager);
  return {
    position: blend('position', [from.x, camera.height, from.z]),
    target: blend('target', [client.x, eyes, client.z]),
  };
}
