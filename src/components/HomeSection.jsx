import { useEffect, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import Socials from './Socials';
import { tone } from './ui';

const skills = ['AI Agents & LLM Apps', 'AI & Machine Learning', 'Full Stack Development', 'Web Development', 'Mobile Application Development', 'E-commerce Solutions', 'SEO', 'Social Media Marketing'];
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
        <h1 className="rise text-5xl font-bold leading-[1.02] tracking-tight sm:text-7xl" style={{ animationDelay: '80ms' }}>
          Full Stack AI Developer
        </h1>
        <p className={`rise mt-5 min-h-[3.5rem] text-xl font-medium sm:text-2xl ${t.accent}`} style={{ animationDelay: '160ms' }}>
          <span key={current} className="rise inline-block">{skills[current]}</span>
        </p>
        <p className={`rise max-w-md text-lg leading-relaxed ${t.muted}`} style={{ animationDelay: '240ms' }}>
          I build AI-powered products from concept to deployment: agents and LLM apps, and the full stack
          around them, from web and mobile to cloud.
        </p>
        <div className="rise mt-7 flex flex-wrap gap-3" style={{ animationDelay: '320ms' }}>
          <Button label="View My Work" variant="primary" className="h-auto rounded-full px-7 py-3.5 font-bold" onClick={() => go('projects')} />
          <Button label="Get In Touch" variant="secondary" className="h-auto rounded-full px-7 py-3.5 font-bold" onClick={() => go('contact')} />
        </div>
        <Socials darkMode={darkMode} className="rise mt-7" />
      </div>
    </section>
  );
};

export default HomeSection;
