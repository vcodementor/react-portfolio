import { useEffect, useRef, useState } from 'react';
import { Mail } from 'lucide-react';
import { discoveries } from '../office/picks';
import { tone } from './ui';

const REACH = 36; // how far the thumb moves the knob, in pixels

// For touch: up and down walk, left and right turn. `stick` is read by the 3D office on every frame.
const Joystick = ({ stick, darkMode, panelOpen }) => {
  const [knob, setKnob] = useState([0, 0]);
  const from = useRef(null);
  const push = (x, y) => {
    const far = Math.max(1, Math.hypot(x, y) / REACH);
    setKnob([x / far, y / far]);
    stick.current = { x: x / far / REACH, y: -y / far / REACH };
  };
  const release = () => {
    from.current = null;
    push(0, 0);
  };
  useEffect(() => () => { stick.current = { x: 0, y: 0 }; }, [stick]);
  return (
    <div
      data-ui
      aria-hidden="true"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        from.current = [e.clientX, e.clientY];
      }}
      onPointerMove={(e) => from.current && push(e.clientX - from.current[0], e.clientY - from.current[1])}
      onPointerUp={release}
      onPointerCancel={release}
      className={`fixed left-4 z-30 hidden h-24 w-24 touch-none select-none place-items-center rounded-full border motion-reduce:!hidden [@media(pointer:coarse)]:grid ${
        panelOpen ? 'bottom-[calc(52vh+5rem)] lg:bottom-20' : 'bottom-36 lg:bottom-20'} ${darkMode ? 'border-ink-muted/40 bg-ink/60' : 'border-paper-muted/30 bg-paper/70'}`}
    >
      <span className="h-10 w-10 rounded-full bg-gblue-strong" style={{ transform: `translate(${knob[0]}px, ${knob[1]}px)` }} />
    </div>
  );
};

// How much of the office a visitor has seen, how to move, and an invitation at the end.
const Explore = ({ darkMode, found, stick, panelOpen }) => {
  const t = tone(darkMode);
  const all = found >= discoveries.size;
  return (
    <>
      <div data-ui className={`fixed rounded-xl px-4 py-2 text-sm font-medium lg:bottom-6 lg:left-6 lg:right-auto lg:top-auto lg:z-30 ${all ? 'left-3 top-16 z-30' : 'right-[3.75rem] top-2.5 z-[60] sm:right-[4.75rem]'} ${darkMode ? 'bg-ink/90 text-ink-text' : 'bg-paper/90 text-ink'}`}>
        <p className="tabular-nums">{all ? 'You know my office' : <>{found} of {discoveries.size}<span className="sr-only lg:not-sr-only"> discovered</span></>}</p>
        {all
          ? <a href="mailto:vcodementor@gmail.com" className={`flex min-h-[44px] items-center gap-2 ${t.accent}`}><Mail aria-hidden="true" size={16} strokeWidth={1.5} /> Let's talk</a>
          : <p className={`hidden font-normal motion-reduce:!hidden lg:block ${t.muted}`}>Scroll for the tour, or walk with W A S D</p>}
      </div>
      <Joystick stick={stick} darkMode={darkMode} panelOpen={panelOpen} />
    </>
  );
};

export default Explore;
