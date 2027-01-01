import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// A list of stops. In the side panel its line draws from stop to stop as they scroll into view.
export const Route = ({ as: List = 'ol', className, children }) => {
  const list = useRef(null);
  useLayoutEffect(() => {
    const scroller = list.current.closest('aside .overflow-y-auto');
    if (!scroller) return undefined; // the page without 3D stays still
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const lines = list.current.querySelectorAll('[data-line]');
      gsap.set(lines, { scaleY: 0, transformOrigin: 'top' });
      ScrollTrigger.batch(lines, {
        scroller,
        start: 'top 90%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { scaleY: 1, duration: 0.4, ease: 'power2.out', stagger: 0.12 }),
      });
    });
    return () => mm.revert();
  }, []);
  return <List ref={list} className={className}>{children}</List>;
};

// One stop on a route: a dot or a numbered circle on the line, and what happens there.
const Stop = ({ number, color, last, darkMode, children }) => (
  <li className="group relative grid grid-cols-[2rem_1fr] gap-x-4 pb-8 last:pb-0">
    {!last && <span data-line aria-hidden="true" className={`absolute bottom-0 left-4 top-0 w-px ${darkMode ? 'bg-ink-muted/30' : 'bg-paper-muted/25'}`} />}
    <span
      className={`relative grid h-8 w-8 place-items-center justify-self-center rounded-full text-sm font-medium tabular-nums ${number ? `border-2 ${darkMode ? 'bg-ink' : 'bg-paper'}` : ''}`}
      style={number ? { borderColor: color } : undefined}
    >
      {number || <span aria-hidden="true" className={`h-3 w-3 rounded-full ${darkMode ? 'bg-ink-text' : 'bg-ink'}`} />}
    </span>
    <div className="min-w-0 pt-1">{children}</div>
  </li>
);

export default Stop;
