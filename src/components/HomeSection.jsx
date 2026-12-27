import { useEffect, useState } from 'react';
import { BrainCircuit, Cloud, Code2, DatabaseZap } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import Skill from './Skill';
import Socials from './Socials';
import { tone } from './ui';

const skills = ['AI Agents & LLM Apps', 'RAG & Knowledge Search', 'MCP & Tool Integrations', 'LLM Evals & Guardrails', 'Full Stack Web Development', 'Mobile Apps', 'Cloud & DevOps'];
const work = [
  ['blue', BrainCircuit, 'AI agents', 'Plan, use tools, check their work'],
  ['red', DatabaseZap, 'RAG', 'Answers from your own data'],
  ['yellow', Code2, 'Web and mobile', 'From the screen to the API'],
  ['green', Cloud, 'Cloud', 'Ship it, watch it, keep it up'],
];
const main = ['Python', 'TypeScript', 'React', 'Node.js', 'LangGraph', 'MCP', 'AWS', 'Docker'];
const go = (id) => document.getElementById(id)?.scrollIntoView();

const HomeSection = ({ darkMode }) => {
  const [current, setCurrent] = useState(0);
  const t = tone(darkMode);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    const timer = setInterval(() => setCurrent((n) => (n + 1) % skills.length), 2800);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="home" className="flex flex-col justify-start pt-24">
      <p className="rise flex items-center gap-2 font-medium">
        <span className="h-2.5 w-2.5 rounded-full bg-ggreen" />
        Available for hire
      </p>
      <p className="rise mt-3 text-xl">Hi, I am</p>
      <h1 className="rise text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl" style={{ animationDelay: '80ms' }}>
        Vivek Patel
      </h1>
      <span aria-hidden="true" className="mt-3 flex gap-1.5">
        {['bg-gblue', 'bg-gred', 'bg-gyellow', 'bg-ggreen'].map((c) => <span key={c} className={`h-1.5 w-12 rounded-full ${c}`} />)}
      </span>
      <h2 className={`rise mt-4 font-bold ${t.accent}`} style={{ animationDelay: '160ms' }}>Full Stack AI Developer</h2>
      <p className="mt-1 min-h-[2rem] text-lg font-medium">
        <span key={current} className="typing">{skills[current]}</span>
      </p>
      <p className={`mt-3 leading-relaxed ${t.muted}`}>
        Welcome to my virtual AI office. I build agents and retrieval systems, test that they work, and ship the
        web, mobile and cloud software around them. AI agents are my team.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button label="Meet my AI team" variant="primary" className="h-auto rounded-full px-6 py-3.5 font-bold" onClick={() => go('team')} />
        <Button label="See the work" variant="secondary" className="h-auto rounded-full px-6 py-3.5 font-bold" onClick={() => go('projects')} />
      </div>
      <ul className="mt-6 grid grid-cols-2 gap-3">
        {work.map(([color, Icon, title, text]) => (
          <li key={title} className={`${tone(darkMode, color).panel} p-4`}>
            <Icon aria-hidden="true" size={26} className={t.accent} />
            <h3 className="mt-2 font-bold">{title}</h3>
            <p className={`text-sm ${t.muted}`}>{text}</p>
          </li>
        ))}
      </ul>
      <h3 className="mt-6 font-bold">Main tools</h3>
      <ul className="mt-2 flex flex-wrap gap-2">{main.map((name) => <Skill key={name} name={name} />)}</ul>
      <Socials darkMode={darkMode} className="mt-6" />
    </section>
  );
};

export default HomeSection;
