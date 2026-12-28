import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { scenes, targetFor } from './content/scenes';
import Menu from './ui/Menu';
import Gate from './ui/Gate';
import Reception from './ui/Reception';
import Manager from './ui/Manager';

const World = lazy(() => import('./world/World.jsx'));

// the section around the middle of the screen; the first and last count at the ends of the page
const sectionInView = () => {
  if (window.scrollY < 10) return scenes[0].id;
  if (window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 10) return scenes.at(-1).id;
  return (scenes.findLast(({ id }) => document.getElementById(id).getBoundingClientRect().top <= window.innerHeight / 2) ?? scenes[0]).id;
};

export default function App() {
  const [visitor, setVisitor] = useState(null);
  const [here, setHere] = useState(scenes[0].id);

  const [world, setWorld] = useState('off'); // off, loading, ready or failed
  const driver = useRef(null);
  const restored = useRef({}); // the scene a reload returned to, until the visitor scrolls
  const keep = useRef(null); // the scene to stay in while the page changes its length

  useEffect(() => {
    // after a reload the page is short again, so the browser cannot restore the place itself
    const last = window.history.state?.scene;
    if (last && document.getElementById(last)) {
      document.getElementById(last).scrollIntoView({ behavior: 'instant' });
      restored.current = { id: last, y: window.scrollY };
    }
    setWorld('loading'); // the text never waits for the 3D
  }, []);
  useEffect(() => {
    if (world !== 'ready') return;
    window.history.scrollRestoration = 'manual';
    window.history.replaceState({ ...window.history.state, scene: here }, '');
  }, [world, here]);

  useEffect(() => {
    if (world === 'ready') return undefined; // the 3D reports its own scenes
    const onScroll = () => setHere(sectionInView());
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [world]);

  const go = (id, { walk = false } = {}) => {
    if (driver.current) driver.current.go(id, { walk });
    else document.getElementById(id).scrollIntoView();
  };

  const change = (next, nextDriver) => {
    const { id, y } = restored.current;
    const scene = world === 'ready' ? here : (y === window.scrollY && id) || sectionInView();
    keep.current = scene === scenes[0].id ? null : scene;
    driver.current = nextDriver;
    setWorld(next);
  };
  useLayoutEffect(() => {
    if (keep.current) go(keep.current);
    keep.current = null;
  }, [world]);

  const choose = (choice) => {
    setVisitor(choice);
    go(targetFor(choice), { walk: true });
  };

  const content = {
    gate: <Gate />,
    reception: <Reception visitor={visitor} onChoose={choose} />,
    manager: <Manager visitor={visitor} />,
  };
  return (
    <div className="site" data-mode={world === 'ready' ? 'world' : 'page'}>
      {(world === 'loading' || world === 'ready') && (
        <Suspense fallback={null}>
          <World onReady={(d) => change('ready', d)} onScene={(id) => driver.current && setHere(id)} onFail={() => change('failed', null)} onPick={(id) => go(id, { walk: true })} />
        </Suspense>
      )}
      <Menu here={here} onGo={go} visitor={visitor} onVisitor={setVisitor} />
      <main>
        {scenes.map(({ id, label, length }) => (
          <section key={id} id={id} aria-label={label} style={{ '--length': length }}>
            <div className="stage"><div className="panel">{content[id]}</div></div>
          </section>
        ))}
      </main>
    </div>
  );
}
