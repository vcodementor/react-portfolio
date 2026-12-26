const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export const rooms = [
  ['home', 'Developer desk'],
  ['stack', 'Server room'],
  ['projects', 'Project wall'],
  ['market', 'Trading desk'],
  ['reviews', 'Lounge'],
  ['blogs', 'Library'],
  ['contact', 'Reception'],
];

// Fractional room index for a scroll position. `tops` are section offsets in page order.
export function stationAt(tops, y, travel) {
  let i = 0;
  while (i < tops.length - 1 && y >= tops[i + 1]) i += 1;
  if (i >= tops.length - 1) return i;
  return i + clamp((y - (tops[i + 1] - travel)) / travel, 0, 1);
}

export function cameraAt(index, stops) {
  const at = clamp(Number.isFinite(index) ? index : 0, 0, stops.length - 1);
  const i = Math.min(Math.floor(at), stops.length - 2);
  const f = at - i;
  const s = f * f * (3 - 2 * f);
  const mix = (a, b) => a.map((v, n) => v + (b[n] - v) * s);
  return {
    position: mix(stops[i].position, stops[i + 1].position),
    target: mix(stops[i].target, stops[i + 1].target),
  };
}

export const roomTops = () =>
  rooms.map(([id]) => {
    const el = document.getElementById(id);
    return el ? el.getBoundingClientRect().top + window.scrollY : 0;
  });
