import { ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import ProjectDialog from './ProjectDialog';
import { projects } from '../data/projects';
import { tiltHandlers } from '../three/tilt';
import Reveal from '../hooks/Reveal';
import { tone } from './ui';

const ProjectsSection = ({ darkMode }) => {
  const t = tone(darkMode, 'yellow');
  const [open, setOpen] = useState(null);
  return (
    <section id="projects" className="py-24">
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">Things I have shipped</h2>
      <p className={`mt-3 text-lg ${t.muted}`}>Click a project to read its story.</p>
      <div className="mt-12 grid gap-6">
        {projects.map((project, i) => (
          <Reveal key={project.title} delay={(i % 3) * 90}>
            <button
              type="button"
              onClick={() => setOpen(project)}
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
      {open && <ProjectDialog project={open} darkMode={darkMode} onClose={() => setOpen(null)} />}
    </section>
  );
};

export default ProjectsSection;
