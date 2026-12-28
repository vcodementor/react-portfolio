import { useEffect, useState } from 'react';
import { scenes, targetFor } from './content/scenes';
import Menu from './ui/Menu';
import Gate from './ui/Gate';
import Reception from './ui/Reception';
import Manager from './ui/Manager';

// the section around the middle of the screen
const sectionInView = () => (window.scrollY < 10 ? scenes[0] : scenes.findLast(({ id }) =>
  document.getElementById(id).getBoundingClientRect().top <= window.innerHeight / 2) ?? scenes[0]).id;

export default function App() {
  const [visitor, setVisitor] = useState(null);
  const [here, setHere] = useState(scenes[0].id);

  useEffect(() => {
    const onScroll = () => setHere(sectionInView());
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (id) => document.getElementById(id).scrollIntoView();
  const choose = (choice) => {
    setVisitor(choice);
    go(targetFor(choice));
  };

  const content = {
    gate: <Gate />,
    reception: <Reception visitor={visitor} onChoose={choose} />,
    manager: <Manager visitor={visitor} />,
  };
  return (
    <div className="site" data-mode="page">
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
