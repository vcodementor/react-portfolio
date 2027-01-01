import { useEffect, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import Skill from './Skill';
import Socials from './Socials';
import { tone } from './ui';

const skills = ['AI Agents & LLM Apps', 'RAG & Knowledge Search', 'MCP & Tool Integrations', 'LLM Evals & Guardrails', 'Full Stack Web Development', 'Mobile Apps', 'Cloud & DevOps'];
const chip = ['blue', 'red', 'yellow', 'green'];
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
      <h1 className="rise mt-3 text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl" style={{ animationDelay: '80ms' }}>
        Vivek Patel
      </h1>
      <span aria-hidden="true" className="mt-3 flex gap-1.5">
        {['bg-gblue', 'bg-gred', 'bg-gyellow', 'bg-ggreen'].map((c) => <span key={c} className={`h-1.5 w-12 rounded-full ${c}`} />)}
      </span>
      <h2 className={`rise mt-4 font-bold ${t.accent}`} style={{ animationDelay: '160ms' }}>Full Stack AI Developer</h2>
      <ul aria-label="Skills" className="mt-3 flex flex-wrap gap-2">
        {skills.map((skill, i) => (
          <li
            key={skill}
            style={{ animationDelay: `${300 + i * 110}ms` }}
            className={`skill-chip ${tone(darkMode, chip[i % 4]).panel} px-3 py-2 text-sm font-bold ${i === current ? 'skill-lit' : ''}`}
          >
            {skill}
          </li>
        ))}
      </ul>
      <p className={`mt-3 leading-relaxed ${t.muted}`}>
        Welcome to my virtual AI office. I build agents and retrieval systems, test that they work, and ship the
        web, mobile and cloud software around them. Seven AI agents are my team, each with one job.
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button label="Meet my AI team" variant="secondary" className="h-auto rounded-full px-6 py-3.5 font-bold" onClick={() => go('team')} />
        <Button label="See the work" variant="primary" className="h-auto rounded-full px-6 py-3.5 font-bold" onClick={() => go('projects')} />
      </div>
      <h3 className="mt-6 font-bold">Main tools</h3>
      <ul className="mt-2 flex flex-wrap gap-2">{main.map((name) => <Skill key={name} name={name} />)}</ul>
      <Socials darkMode={darkMode} className="mt-6" />
    </section>
  );
};

export default HomeSection;
