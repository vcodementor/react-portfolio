import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { scenes, targetFor } from './content/scenes';
import Menu from './ui/Menu';
import Gate from './ui/Gate';
import Reception from './ui/Reception';
import Manager from './ui/Manager';

const World = lazy(() => import('./world/World.jsx'));

// the section around the middle of the screen
const sectionInView = () => (window.scrollY < 10 ? scenes[0] : scenes.findLast(({ id }) =>
  document.getElementById(id).getBoundingClientRect().top <= window.innerHeight / 2) ?? scenes[0]).id;

export default function App() {
  const [visitor, setVisitor] = useState(null);
  const [here, setHere] = useState(scenes[0].id);

  const [world, setWorld] = useState('off'); // off, loading, ready or failed
  const driver = useRef(null);
  const keep = useRef(null); // the scene to stay in while the page changes its length

  useEffect(() => setWorld('loading'), []); // the text never waits for the 3D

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
    const scene = world === 'ready' ? here : sectionInView();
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
          <World onReady={(d) => change('ready', d)} onScene={(id) => driver.current && setHere(id)} onFail={() => change('failed', null)} />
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
