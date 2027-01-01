export function tiltAngles(x, y, width, height, max = 6) {
  if (!width || !height) return { rx: 0, ry: 0 };
  const clamp = (v) => Math.max(-max, Math.min(max, v));
  // `|| 0` turns -0 into 0
  return {
    rx: clamp((0.5 - y / height) * 2 * max) || 0,
    ry: clamp((x / width - 0.5) * 2 * max) || 0,
  };
}

export const tiltHandlers = {
  onPointerMove({ pointerType, currentTarget, clientX, clientY }) {
    if (pointerType === 'touch' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const { left, top, width, height } = currentTarget.getBoundingClientRect();
    const { rx, ry } = tiltAngles(clientX - left, clientY - top, width, height);
    currentTarget.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  },
  onPointerLeave({ currentTarget }) {
    currentTarget.style.transform = '';
  },
};
