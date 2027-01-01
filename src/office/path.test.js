import { plan, stands, stationAt, route, walkAt, createWalker, strollAt, stepTo, spotNear, lengthOfRoom, things, standing, tours, roomAt, deskAt, isEmptyArea, fovFor, approach, doorsAt, rooms, DEPTH } from './path';
import { team } from '../data/team';

test('the visitor stays in a room and travels only near the next one', () => {
  const tops = [0, 1000, 3000];
  expect(stationAt(tops, 0, 500)).toBe(0);
  expect(stationAt(tops, 750, 500)).toBe(0.5);
  expect(stationAt(tops, 2000, 500)).toBe(1);
  expect(stationAt(tops, 9999, 500)).toBe(2);
  expect(stationAt([], 50, 500)).toBe(0);
});

test('rooms do not overlap each other or the hallway', () => {
  plan.forEach(([, , x, z, w], i) => {
    expect(Math.abs(z) - DEPTH / 2).toBeGreaterThanOrEqual(3.5);
    plan.slice(i + 1).forEach(([, , x2, z2, w2]) => {
      expect(Math.abs(x - x2) >= (w + w2) / 2 || Math.abs(z - z2) >= DEPTH).toBe(true);
    });
  });
});

// free floor: the hallway, and the lane from each door to where the visitor stops
const isFree = ({ x, z }) => (Math.abs(z) < 0.01 && Math.abs(x) <= 12)
  || stands.some((s) => Math.abs(x - s.x) < 0.01 && z * s.z >= 0 && Math.abs(z) <= Math.abs(s.z) + 0.01);

test('no walk between any two rooms touches a wall', () => {
  stands.forEach((a) => stands.forEach((b) => {
    if (a === b) return;
    const points = route(a, b);
    for (let d = 0; d < 60; d += 0.25) expect(isFree(walkAt(points, d, a.yaw, b.yaw))).toBe(true);
    const end = walkAt(points, 999, a.yaw, b.yaw);
    expect([end.x, end.z]).toEqual([b.x, b.z]);
    expect(Math.cos(end.yaw - b.yaw)).toBeCloseTo(1);
  }));
});

const walk = (walker, goal, steps = 400) => {
  const seen = [];
  for (let i = 0; i < steps; i += 1) seen.push(walker.step(goal, 1 / 60, true));
  return seen;
};

test('scrolling and jumping both arrive, and a jump skips the rooms between', () => {
  const walker = createWalker();
  let seen = walk(walker, 1);
  expect(seen[seen.length - 1]).toMatchObject({ x: stands[1].x, moving: false });
  walk(walker, 0);
  seen = walk(walker, 4);
  expect(seen[seen.length - 1]).toMatchObject({ x: stands[4].x, z: stands[4].z, moving: false });
  expect(seen.some((p) => ['team', 'contact', 'projects'].includes(roomAt(p.x, p.z)))).toBe(false);
  seen.forEach((p) => expect(isFree(p)).toBe(true));
});

test('changing your mind halfway still never cuts a corner', () => {
  const walker = createWalker();
  const seen = [...walk(walker, 4, 70), ...walk(walker, 2, 40), ...walk(walker, 0)];
  seen.forEach((p) => expect(isFree(p)).toBe(true));
  expect(seen[seen.length - 1]).toMatchObject({ x: 0, z: stands[0].z });
});

test('every agent has a desk inside the team room', () => {
  team.forEach((_, i) => expect(roomAt(deskAt(i).x, deskAt(i).z)).toBe('team'));
  expect(roomAt(0, 0)).toBeNull();
});

test('text and panels are not empty area', () => {
  document.body.innerHTML = '<section id="s"></section><aside><span id="in">x</span></aside><a href="#" id="a">a</a>';
  expect(isEmptyArea(document.getElementById('s'))).toBe(true);
  expect(isEmptyArea(document.getElementById('in'))).toBe(false);
  expect(isEmptyArea(document.getElementById('a'))).toBe(false);
  expect(isEmptyArea(document.createElement('svg'))).toBe(false); // replaced during its own click
});

test('closing the panel moves the view closer, and no view is extreme', () => {
  rooms.forEach(([id]) => {
    expect(fovFor(id, 1.6, 1)).toBeLessThanOrEqual(fovFor(id, 1.6, 0.7));
    [0.46, 1, 1.6, 2.4].forEach((aspect) => {
      expect(fovFor(id, aspect, 1)).toBeGreaterThanOrEqual(38);
      expect(fovFor(id, aspect, 1)).toBeLessThanOrEqual(84);
    });
  });
});

test('the way in ends at the welcome spot, through doors that are already open', () => {
  expect(approach(1)).toMatchObject({ x: stands[0].x, z: stands[0].z, yaw: stands[0].yaw, lift: 0 });
  expect(doorsAt(approach(0).z)).toBe(0);
  for (let t = 0; t <= 1; t += 0.01) if (approach(t).z < 20) expect(doorsAt(approach(t).z)).toBe(1);
});

// every object of every tour, roughly where the model has it
const places = Object.fromEntries(Object.entries(tours).flatMap(([id, names]) => names.map((name, i) => {
  const [, , x, z, width, door] = plan.find(([room]) => room === id);
  return [name, standing[name] || { x: x + ((i + 0.5) / names.length - 0.5) * width * 0.7, y: 2, z: id === 'home' ? 6.9 : z - door * 4.6 }];
})));

test('scrolling through a room shows every object once, always moves, and ends at the door', () => {
  const tops = [];
  rooms.reduce((top, [id]) => { tops.push(top); return top + lengthOfRoom(id) * 9; }, 1530);
  const bottom = tops[4] + lengthOfRoom('ai') * 9;
  rooms.forEach(([id], i) => {
    const seen = [];
    let last;
    const end = (tops[i + 1] ?? bottom) - 810;
    for (let y = tops[i]; y <= end; y += 40) {
      const at = strollAt(tops, y, 810, bottom, places);
      expect(at.room).toBe(i);
      expect(roomAt(stands[i].x + at.x, stands[i].z + at.z)).toBe(id);
      if (id === 'ai') expect(Math.hypot(stands[i].x + at.x - standing.thing_system.x, stands[i].z + at.z - standing.thing_system.z)).toBeGreaterThan(2.4);
      if (last) expect(Math.hypot(at.x - last.x, at.z - last.z) + Math.abs(at.yaw - last.yaw)).toBeGreaterThan(0.01);
      if (at.spot && seen[seen.length - 1] !== at.spot) seen.push(at.spot);
      last = at;
    }
    expect(seen).toEqual(tours[id]);
    const { x, z, spot } = strollAt(tops, end, 810, bottom, places);
    expect(Math.hypot(x, z)).toBeCloseTo(0);
    expect(spot).toBeNull();
  });
});

test('on foot every room can be reached, and no wall can be crossed', () => {
  const step = 0.4;
  const seen = new Set();
  const queue = [{ x: 0, z: 13 }];
  const reached = new Set();
  while (queue.length) {
    const at = queue.pop();
    const key = `${Math.round(at.x / step)},${Math.round(at.z / step)}`;
    if (!seen.has(key)) {
      seen.add(key);
      const room = roomAt(at.x, at.z);
      if (room) reached.add(room);
      expect(room || (Math.abs(at.x) < 20 && Math.abs(at.z) <= 3.5)).toBeTruthy();
      [[step, 0], [-step, 0], [0, step], [0, -step]].forEach(([dx, dz]) => queue.push(stepTo(at, dx, dz)));
    }
  }
  expect([...reached].sort()).toEqual(rooms.map(([id]) => id).sort());
  things.forEach(([, x, z]) => expect([...seen].some((k) => { // close enough to read about it
    const [i, j] = k.split(',').map(Number);
    return Math.hypot(i * step - x, j * step - z) < 3;
  })).toBe(true));
});

test('after walking anywhere, scrolling leads back through the door', () => {
  const walker = createWalker(4);
  walker.place({ x: 18, z: -14, yaw: 0 });
  const seen = walk(walker, 1, 900);
  seen.forEach((p) => expect(roomAt(p.x, p.z) || Math.abs(p.z) <= 3.5).toBeTruthy());
  expect(seen[seen.length - 1]).toMatchObject({ x: stands[1].x, z: stands[1].z });
});

test('the object someone looks at from close by is the one explained', () => {
  expect(spotNear({ x: 8.6, z: -13.4, yaw: -Math.PI / 2 }, places)).toBe('thing_memory');
  expect(spotNear({ x: 8.6, z: -13.4, yaw: 0 }, places)).toBeNull();
  expect(spotNear({ x: 0, z: 0, yaw: 0 }, places)).toBeNull();
});
