import { tiltAngles, tiltHandlers } from './tilt';

test('angles follow the pointer and stay within limits', () => {
  expect(tiltAngles(50, 50, 100, 100)).toEqual({ rx: 0, ry: 0 });
  expect(tiltAngles(100, 0, 100, 100)).toEqual({ rx: 6, ry: 6 });
  expect(tiltAngles(999, 999, 100, 100)).toEqual({ rx: -6, ry: 6 });
  expect(tiltAngles(1, 1, 0, 0)).toEqual({ rx: 0, ry: 0 });
});

test('mouse tilts, leaving resets, touch does nothing', () => {
  const el = document.createElement('div');
  el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 });
  tiltHandlers.onPointerMove({ pointerType: 'touch', currentTarget: el, clientX: 100, clientY: 0 });
  expect(el.style.transform).toBe('');
  tiltHandlers.onPointerMove({ pointerType: 'mouse', currentTarget: el, clientX: 100, clientY: 0 });
  expect(el.style.transform).toBe('perspective(800px) rotateX(6deg) rotateY(6deg)');
  tiltHandlers.onPointerLeave({ currentTarget: el });
  expect(el.style.transform).toBe('');
});
