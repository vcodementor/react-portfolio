import { aiSkills } from '../data/ai';
import AgentFlow from './AgentFlow';
import { tiltHandlers } from '../three/tilt';
import Reveal from '../hooks/Reveal';
import { tone } from './ui';

const AiSection = ({ darkMode }) => {
  const t = tone(darkMode, 'red');
  return (
    <section id="ai" className="py-24">
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">AI engineering</h2>
      <p className={`mt-3 text-lg ${t.muted}`}>From a prompt that works once to a product that keeps working.</p>
      <Reveal className="mt-10">
        <div className={`${t.panel} p-6`}>
          <AgentFlow />
        </div>
      </Reveal>
      <div className="mt-6 grid gap-6">
        {aiSkills.map((group) => (
          <Reveal key={group.title}>
            <div {...tiltHandlers} className={`${t.panel} border-l-8 p-7 transition-transform duration-200`} style={{ borderLeftColor: group.color }}>
              <h3 className="text-2xl font-bold">{group.title}</h3>
              <p className={`mt-2 ${t.muted}`}>{group.text}</p>
              <ul className="pop mt-5 flex flex-wrap gap-2">
                {group.skills.map((skill) => <li key={skill} className={t.chip}>{skill}</li>)}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

export default AiSection;
