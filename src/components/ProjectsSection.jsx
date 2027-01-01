import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import ProjectStory from './ProjectStory';
import { categories, projects } from '../data/projects';
import { tiltHandlers } from '../three/tilt';
import Reveal from '../hooks/Reveal';
import { tone } from './ui';

const ProjectsSection = ({ darkMode, pick, onPick }) => {
  const t = tone(darkMode, 'yellow');
  const [category, setCategory] = useState('All');
  const project = projects[pick?.project];
  return (
    <section id="projects" className="py-24">
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">Project Lab</h2>
      <p className={`mt-3 text-lg ${t.muted}`}>Click a project to read its story.</p>
      {project ? <ProjectStory project={project} darkMode={darkMode} onBack={() => onPick(null)} /> : <>
      <div role="group" aria-label="Project category" className="mt-6 flex flex-wrap gap-2">
        {['All', ...categories].map((name) => (
          <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}
            className={`min-h-[44px] font-bold ${category === name ? 'rounded-full bg-gblue-strong px-3 py-1 text-sm text-white' : t.chip}`}>
            {name}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-6">
        {projects.map((project, i) => (category === 'All' || project.category === category) && (
          <Reveal key={project.title} delay={(i % 3) * 90}>
            <button
              type="button"
              onClick={() => onPick({ project: i })}
              {...tiltHandlers}
              className={`${t.panel} group block h-full w-full overflow-hidden text-left transition-transform duration-200`}
            >
              <div className="relative h-28 overflow-hidden" style={{ backgroundColor: project.color }}>
                {[0, 1, 2].map((n) => (
                  <span
                    key={n}
                    aria-hidden="true"
                    className="absolute rounded-2xl bg-white/25 transition-transform duration-500 group-hover:-translate-y-3 group-hover:rotate-12 motion-reduce:transform-none"
                    style={{ width: 90 - n * 18, height: 90 - n * 18, right: 24 + n * 74, top: 26 + n * 12, transform: `rotate(${20 + n * 18}deg)` }}
                  />
                ))}
              </div>
              <div className="p-7">
                <p className={`text-sm font-bold ${t.accent}`}>{project.category}</p>
                <h3 className="mt-1 flex items-center justify-between gap-3 text-2xl font-bold">
                  {project.title}
                  <ArrowUpRight aria-hidden="true" className="shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                </h3>
                <p className={`mt-2 ${t.muted}`}>{project.description}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {project.tech.map((tech) => <li key={tech} className={t.chip}>{tech}</li>)}
                </ul>
              </div>
            </button>
          </Reveal>
        ))}
      </div>
      </>}
    </section>
  );
};

export default ProjectsSection;
