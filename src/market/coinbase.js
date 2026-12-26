// Coinbase Exchange public market data: no key needed, CORS open.
export const PRODUCTS = ['BTC-USD', 'ETH-USD', 'SOL-USD'];
export const candlesUrl = (product) =>
  `https://api.exchange.coinbase.com/products/${product}/candles?granularity=60`;
export const FEED_URL = 'wss://ws-feed.exchange.coinbase.com';

// API rows are [time, low, high, open, close, volume], newest first.
export function toCandles(rows) {
  if (!Array.isArray(rows)) return [];
  return rows
    .filter((r) => Array.isArray(r) && r.slice(0, 5).length === 5 && r.slice(0, 5).every(Number.isFinite))
    .map(([time, low, high, open, close]) => ({ time, low, high, open, close }))
    .sort((a, b) => a.time - b.time);
}

export function applyTick(candles, price, ms, max = 40) {
  const last = candles[candles.length - 1];
  const time = Math.floor(ms / 60000) * 60;
  if (!last || !Number.isFinite(price) || !(time >= last.time)) return candles;
  if (time > last.time) {
    return [...candles, { time, open: price, close: price, high: price, low: price }].slice(-max);
  }
  return [...candles.slice(0, -1), {
    ...last, close: price, high: Math.max(last.high, price), low: Math.min(last.low, price),
  }];
}

export const percentChange = (open, price) => (open ? ((price - open) / open) * 100 : 0);

export function fitCandles(candles, height = 5) {
  if (!candles.length) return [];
  const min = Math.min(...candles.map((c) => c.low));
  const max = Math.max(...candles.map((c) => c.high));
  const scale = max > min ? height / (max - min) : 0;
  const y = (v) => (v - (min + max) / 2) * scale;
  return candles.map((c) => ({ ...c, open: y(c.open), close: y(c.close), high: y(c.high), low: y(c.low) }));
}

export const usd = (n) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 });
export const changeText = (n) => `${n >= 0 ? '▲' : '▼'} ${Math.abs(n).toFixed(2)}%`;
