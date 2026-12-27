import { useEffect, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import Socials from './Socials';
import { tone } from './ui';

const skills = ['AI Agents & LLM Apps', 'RAG & Knowledge Search', 'MCP & Tool Integrations', 'LLM Evals & Guardrails', 'Full Stack Web Development', 'Mobile Apps', 'Cloud & DevOps'];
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
    <section id="home" className="flex flex-col justify-start pt-24 lg:justify-center lg:pt-16">
      <div className="max-w-xl">
        <p className="rise mb-4 flex items-center gap-2 text-lg">
          <span className="h-2.5 w-2.5 rounded-full bg-ggreen" />
          Vivek Patel, available for hire
        </p>
        <p className={`rise mb-3 text-lg font-bold ${t.accent}`}>One developer. A team of AI agents.</p>
        <h1 className="rise text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl" style={{ animationDelay: '80ms' }}>
          Full Stack AI Developer
        </h1>
        <p className={`rise mt-5 min-h-[3.5rem] text-xl font-medium sm:text-2xl ${t.accent}`} style={{ animationDelay: '160ms' }}>
          <span key={current} className="typing">{skills[current]}</span>
        </p>
        <p className={`rise max-w-md text-lg leading-relaxed ${t.muted}`} style={{ animationDelay: '240ms' }}>
          Welcome to my virtual AI office. I am the manager, AI agents are my team. I build agents and
          retrieval systems, test that they work, and ship the web, mobile and cloud software around them.
        </p>
        <div className="rise mt-7 flex flex-wrap gap-3" style={{ animationDelay: '320ms' }}>
          <Button label="Meet the manager" variant="primary" className="h-auto rounded-full px-7 py-3.5 font-bold" onClick={() => go('contact')} />
          <Button label="See the work" variant="secondary" className="h-auto rounded-full px-7 py-3.5 font-bold" onClick={() => go('projects')} />
        </div>
        <Socials darkMode={darkMode} className="rise mt-7" />
      </div>
    </section>
  );
};

export default HomeSection;
