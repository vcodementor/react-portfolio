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

// a wall of technology logos
export function drawLogos(ctx, names, columns = 8) {
  clear(ctx, '#FFFFFF');
  const cell = ctx.canvas.width / columns;
  const top = 120; // room for the heading
  ctx.fillStyle = '#202124';
  ctx.font = 'bold 60px system-ui';
  ctx.fillText('Skills and tools', 30, 80);
  const row = (ctx.canvas.height - top) / Math.ceil(names.length / columns);
  names.forEach((name, i) => {
    const { paths, width, height, color } = logoShape(name);
    const scale = (Math.min(cell, row) * 0.6) / Math.max(width, height);
    ctx.save();
    ctx.translate((i % columns + 0.5) * cell - (width * scale) / 2, top + (Math.floor(i / columns) + 0.5) * row - (height * scale) / 2);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    paths.forEach((d) => ctx.fill(new Path2D(d)));
    ctx.restore();
  });
}

// one trending idea: its name, large enough to read from the doorway
export function drawConcept(ctx, name, color) {
  const [tint, ink] = shades[color];
  const { width, height } = ctx.canvas;
  clear(ctx, tint);
  ctx.strokeStyle = color;
  ctx.lineWidth = 16;
  ctx.strokeRect(8, 8, width - 16, height - 16);
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 76px system-ui';
  ctx.fillText(name, width / 2, height / 2 + 26, width - 48);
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
    const half = 135;
    ctx.fillRect(x - half - grow, y - 48 - grow, (half + grow) * 2, 96 + grow * 2);
    ctx.fillStyle = i === lit && i % 4 !== 2 ? '#FFFFFF' : '#202124';
    ctx.fillText(name, x, y + 14, half * 2 - 20);
  });
  ctx.textAlign = 'left';
}

// a team member's profile card: initial, name, role and what they do
export function drawProfile(ctx, { name, role, text, color }) {
  const [tint, ink] = shades[color];
  const { width, height } = ctx.canvas;
  clear(ctx, tint);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, width, 14);
  dot(ctx, 74, 84, 48, color);
  ctx.textAlign = 'center';
  ctx.fillStyle = color === '#FBBC04' ? '#202124' : '#FFFFFF';
  ctx.font = 'bold 52px system-ui';
  ctx.fillText(name[0], 74, 102);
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
