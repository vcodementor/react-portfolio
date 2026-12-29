// What the office monitors show, painted on 2D canvases.
import { logoShape } from '../data/logos';

// light tint and readable text for each brand color (docs/brand-guidelines.md)
const shades = {
  '#4285F4': ['#E8F0FE', '#174EA6'],
  '#1A73E8': ['#E8F0FE', '#174EA6'],
  '#EA4335': ['#FCE8E6', '#A50E0E'],
  '#FBBC04': ['#FEF7E0', '#202124'],
  '#34A853': ['#E6F4EA', '#0D652D'],
};
const clear = (ctx, color) => {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
};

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

const GREY = '#5F6368';
const board = (ctx, title) => {
  clear(ctx, '#FFFFFF');
  ctx.fillStyle = GREY;
  ctx.font = '500 52px system-ui';
  ctx.fillText(title, 56, 92);
};

// tools with their names, in two columns
export function drawTools(ctx, names) {
  board(ctx, 'Tools');
  const { width, height } = ctx.canvas;
  const rows = Math.ceil(names.length / 2);
  const row = (height - 170) / rows;
  names.forEach((name, i) => {
    const x = 56 + Math.floor(i / rows) * (width / 2);
    const y = 140 + (i % rows + 0.5) * row;
    const { paths, width: w, height: h, color } = logoShape(name);
    const scale = 72 / Math.max(w, h);
    ctx.save();
    ctx.translate(x + 36 - (w * scale) / 2, y - (h * scale) / 2);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    paths.forEach((d) => ctx.fill(new Path2D(d)));
    ctx.restore();
    ctx.fillStyle = '#202124';
    ctx.font = '500 54px system-ui';
    ctx.fillText(name, x + 100, y + 19, width / 2 - 170);
  });
}

// Where the six systems hang on the drawing, from its middle in floor units: same places in assets-src/office.py.
export const mapSpots = [[-1.45, 1.05], [1.45, 1.05], [-1.5, 0], [1.5, 0], [-1.45, -1.05], [1.45, -1.05]];

// One AI product and its systems. Grey lines join the systems that work with each other.
export function drawMap(ctx, systems) {
  const { width, height } = ctx.canvas;
  clear(ctx, '#FFFFFF');
  const unit = width / 4.7;
  const at = (i) => [width / 2 + mapSpots[i][0] * unit, height / 2 - mapSpots[i][1] * unit];
  const join = (from, to, color, thick) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = thick;
    ctx.beginPath();
    ctx.lineTo(...from);
    ctx.lineTo(...to);
    ctx.stroke();
  };
  systems.forEach(({ links }, i) => links.forEach((id) => join(at(i), at(systems.findIndex((s) => s.id === id)), '#DADCE0', 5)));
  systems.forEach((_, i) => join([width / 2, height / 2], at(i), '#1A73E8', 9));
  dot(ctx, width / 2, height / 2, 0.58 * unit, '#1A73E8');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 68px system-ui';
  ctx.fillText('Your AI', width / 2, height / 2 - 12);
  ctx.fillText('product', width / 2, height / 2 + 62);
  ctx.textAlign = 'left';
}

export function drawSystem(ctx, name) {
  const { width, height } = ctx.canvas;
  clear(ctx, '#FFFFFF');
  ctx.strokeStyle = '#1A73E8';
  ctx.lineWidth = 9;
  ctx.strokeRect(4.5, 4.5, width - 9, height - 9);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#202124';
  ctx.font = '600 66px system-ui';
  ctx.fillText(name, width / 2, height / 2 + 23, width - 40);
  ctx.textAlign = 'left';
}

export const drawBoard = board;

// one line of the concept list
export function drawRow(ctx, name) {
  const { width, height } = ctx.canvas;
  clear(ctx, '#FFFFFF');
  ctx.fillStyle = '#DADCE0';
  ctx.fillRect(0, 0, width, 3);
  ctx.fillStyle = '#202124';
  ctx.font = '500 58px system-ui';
  ctx.fillText(name, 0, height / 2 + 21, width);
}

export function drawBlog(ctx) {
  const { width, height } = ctx.canvas;
  clear(ctx, '#FFFFFF');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#174EA6';
  ctx.font = '600 74px system-ui';
  ctx.fillText('My blog', width / 2, height / 2 + 26);
  ctx.textAlign = 'left';
}

const brand = ['#4285F4', '#EA4335', '#FBBC04', '#34A853'];
const dot = (ctx, x, y, r, color) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
};

// "Available for hire", with a signal that keeps pulsing
export function drawHire(ctx, t) {
  const { width, height } = ctx.canvas;
  clear(ctx, '#202124');
  const pulse = (t % 2) / 2;
  ctx.globalAlpha = 1 - pulse;
  dot(ctx, width / 2, 180, 40 + pulse * 100, '#34A853');
  ctx.globalAlpha = 1;
  dot(ctx, width / 2, 180, 40, '#34A853');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 84px system-ui';
  ctx.fillText('Available for hire', width / 2, 420);
  ctx.fillStyle = '#AECBFA';
  ctx.font = '48px system-ui';
  ctx.fillText('Full Stack AI Developer', width / 2, 500);
  brand.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect(width / 2 - 250 + i * 130, height - 80, 110, 16);
  });
  ctx.textAlign = 'left';
}

// how the work goes round; the light moves one stage a second
export function drawLoop(ctx, t, title, stages) {
  const { width, height } = ctx.canvas;
  clear(ctx, '#FFFFFF');
  ctx.fillStyle = '#202124';
  ctx.font = 'bold 60px system-ui';
  ctx.fillText(title, 30, 80);
  const lit = Math.floor(t) % stages.length;
  const at = (i) => {
    const a = (i / stages.length) * Math.PI * 2 - Math.PI / 2;
    return [width / 2 + Math.cos(a) * 340, height / 2 + 55 + Math.sin(a) * 210];
  };
  ctx.strokeStyle = '#DADCE0';
  ctx.lineWidth = 10;
  ctx.beginPath();
  for (let i = 0; i < stages.length + 1; i += 1) ctx.lineTo(...at(i));
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = 'bold 40px system-ui';
  stages.forEach((name, i) => {
    const [x, y] = at(i);
    const grow = i === lit ? 12 : 0;
    ctx.fillStyle = i === lit ? brand[i % 4] : '#F1F3F4';
    const half = stages.length > 5 ? 108 : 135;
    ctx.fillRect(x - half - grow, y - 48 - grow, (half + grow) * 2, 96 + grow * 2);
    ctx.fillStyle = i === lit && i % 4 !== 2 ? '#FFFFFF' : '#202124';
    ctx.fillText(name, x, y + 14, half * 2 - 20);
  });
  ctx.textAlign = 'left';
}

// a team member's profile card: place in the process, name, role and what they do
export function drawProfile(ctx, { number, name, role, text, color }) {
  const [tint, ink] = shades[color];
  const { width, height } = ctx.canvas;
  clear(ctx, tint);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, width, 14);
  dot(ctx, 74, 84, 48, color);
  ctx.textAlign = 'center';
  ctx.fillStyle = color === '#FBBC04' ? '#202124' : '#FFFFFF';
  ctx.font = 'bold 52px system-ui';
  ctx.fillText(number, 74, 102);
  ctx.textAlign = 'left';
  ctx.fillStyle = ink;
  ctx.font = 'bold 40px system-ui';
  ctx.fillText(name, 144, 78, width - 160);
  ctx.font = '24px system-ui';
  ctx.fillText(role, 144, 116, width - 160);
  ctx.fillStyle = '#202124';
  const lines = [''];
  text.split(' ').forEach((word) => {
    const next = `${lines[lines.length - 1]} ${word}`.trim();
    if (ctx.measureText(next).width > width - 48 && lines[lines.length - 1]) lines.push(word);
    else lines[lines.length - 1] = next;
  });
  lines.forEach((line, i) => ctx.fillText(line, 24, height - 62 + i * 30));
}

// the sign over the street door
export function drawFront(ctx) {
  const { width, height } = ctx.canvas;
  clear(ctx, '#202124');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 190px system-ui';
  ctx.fillText('Vivek Patel', width / 2, 205);
  ctx.fillStyle = '#AECBFA';
  ctx.font = '78px system-ui';
  ctx.fillText('AI office', width / 2, 315);
  brand.forEach((color, i) => {
    ctx.fillStyle = color;
    ctx.fillRect((width / 4) * i, height - 22, width / 4, 22);
  });
  ctx.textAlign = 'left';
}

// the sky from the street, light at the horizon
export function drawSky(ctx, dark) {
  const { width, height } = ctx.canvas;
  const fade = ctx.createLinearGradient(0, 0, 0, height);
  (dark ? ['#050A18', '#0E1833', '#33446F'] : ['#5FA3EC', '#A9D0F7', '#F1F7FD'])
    .forEach((color, i) => fade.addColorStop([0.1, 0.34, 0.51][i], color));
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, width, height);
}

// the name on a desk with what they do, on the member's colour so it stands out
export function drawName(ctx, name, role, color) {
  const { width, height } = ctx.canvas;
  clear(ctx, color);
  ctx.fillStyle = color === '#FBBC04' ? '#202124' : '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.font = 'bold 120px system-ui';
  ctx.fillText(name, width / 2, height / 2, width - 48);
  ctx.font = '66px system-ui';
  ctx.fillText(role, width / 2, height - 54, width - 48);
  ctx.textAlign = 'left';
}
