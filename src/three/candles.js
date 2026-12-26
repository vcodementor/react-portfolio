// Seeded so the chart looks the same on every visit.
export function makeCandles(count, seed = 1) {
  let s = seed;
  const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let close = 0;
  return Array.from({ length: count }, () => {
    const open = close;
    close = open + (rand() - 0.48) * 1.2;
    return {
      open,
      close,
      high: Math.max(open, close) + rand() * 0.4,
      low: Math.min(open, close) - rand() * 0.4,
    };
  });
}
