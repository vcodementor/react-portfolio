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

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const smooth = (t) => t * t * (3 - 2 * t);

// where a visitor stops: in the doorway, facing the room. yaw 0 looks along +z.
export const stands = plan.map(([id, , x, z, , door]) => (id === 'home'
  ? { x: 0, z: 13, yaw: Math.PI }
  : { x, z: z + door * 6.5, yaw: door > 0 ? Math.PI : 0 }));

// what must fit in view from each stand: [half its width, how far away it is]
const frames = { street: [12, 22], home: [4, 8], team: [8.1, 10.4], contact: [7, 12.4], projects: [5, 11], ai: [7.1, 11] };

// Vertical field of view that fits a room in the part of the window the panel leaves free.
export function fovFor(id, aspect, free) {
  if (id === 'street' && aspect < 1) return 62; // a phone sees the door, not the whole front
  const [half, away] = frames[id];
  const fov = (2 * Math.atan(half / away / (aspect * free)) * 180) / Math.PI;
  return clamp(fov, 38, aspect < 1 ? 84 : 66); // upright phones show the middle; a drag shows the rest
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

// out of the door, along the hallway, in through the next door
export const route = (from, to) => [from, { x: from.x, z: 0 }, { x: to.x, z: 0 }, to]
  .filter((p, i, all) => !i || Math.hypot(p.x - all[i - 1].x, p.z - all[i - 1].z) > 0.01);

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
  let pose = { ...stands[Math.round(start)] };

  return {
    step(goal, seconds, settled) {
      const nearest = Math.round(goal);
      if (settled && (trip ? trip.to !== nearest : Math.abs(goal - at) > 1.25)) {
        const points = route(pose, stands[nearest]);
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
      if (Math.abs(goal - at) > 1.25) return { ...pose, moving: false }; // still scrolling past rooms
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
export const isEmptyArea = (el) =>
  !el.closest('a,button,summary,details,nav,aside,dialog,footer,iframe,h1,h2,h3,p,ul,figure,.rounded-3xl');

export const roomTops = () =>
  rooms.map(([id]) => {
    const el = document.getElementById(id);
    return el ? el.getBoundingClientRect().top + window.scrollY : 0;
  });

export const currentRoom = () =>
  clamp(Math.round(stationAt(roomTops(), window.scrollY, window.innerHeight * 0.9)), 0, rooms.length - 1);
