import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { DURATION, sceneAt, scenes } from '../content/scenes';
import { createTimeline } from './timeline';

gsap.registerPlugin(ScrollTrigger);

export const restScroll = (id, scrollable) => (scrollable * scenes.find((s) => s.id === id).rest) / DURATION;

const inOut = (t) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2);

// Connects the page's scroll to the timeline, and moves the page to a scene on request.
export function createDriver({ main, state, reduced, fade, onScene }) {
  const timeline = createTimeline(state);
  let scene = scenes[0].id;
  const report = ({ progress }) => {
    const next = sceneAt(progress * DURATION);
    if (next.id === scene) return;
    scene = next.id;
    onScene(scene);
    if (reduced) fade(() => timeline.time(next.rest));
  };
  const trigger = ScrollTrigger.create({
    trigger: main,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: report,
    onRefresh: report,
    ...(reduced ? {} : { animation: timeline, scrub: 0.5 }),
  });

  let lenis;
  const tick = (time) => lenis.raf(time * 1000);
  if (!reduced) {
    lenis = new Lenis({ autoRaf: false, allowNestedScroll: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
  }
  // the page gets its length after the 3D is ready
  const observer = new ResizeObserver(() => ScrollTrigger.refresh());
  observer.observe(main);

  return {
    go(id, { walk = false } = {}) {
      ScrollTrigger.refresh();
      const top = restScroll(id, trigger.end - trigger.start);
      if (reduced) {
        window.scrollTo({ top, behavior: 'instant' });
        return;
      }
      lenis.resize();
      if (walk) {
        lenis.scrollTo(top, { duration: 4, easing: inOut });
        return;
      }
      fade(() => {
        lenis.scrollTo(top, { immediate: true, force: true });
        trigger.update();
        trigger.getTween()?.progress(1); // do not run through the building
      });
    },
    destroy() {
      observer.disconnect();
      gsap.ticker.remove(tick);
      lenis?.destroy();
      trigger.kill();
      timeline.kill();
    },
  };
}
