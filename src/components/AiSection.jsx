import { ArrowLeft, ArrowRight } from 'lucide-react';
import { architectures } from '../data/architectures';
import { aiSkills, trending } from '../data/ai';
import { languages, layers, extras } from '../data/stack';
import { logos } from '../data/logos';
import BlogsSection from './BlogsSection';
import Stop, { Route } from './Stop';
import { tone } from './ui';

const tabs = [['skills', 'Skills'], ['flows', 'AI systems'], ['concepts', 'Concepts'], ['blogs', 'Blog']];
const BLUE = '#1A73E8';
const focus = 'outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-gblue';
const line = (dark) => (dark ? 'border-ink-muted/25' : 'border-paper-muted/20');

// Tools with a logo in two columns, the rest as one sentence.
const Tools = ({ names, darkMode }) => {
  const rest = names.filter((name) => !logos[name]);
  return (
    <>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
        {names.filter((name) => logos[name]).map((name) => {
          const [Icon, color] = logos[name];
          return (
            <li key={name} className="flex min-w-0 items-center gap-2 text-sm">
              {/* the tile stays white so every logo keeps its own color */}
              <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-paper"><Icon size={20} color={color} /></span>
              {name}
            </li>
          );
        })}
      </ul>
      {rest.length > 0 && (
        <p className={`mt-3 text-sm ${tone(darkMode).muted}`}>
          {rest.length < names.length && 'Also: '}{rest.join(', ')}
        </p>
      )}
    </>
  );
};

const Skills = ({ darkMode }) => [languages, ...aiSkills, ...layers, ...extras].map((group, i) => (
  <div key={group.title} className={`mt-6 ${i ? `border-t pt-6 ${line(darkMode)}` : ''}`}>
    <h3 className="font-medium">{group.title}</h3>
    {group.text && <p className={`mt-1 text-sm ${tone(darkMode).muted}`}>{group.text}</p>}
    <Tools names={group.skills} darkMode={darkMode} />
  </div>
));

// One AI system: what it is, its steps on a route, its tools and the systems it works with.
const Flows = ({ darkMode, current, onPick }) => {
  const t = tone(darkMode);
  const at = architectures[current];
  return (
    <>
      <ul className="mt-6 grid grid-cols-2 gap-2">
        {architectures.map((a, i) => (
          <li key={a.id}>
            <button type="button" aria-pressed={i === current} onClick={() => onPick({ flow: i })}
              className={`min-h-[44px] w-full rounded-xl border px-3 text-left text-sm font-medium transition-colors ${focus} ${
                i === current ? `border-gblue-strong ${darkMode ? 'bg-gblue/20' : 'bg-gblue/10'}` : `${line(darkMode)} hover:border-gblue`}`}>
              {a.title}
            </button>
          </li>
        ))}
      </ul>
      <h3 className="mt-8 text-xl font-medium">{at.title}</h3>
      <p className={`mt-1 text-sm ${t.muted}`}>{at.text}</p>
      <Route key={at.id} className="mt-6">
        {at.steps.map(([name, text], i) => (
          <Stop key={name} number={i + 1} color={BLUE} last={i === at.steps.length - 1} darkMode={darkMode}>
            <h4 className="font-medium">{name}</h4>
            <p className={`mt-1 text-sm ${t.muted}`}>{text}</p>
          </Stop>
        ))}
      </Route>
      <h4 className="mt-8 font-medium">Tools</h4>
      <Tools names={at.tools} darkMode={darkMode} />
      <h4 className="mt-8 font-medium">Works with</h4>
      <div className="mt-1 flex flex-wrap gap-x-6">
        {architectures.map((a, i) => at.links.includes(a.id) && (
          <button key={a.id} type="button" onClick={() => onPick({ flow: i })} className={`min-h-[44px] text-sm font-medium underline-offset-4 hover:underline ${focus} ${t.accent}`}>
            {a.title}<span className="sr-only"> details</span>
          </button>
        ))}
      </div>
    </>
  );
};

const Concepts = ({ darkMode, onPick }) => (
  <>
    <p className={`mt-6 text-sm ${tone(darkMode).muted}`}>The parts around the model that make AI dependable</p>
    <ul className="mt-2">
      {trending.map(([name, text], i) => (
        <li key={name} className={`relative border-b py-4 last:border-b-0 ${line(darkMode)}`}>
          <h3 className="font-medium">
            <button type="button" onClick={() => onPick({ concept: i })} className={`text-left underline-offset-4 after:absolute after:inset-0 hover:underline ${focus}`}>{name}</button>
          </h3>
          <p className={`mt-1 text-sm ${tone(darkMode).muted}`}>{text}</p>
        </li>
      ))}
    </ul>
  </>
);

const Concept = ({ darkMode, at, onPick }) => {
  const t = tone(darkMode);
  const [name, text, , points, here] = trending[at];
  const next = (at + 1) % trending.length;
  const link = `inline-flex min-h-[44px] items-center gap-2 font-medium ${focus} ${t.accent}`;
  return (
    <article className="mt-4">
      <button type="button" onClick={() => onPick({ tab: 'concepts' })} className={link}><ArrowLeft aria-hidden="true" size={16} strokeWidth={1.5} /> All concepts</button>
      <h3 className="mt-2 text-xl font-medium">{name}</h3>
      <p className="mt-1">{text}</p>
      <h4 className="mt-6 font-medium">In practice</h4>
      <ul className={`mt-2 grid list-disc gap-2 pl-4 text-sm ${t.muted}`}>{points.map((point) => <li key={point}>{point}</li>)}</ul>
      <h4 className="mt-6 font-medium">In this office</h4>
      <p className={`mt-1 text-sm ${t.muted}`}>{here}</p>
      <button type="button" onClick={() => onPick({ concept: next })} className={`mt-4 ${link}`}>Next: {trending[next][0]} <ArrowRight aria-hidden="true" size={16} strokeWidth={1.5} /></button>
    </article>
  );
};

const AiSection = ({ darkMode, pick, onPick }) => {
  const t = tone(darkMode);
  const concept = pick?.concept;
  // a screen on the wall picks a system or a concept
  const tab = pick?.tab || (pick?.flow !== undefined && 'flows') || (concept !== undefined && 'concepts') || 'skills';
  return (
    <section id="ai" className="py-24 [text-wrap:pretty]">
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">AI Skills</h2>
      <p className={`mt-3 text-base ${t.muted}`}>How AI systems work, how they connect, and every tool I use.</p>
      <div className={`mt-6 flex justify-between border-b ${line(darkMode)}`}>
        {tabs.map(([id, label]) => (
          <button key={id} type="button" aria-pressed={tab === id} onClick={() => onPick({ tab: id })}
            className={`-mb-px min-h-[44px] border-b-2 px-1 text-sm font-medium transition-colors ${focus} ${tab === id ? 'border-gblue-strong' : `border-transparent ${t.muted}`}`}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'skills' && <Skills darkMode={darkMode} />}
      {tab === 'flows' && <Flows darkMode={darkMode} current={pick?.flow || 0} onPick={onPick} />}
      {tab === 'concepts' && (concept === undefined ? <Concepts darkMode={darkMode} onPick={onPick} /> : <Concept darkMode={darkMode} at={concept} onPick={onPick} />)}
      {tab === 'blogs' && <BlogsSection darkMode={darkMode} />}
    </section>
  );
};

export default AiSection;
