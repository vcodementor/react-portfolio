import { layers, extras } from '../data/stack';
import Reveal from '../hooks/Reveal';
import { tone } from './ui';

const StackSection = ({ darkMode }) => {
  const t = tone(darkMode, 'green');
  return (
    <section id="stack" className="py-24">
      <h2 className="max-w-md text-4xl font-bold tracking-tight sm:text-5xl">One developer, the whole stack</h2>
      <p className={`mt-3 max-w-md text-lg ${t.muted}`}>Everything around the model, from the screen down to the cloud.</p>
      {layers.map((layer) => (
        <article key={layer.id} data-layer className="flex min-h-[70vh] items-center">
          <Reveal className="w-full max-w-md">
            <div className={`${t.panel} border-l-8 p-7`} style={{ borderLeftColor: layer.color }}>
              <h3 className="text-2xl font-bold">{layer.title}</h3>
              <p className={`mt-2 ${t.muted}`}>{layer.text}</p>
              <ul className="mt-5 pop flex flex-wrap gap-2">
                {layer.skills.map((skill) => <li key={skill} className={t.chip}>{skill}</li>)}
              </ul>
            </div>
          </Reveal>
        </article>
      ))}
      <div className="grid gap-5">
        {extras.map((group) => (
          <Reveal key={group.title}>
            <div className={`${t.panel} h-full p-7`}>
              <h3 className="text-xl font-bold">{group.title}</h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.skills.map((skill) => <li key={skill} className={t.chip}>{skill}</li>)}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

export default StackSection;
