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
  let place = 0; // how far through the page the visitor is, 0 to 1
  let height = 0;
  const report = ({ progress }) => {
    // GSAP measures a resized page before the observer below does; that is not the visitor moving
    if (main.offsetHeight === height) place = progress;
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
  const jump = (top) => {
    if (lenis) {
      lenis.resize();
      lenis.scrollTo(top, { immediate: true, force: true });
    } else window.scrollTo({ top, behavior: 'instant' });
    trigger.update();
    trigger.getTween()?.progress(1); // do not run through the building
  };
  // The page gets its length once the 3D is ready: only measure again. A later change is a
  // rotated or resized screen: also return to the same place in the walk.
  let long = false;
  const observer = new ResizeObserver(() => {
    ScrollTrigger.refresh();
    height = main.offsetHeight;
    if (long) jump(place * (trigger.end - trigger.start));
    else report(trigger);
    long = Boolean(main.closest('[data-mode="world"]'));
  });
  observer.observe(main);

  return {
    go(id, { walk = false } = {}) {
      ScrollTrigger.refresh();
      const top = restScroll(id, trigger.end - trigger.start);
      if (walk && lenis) {
        lenis.resize();
        lenis.scrollTo(top, { duration: 4, easing: inOut });
      } else if (reduced) jump(top); // the scene change fades by itself
      else fade(() => jump(top));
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
