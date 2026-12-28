import gsap from 'gsap';
import { DURATION } from '../content/scenes';
import { stops } from './layout.json';

export const initialState = () => ({ walk: 0, doors: 0, shotReception: 0, shotManager: 0, sit: 0, greet: 0 });

// What happens at each scroll position. Times are screen heights of scrolling.
export function createTimeline(state) {
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power1.inOut' } });
  const change = (values, from, to) => tl.to(state, { ...values, duration: to - from }, from);
  change({ doors: 1 }, 0.5, 1.1);
  change({ walk: stops.reception }, 0.4, 2.2);
  change({ shotReception: 1 }, 2, 2.4);
  change({ shotReception: 0 }, 3, 3.3);
  change({ walk: stops.manager }, 3.1, 4.2);
  change({ shotManager: 1 }, 4, 4.4);
  change({ greet: 1 }, 4.1, 4.4);
  change({ sit: 1 }, 4.2, 4.5);
  tl.set({}, {}, DURATION); // time to read the last scene
  return tl;
}
