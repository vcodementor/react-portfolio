import { useEffect, useRef } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { tone } from './ui';

// Fill these fields in data/projects.js; empty ones are not shown.
const story = [['problem', 'Problem'], ['idea', 'Idea'], ['plan', 'Plan'], ['built', 'What I built'], ['result', 'Result']];

const ProjectDialog = ({ project, darkMode, onClose }) => {
  const ref = useRef(null);
  const t = tone(darkMode);

  useEffect(() => {
    if (ref.current.showModal) ref.current.showModal();
    else ref.current.setAttribute('open', '');
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="project-title"
      className={`max-h-[85vh] w-[min(36rem,92vw)] overflow-y-auto rounded-3xl p-0 backdrop:bg-ink/60 ${darkMode ? 'bg-ink-surface text-ink-text' : 'bg-paper text-ink'}`}
    >
      <div className="h-3" style={{ backgroundColor: project.color }} />
      <div className="p-7">
        <div className="flex items-start justify-between gap-4">
          <h2 id="project-title" className="text-3xl font-bold">{project.title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-paper-muted/30">
            <X size={20} />
          </button>
        </div>
        <p className={`mt-2 text-lg ${t.muted}`}>{project.description}</p>
        {story.filter(([key]) => project[key]).map(([key, label]) => (
          <div key={key} className="mt-5">
            <h3 className={`font-bold ${t.accent}`}>{label}</h3>
            <p className="mt-1">{project[key]}</p>
          </div>
        ))}
        <ul className="mt-5 flex flex-wrap gap-2">
          {project.tech.map((tech) => <li key={tech} className={t.chip}>{tech}</li>)}
        </ul>
        <a href={project.link} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 rounded-full bg-gblue-strong px-6 py-3 font-bold text-white">
          Open live site <ArrowUpRight aria-hidden="true" size={18} />
        </a>
      </div>
    </dialog>
  );
};

export default ProjectDialog;
