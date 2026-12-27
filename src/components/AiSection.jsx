import { architectures } from '../data/architectures';
import { aiSkills, trending } from '../data/ai';
import { languages, layers, extras } from '../data/stack';
import AgentFlow from './AgentFlow';
import BlogsSection from './BlogsSection';
import Skill from './Skill';
import { tone } from './ui';

const tabs = [['skills', 'All skills'], ['flows', 'AI systems'], ['blogs', 'Blogs']];
// around the middle of the map, in percent
const spots = [[20, 14], [80, 14], [16, 50], [84, 50], [20, 86], [80, 86]];

const Flows = ({ darkMode, current, onPick }) => {
  const t = tone(darkMode);
  const at = architectures[current];
  const linked = (id) => at.links.includes(id);
  return (
    <>
      <div className="relative mt-5 h-64">
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          {architectures.map((a, i) => (
            <line key={a.id} x1="50" y1="50" x2={spots[i][0]} y2={spots[i][1]} stroke={a.color} vectorEffect="non-scaling-stroke"
              strokeWidth={i === current || linked(a.id) ? 4 : 1.5} strokeDasharray="6 8" className="flow-line" />
          ))}
        </svg>
        <span className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gblue-strong text-center text-sm font-bold text-white shadow-lg">Your AI product</span>
        {architectures.map((a, i) => (
          <button key={a.id} type="button" aria-pressed={i === current} onClick={() => onPick({ flow: i })}
            className={`absolute min-h-[44px] w-[7.5rem] -translate-x-1/2 -translate-y-1/2 rounded-2xl border-2 px-2 py-1.5 text-sm font-bold text-ink shadow-md ${i === current ? 'bg-gblue-soft' : 'bg-paper'}`}
            style={{ left: `${spots[i][0]}%`, top: `${spots[i][1]}%`, borderColor: a.color }}>
            {a.title}
          </button>
        ))}
      </div>
      <h3 className="mt-6 border-l-8 pl-4 text-2xl font-bold" style={{ borderLeftColor: at.color }}>{at.title}</h3>
      <p className={`mt-2 ${t.muted}`}>{at.text}</p>
      <div className="mt-4"><AgentFlow title={at.title} steps={at.steps} color={at.color} /></div>
      <ol className="mt-4 grid gap-3">
        {at.steps.map(([name, text], i) => (
          <li key={name}><strong>{i + 1}. {name}.</strong> <span className={t.muted}>{text}</span></li>
        ))}
      </ol>
      <h4 className="mt-6 font-bold">Tools</h4>
      <ul className="mt-2 flex flex-wrap gap-2">{at.tools.map((name) => <Skill key={name} name={name} />)}</ul>
      <h4 className="mt-6 font-bold">Works together with</h4>
      <div className="mt-2 flex flex-wrap gap-2">
        {architectures.map((a, i) => linked(a.id) && (
          <button key={a.id} type="button" onClick={() => onPick({ flow: i })} className={`min-h-[44px] rounded-full border-2 px-4 font-bold ${t.accent}`} style={{ borderColor: a.color }}>
            {a.title}<span className="sr-only"> details</span>
          </button>
        ))}
      </div>
    </>
  );
};

const Skills = ({ darkMode }) => [languages, ...aiSkills, ...layers, ...extras].map((group) => (
  <div key={group.title} className="mt-4 rounded-3xl border-2 p-4" style={{ borderColor: group.color, backgroundColor: `${group.color}14` }}>
    <h3 className="border-l-8 pl-3 text-xl font-bold" style={{ borderLeftColor: group.color }}>{group.title}</h3>
    {group.text && <p className={`mt-1 ${tone(darkMode).muted}`}>{group.text}</p>}
    <ul className="mt-3 flex flex-wrap gap-2">{group.skills.map((name) => <Skill key={name} name={name} />)}</ul>
  </div>
));

const Concept = ({ darkMode, at, onPick }) => {
  const t = tone(darkMode);
  const [name, text, color, points] = trending[at];
  return (
    <article className="mt-5">
      <button type="button" onClick={() => onPick(null)} className={`min-h-[44px] font-bold ${t.accent}`}>← All concepts</button>
      <h3 className="mt-2 border-l-8 pl-4 text-2xl font-bold" style={{ borderLeftColor: color }}>{name}</h3>
      <p className="mt-3 text-lg">{text}</p>
      <h4 className="mt-5 font-bold">In practice</h4>
      <ul className={`mt-2 list-disc space-y-2 pl-5 ${t.muted}`}>{points.map((point) => <li key={point}>{point}</li>)}</ul>
      <button type="button" onClick={() => onPick({ concept: (at + 1) % trending.length })}
        className="mt-6 min-h-[44px] rounded-full border-2 px-4 font-bold" style={{ borderColor: color }}>
        Next: {trending[(at + 1) % trending.length][0]}
      </button>
    </article>
  );
};

const AiSection = ({ darkMode, pick, onPick }) => {
  const t = tone(darkMode);
  const concept = pick?.concept;
  const tab = pick?.tab || (pick?.flow === undefined ? 'skills' : 'flows'); // a wall screen picks a flow
  return (
    <section id="ai" className="py-24">
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">AI Skills</h2>
      <p className={`mt-2 text-lg ${t.muted}`}>How AI systems work, how they connect, and every tool I use.</p>
      {concept !== undefined ? <Concept darkMode={darkMode} at={concept} onPick={onPick} /> : (
        <>
      {tab === 'skills' && (
        <>
          <h3 className="mt-5 text-xl font-bold">Trending now</h3>
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {trending.map(([name, , color], i) => (
              <li key={name} style={{ animationDelay: `${i * 80}ms` }} className="skill-chip">
                <button type="button" onClick={() => onPick({ concept: i })} style={{ borderColor: color }}
                  className="min-h-[44px] w-full rounded-2xl border-2 bg-paper px-3 py-2 text-left font-bold text-ink shadow-md">
                  {name}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className={`mt-6 grid grid-cols-3 gap-1 rounded-full p-1 ${darkMode ? 'bg-ink-muted/20' : 'bg-paper-surface'}`}>
        {tabs.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => onPick({ tab: id })}
            className={`min-h-[44px] rounded-full px-2 text-sm font-bold ${tab === id ? 'bg-gblue-strong text-white' : ''}`}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'flows' && <Flows darkMode={darkMode} current={pick?.flow || 0} onPick={onPick} />}
      {tab === 'skills' && <Skills darkMode={darkMode} />}
      {tab === 'blogs' && <BlogsSection darkMode={darkMode} />}
        </>
      )}
    </section>
  );
};

export default AiSection;
