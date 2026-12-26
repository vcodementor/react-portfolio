// What the office monitors show, painted on 2D canvases.
import { fitCandles } from '../market/coinbase';

const colors = ['#8AB4F8', '#81C995', '#FDD663', '#F28B82'];
const code = [
  [0, 'const agent = createAgent({'],
  [1, 'model: llm,'],
  [1, 'tools: [search, deploy],'],
  [0, '});'],
  [0, ''],
  [0, 'const plan = await agent.think(goal);'],
  [0, 'for (const step of plan) {'],
  [1, 'await agent.act(step);'],
  [0, '}'],
];
const total = code.reduce((n, [, line]) => n + line.length + 4, 0);

const clear = (ctx, color) => {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
};

export function drawCode(ctx, t) {
  clear(ctx, '#202124');
  ctx.font = '26px ui-monospace, monospace';
  let left = (t * 18) % (total + 60); // typed characters, then a short pause
  code.forEach(([indent, line], i) => {
    if (left <= 0) return;
    ctx.fillStyle = colors[i % 4];
    ctx.fillText(line.slice(0, Math.ceil(left)), 28 + indent * 32, 50 + i * 36);
    left -= line.length + 4;
  });
}

export function drawBars(ctx, t) {
  clear(ctx, '#202124');
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = colors[i % 4];
    ctx.fillRect(30, 30 + i * 36, 80 + Math.abs(Math.sin(t * 0.7 + i)) * 340, 14);
  }
}

export function drawMarket(ctx, candles) {
  clear(ctx, '#17181b');
  const { width, height } = ctx.canvas;
  const data = fitCandles(candles, height * 0.75);
  if (!data.length) {
    ctx.fillStyle = '#9AA0A6';
    ctx.font = '28px system-ui';
    ctx.fillText('Waiting for market data', 40, height / 2);
    return;
  }
  const step = width / data.length;
  data.forEach((c, i) => {
    ctx.fillStyle = c.close >= c.open ? '#34A853' : '#EA4335';
    const x = i * step + step / 2;
    ctx.fillRect(x - 1, height / 2 - c.high, 2, c.high - c.low);
    ctx.fillRect(x - step * 0.3, height / 2 - Math.max(c.open, c.close), step * 0.6, Math.max(Math.abs(c.close - c.open), 2));
  });
}

export function drawTitle(ctx, title, sub, color) {
  clear(ctx, color);
  ctx.fillStyle = color === '#FBBC04' ? '#202124' : '#FFFFFF';
  ctx.font = 'bold 46px system-ui';
  const words = title.split(' ');
  const lines = [''];
  words.forEach((word) => {
    const next = `${lines[lines.length - 1]} ${word}`.trim();
    if (ctx.measureText(next).width > ctx.canvas.width - 60 && lines[lines.length - 1]) lines.push(word);
    else lines[lines.length - 1] = next;
  });
  lines.forEach((line, i) => ctx.fillText(line, 30, 80 + i * 54));
  ctx.font = '28px system-ui';
  ctx.fillText(sub, 30, ctx.canvas.height - 34);
}
