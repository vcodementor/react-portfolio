// What the office monitors show, painted on 2D canvases.
import { logoShape } from '../data/logos';

const colors = ['#174EA6', '#0D652D', '#202124', '#A50E0E'];
// light tint and readable text for each brand color (docs/brand-guidelines.md)
const shades = {
  '#4285F4': ['#E8F0FE', '#174EA6'],
  '#1A73E8': ['#E8F0FE', '#174EA6'],
  '#EA4335': ['#FCE8E6', '#A50E0E'],
  '#FBBC04': ['#FEF7E0', '#202124'],
  '#34A853': ['#E6F4EA', '#0D652D'],
};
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
  clear(ctx, '#F8F9FA');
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
  clear(ctx, '#F8F9FA');
  for (let i = 0; i < 9; i += 1) {
    ctx.fillStyle = colors[i % 4];
    ctx.fillRect(30, 30 + i * 36, 80 + Math.abs(Math.sin(t * 0.7 + i)) * 340, 14);
  }
}

export function drawTitle(ctx, title, sub, color) {
  const [tint, ink] = shades[color] || ['#FFFFFF', '#202124'];
  clear(ctx, tint);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, ctx.canvas.width, 16);
  ctx.fillStyle = ink;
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

// an AI system: its name and its steps, joined in reading order
export function drawFlow(ctx, { title, color, steps }) {
  drawTitle(ctx, title, '', color);
  const at = (i) => [92 + (i % 3) * 164, 150 + Math.floor(i / 3) * 84];
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.beginPath();
  steps.forEach((_, i) => ctx.lineTo(...at(i)));
  ctx.stroke();
  ctx.font = 'bold 22px system-ui';
  ctx.textAlign = 'center';
  steps.forEach(([name], i) => {
    const [x, y] = at(i);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x - 74, y - 26, 148, 52);
    ctx.strokeRect(x - 74, y - 26, 148, 52);
    ctx.fillStyle = '#202124';
    ctx.fillText(name, x, y + 8);
  });
  ctx.textAlign = 'left';
}

// a wall of technology logos
export function drawLogos(ctx, names, columns = 8) {
  clear(ctx, '#FFFFFF');
  const cell = ctx.canvas.width / columns;
  names.forEach((name, i) => {
    const { paths, width, height, color } = logoShape(name);
    const scale = (cell * 0.56) / Math.max(width, height);
    ctx.save();
    ctx.translate((i % columns + 0.5) * cell - (width * scale) / 2, (Math.floor(i / columns) + 0.5) * cell - (height * scale) / 2);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    paths.forEach((d) => ctx.fill(new Path2D(d)));
    ctx.restore();
  });
}
