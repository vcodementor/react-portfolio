import { team } from '../data/team';
import solids from './solids.json'; // furniture footprints [x0, x1, z0, z1], written by assets-src/office.py

// The building: [id, label, x, z, width, door side, color]. The hallway runs along z = 0.
// assets-src/office.py reads this list, so the walls and the walk always match.
export const plan = [
  ['home', 'About me', 0, 10.5, 8, -1, '#5F6368'],
  ['team', 'Team', -8, -10.5, 24, 1, '#4285F4'],
  ['contact', 'Contact', -12, 10.5, 16, -1, '#34A853'],
  ['projects', 'Project Lab', 12, 10.5, 16, -1, '#FBBC04'],
  ['ai', 'AI Skills', 12, -10.5, 16, 1, '#EA4335'],
];
export const rooms = plan.map(([id, label]) => [id, label]);
export const DEPTH = 14; // of every room
export const EYE = 1.9; // a little below standing height: less bare floor, taller rooms

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const smooth = (t) => t * t * (3 - 2 * t);

// where a visitor stops: in the doorway, facing the room. yaw 0 looks along +z.
export const stands = plan.map(([id, , x, z, , door]) => (id === 'home'
  ? { x: 0, z: 13, yaw: Math.PI }
  : { x, z: z + door * 6.5, yaw: door > 0 ? Math.PI : 0 }));

// what must fit in view from each stand: [half its width, how far away it is]
const frames = { street: [12, 22], home: [4, 8], team: [8.6, 10.4], contact: [7, 12.4], projects: [6.6, 11], ai: [7.6, 10.9] };

// Vertical field of view that fits a room in the part of the window the panel leaves free.
export function fovFor(id, aspect, free) {
  if (id === 'street' && aspect < 1) return 62; // a phone sees the door, not the whole front
  const [half, away] = frames[id];
  const fov = (2 * Math.atan(half / away / (aspect * free)) * 180) / Math.PI;
  return clamp(fov, 38, aspect >= 1 ? 66 : id === 'home' ? 84 : 74); // the welcome sign hangs high; upright phones show the middle, close enough to read; a drag shows the rest
}

// The way in: 0 on the street, 1 at the welcome spot. The door is at z = 17.4.
export const approach = (t) => ({ x: 0, z: 40 - 27 * t, yaw: Math.PI, lift: 1.1 * (1 - t) ** 2 });
export const doorsAt = (z) => clamp((25 - z) / 4.5, 0, 1); // 0 shut, 1 open: wide before anyone reaches them
// how far the page has walked in; a page without the street is inside
export const walkedIn = () => {
  const street = document.getElementById('street');
  return street?.offsetHeight ? clamp(window.scrollY / street.offsetHeight, 0, 1) : 1;
};

// Desks in the team room, two rows of four; index follows data/team.js
// one row of desks, so no one hides anyone
export const deskAt = (i) => ({ x: plan[1][2] + (i - 3) * 2.05, z: plan[1][3] - 4.4 });

export const roomAt = (x, z) => plan.find(([, , cx, cz, width]) =>
  Math.abs(x - cx) < width / 2 && Math.abs(z - cz) < DEPTH / 2)?.[0] || null;

// Fractional room index for a scroll position. `tops` are section offsets in page order.
export function stationAt(tops, y, travel) {
  let i = 0;
  while (i < tops.length - 1 && y >= tops[i + 1]) i += 1;
  if (i >= tops.length - 1) return i;
  return i + clamp((y - (tops[i + 1] - travel)) / travel, 0, 1);
}

// One object per AI concept, in the order of `trending`, along both sides of the AI room: [id, x, z].
// assets-src/office.py reads this list too and builds each one.
export const things = [
  ['harness', 5.6, -5.4], ['loop', 5.6, -7.4], ['context', 5.6, -9.4], ['tools', 5.6, -11.4], ['memory', 5.6, -13.4],
  ['orchestration', 18.4, -12.6], ['guardrails', 18.4, -10.4], ['evals', 18.4, -8.2], ['review', 18.4, -6],
];

// The benches with the project models, in the order of `projects`: up one side, along the back, down the other. [x, z]
const models = [[17.4, 7.6], [17.4, 10.4], [17.4, 13.2], [14.8, 15.6], [12, 15.6], [9.2, 15.6], [6.6, 13.2], [6.6, 10.4], [6.6, 7.6]];
const system = [12, -9.7]; // the walk-around model in the AI room

// everything that stands on the floor to be looked at: where it is, by name in office.glb
export const standing = {
  ...Object.fromEntries(things.map(([id, x, z]) => [`thing_${id}`, { x, y: 1.1, z }])),
  ...Object.fromEntries(models.map(([x, z], i) => [`model_${i}`, { x, y: 1.05, z }])),
  thing_system: { x: system[0], y: 1.6, z: system[1] },
};

// What scrolling stops at in each room, by name in office.glb.
export const tours = {
  home: ['screen_welcome'],
  team: team.map(({ id }) => `screen_n_${id}`),
  contact: ['screen_hire', 'screen_manager', 'screen_loop'],
  projects: models.map((_, i) => `model_${i}`), // projects past the last bench are only in the panel
  ai: ['thing_system', ...things.slice(0, 5).map(([id]) => `thing_${id}`), 'screen_tech', 'screen_blog', ...things.slice(5).map(([id]) => `thing_${id}`)],
};
// page height of a room in vh: a bit of scrolling per stop, and the walk to the next room
export const lengthOfRoom = (id) => (tours[id].length + 1) * 36 + 90;

// how close to stand, and how far to step aside, clear of the furniture
const near = { home: [4.6, 0], team: [5.2, 7], contact: [6.5, 2.5], ai: [4.4, 4] };
function seatAt(room, name, { x, y, z }) {
  const stand = stands[room];
  if (standing[name]) {
    const across = x - stand.x;
    const away = name === 'thing_system' ? 4.4 : name.startsWith('model_') ? 3.9 : 3.3;
    const pitch = ((y - EYE) / away) * 0.8;
    return Math.abs(across) > 4.5 // along a side wall, or straight ahead
      ? { x: x - Math.sign(across) * away, z, yaw: (Math.sign(across) * Math.PI) / 2, pitch }
      : { x, z: z - Math.cos(stand.yaw) * away, yaw: stand.yaw, pitch };
  }
  const [away, side] = near[plan[room][0]];
  const at = { x: clamp(x, stand.x - side, stand.x + side), z: z - Math.cos(stand.yaw) * away };
  return { ...at, yaw: Math.atan2(x - at.x, z - at.z), pitch: ((y - EYE) / away) * 0.6 };
}

// The stroll while the page scrolls through a room, measured from its stand: from object to object and back to
// the door. `spot` is the object in view. `places` holds where each object is; `bottom` is the end of the page.
export function strollAt(tops, y, travel, bottom, places, whole) {
  const room = Math.floor(stationAt(tops, y, travel));
  const stand = { ...stands[room], pitch: 0 };
  const names = tours[plan[room][0]].filter((name) => places[name]);
  const stops = [stand, ...names.map((name) => seatAt(room, name, places[name])), stand];
  const t = clamp((y - tops[room]) / ((tops[room + 1] ?? bottom) - travel - tops[room]), 0, 1) || 0;
  const u = whole ? Math.round(t * (stops.length - 1)) : t * (stops.length - 1);
  const i = Math.min(Math.floor(u), stops.length - 2);
  const [a, b] = [stops[i], stops[i + 1]];
  const part = (u - i) * 0.3 + smooth(u - i) * 0.7; // lingers at each object, never stands still
  const mix = (key) => a[key] + (b[key] - a[key]) * part;
  let [x, z] = [mix('x'), mix('z')];
  if (plan[room][0] === 'ai') { // around the model in the middle, not through it
    const far = Math.hypot(x - system[0], z - system[1]);
    if (far < 2.5) [x, z] = [system[0] + ((x - system[0]) * 2.5) / far, system[1] + ((z - system[1]) * 2.5) / far];
  }
  return {
    room, spot: u > 0.6 && u < names.length + 0.6 ? names[Math.round(u) - 1] || null : null,
    x: x - stand.x, z: z - stand.z, yaw: turn(a.yaw, b.yaw, part) - stand.yaw, pitch: mix('pitch'),
  };
}

// Where a visitor on foot may stand: on a floor, through the open doorways, not inside furniture.
const onFloor = (x, z) => (Math.abs(x) < 19.4 && Math.abs(z) < 3)
  || plan.some(([, , cx, cz, width]) => (Math.abs(x - cx) < width / 2 - 0.5 && Math.abs(z - cz) < DEPTH / 2 - 0.5)
    || (Math.abs(x - cx) < 0.9 && Math.abs(z) < 5 && z * cz > 0));
// the robot at the entrance (greeter.js): between the seats, beside the way in
export const greeterSpot = { x: -1.25, z: 7.3, yaw: 0.2 };
// the scanned room (exhibit.js): in the hallway, beside the door of the AI room
export const exhibitSpot = { x: 14.05, z: -2.7 };
// Both come from their own files, so they take up floor only once they stand there. Returns what frees it again.
const extras = new Set();
export function occupy({ x, z }, wide, deep) {
  const box = [x - wide, x + wide, z - deep, z + deep];
  extras.add(box);
  return () => extras.delete(box);
}
const inFurniture = (x, z) => [...solids, ...extras].some(([x0, x1, z0, z1]) => x > x0 - 0.45 && x < x1 + 0.45 && z > z0 - 0.45 && z < z1 + 0.45);
const canStand = (x, z) => onFloor(x, z) && !inFurniture(x, z);

// one step on foot; sliding along what is in the way
export function stepTo({ x, z }, dx, dz) {
  const free = inFurniture(x, z) ? onFloor : canStand; // the tour may have left the visitor beside a chair
  if (free(x + dx, z + dz)) return { x: x + dx, z: z + dz };
  if (free(x + dx, z)) return { x: x + dx, z };
  if (free(x, z + dz)) return { x, z: z + dz };
  return { x, z };
}

// The object someone on foot is looking at from close by.
export function spotNear({ x, z, yaw }, places) {
  const room = roomAt(x, z);
  let best = null;
  let least = 0.55; // half the angle that counts as looking at it
  (tours[room] || []).forEach((name) => {
    if (!places[name]) return;
    const [dx, dz] = [places[name].x - x, places[name].z - z];
    const off = Math.abs(turn(0, Math.atan2(dx, dz) - yaw, 1));
    if (Math.hypot(dx, dz) < (standing[name] ? 4 : 6.5) && off < least) [best, least] = [name, off];
  });
  return best;
}

// out of the door, along the hallway, in through the next door
export const route = (from, to) => [from, { x: from.x, z: 0 }, { x: to.x, z: 0 }, to]
  .filter((p, i, all) => !i || Math.hypot(p.x - all[i - 1].x, p.z - all[i - 1].z) > 0.01);

// from anywhere: to the middle of the room first, so the way out goes through the door
function wayBack(from, to) {
  const id = roomAt(from.x, from.z);
  const room = plan.find(([name]) => name === id);
  if (!room) return route(from, to);
  const middle = { x: room[2], z: from.z };
  return id === roomAt(to.x, to.z) ? [from, middle, to] : [from, ...route(middle, to)];
}

const lengthOf = (points) => points.slice(1).reduce((n, p, i) => n + Math.hypot(p.x - points[i].x, p.z - points[i].z), 0);

function along(points, dist) {
  let left = dist;
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1];
    const b = points[i];
    const step = Math.hypot(b.x - a.x, b.z - a.z);
    if (left <= step) return { x: a.x + ((b.x - a.x) * left) / step, z: a.z + ((b.z - a.z) * left) / step };
    left -= step;
  }
  return points[points.length - 1];
}

const turn = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;

// position and heading after `dist` steps: turn to leave, look where you walk, face the room on arrival
export function walkAt(points, dist, startYaw, endYaw) {
  const total = lengthOf(points);
  const at = clamp(dist, 0, total);
  const here = along(points, at);
  const ahead = along(points, Math.min(total, at + 2.5));
  const heading = total - at < 0.05 ? endYaw : Math.atan2(ahead.x - here.x, ahead.z - here.z);
  const leaving = turn(startYaw, heading, smooth(clamp(at / 3, 0, 1)));
  return { ...here, yaw: turn(leaving, endYaw, smooth(clamp(1 - (total - at) / 3, 0, 1))) };
}

const legs = stands.slice(1).map((to, i) => route(stands[i], to));
const SPEED = 9; // floor units a second

// Follows the page: neighbours by scrolling, far rooms straight through the hallway.
// Everything moves along a route, so the visitor never cuts through a wall.
export function createWalker(start = 0) {
  let at = start;
  let trip = null;
  let lost = false; // put down somewhere off the route
  let pose = { ...stands[Math.round(start)] };

  return {
    place({ x, z, yaw }) {
      pose = { x, z, yaw };
      trip = null;
      lost = true;
    },
    step(goal, seconds, settled) {
      const nearest = Math.round(goal);
      if (settled && (trip ? trip.to !== nearest : lost || Math.abs(goal - at) > 1.25)) {
        const points = wayBack(pose, stands[nearest]);
        lost = false;
        trip = { to: nearest, points, from: pose.yaw, dist: 0, total: lengthOf(points) };
      }
      if (trip) {
        trip.dist += Math.max(SPEED, trip.total / 3) * seconds;
        pose = walkAt(trip.points, trip.dist, trip.from, stands[trip.to].yaw);
        if (trip.dist >= trip.total) {
          at = trip.to;
          trip = null;
        }
        return { ...pose, moving: true };
      }
      if (lost || Math.abs(goal - at) > 1.25) return { ...pose, moving: false }; // still scrolling past rooms
      const leg = Math.min(Math.floor(Math.min(at, goal)), legs.length - 1);
      const cap = (SPEED * seconds) / lengthOf(legs[leg]);
      const gap = goal - at;
      at += clamp(gap * (1 - Math.exp(-seconds / 0.2)), -cap, cap);
      if (Math.abs(goal - at) < 0.0005) at = goal;
      const i = Math.min(Math.floor(at), legs.length - 1);
      pose = walkAt(legs[i], (at - i) * lengthOf(legs[i]), stands[i].yaw, stands[i + 1].yaw);
      return { ...pose, moving: at !== goal };
    },
  };
}

// false over anything readable or clickable, so those keep their normal clicks
// an icon that its own click replaced is no longer on the page, and was not empty either
export const isEmptyArea = (el) =>
  el.isConnected && !el.closest('[data-ui],a,button,summary,details,nav,aside,dialog,footer,iframe,h1,h2,h3,p,ul,figure,.rounded-3xl');

export const roomTops = () =>
  rooms.map(([id]) => {
    const el = document.getElementById(id);
    return el ? el.getBoundingClientRect().top + window.scrollY : 0;
  });

export const currentRoom = () =>
  clamp(Math.round(stationAt(roomTops(), window.scrollY, window.innerHeight * 0.9)), 0, rooms.length - 1);
