import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { tone } from './ui';

// Fill these fields in data/projects.js; empty ones are not shown.
const story = [['problem', 'Problem'], ['idea', 'Idea'], ['plan', 'Plan'], ['built', 'What I built'], ['result', 'Result']];

const ProjectStory = ({ project, darkMode, onBack }) => {
  const t = tone(darkMode);
  return (
    <article className="mt-6">
      <button type="button" onClick={onBack} className={`inline-flex min-h-[44px] items-center gap-2 font-bold ${t.accent}`}>
        <ArrowLeft aria-hidden="true" size={18} /> All projects
      </button>
      <h3 className="mt-3 border-l-8 pl-4 text-3xl font-bold" style={{ borderLeftColor: project.color }}>{project.title}</h3>
      <p className={`mt-3 text-lg ${t.muted}`}>{project.description}</p>
      {story.filter(([key]) => project[key]).map(([key, label]) => (
        <div key={key} className="mt-5">
          <h4 className={`font-bold ${t.accent}`}>{label}</h4>
          <p className="mt-1 leading-relaxed">{project[key]}</p>
        </div>
      ))}
      <ul className="mt-5 flex flex-wrap gap-2">
        {project.tech.map((tech) => <li key={tech} className={t.chip}>{tech}</li>)}
      </ul>
      {project.link && (
        <a href={project.link} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gblue-strong px-6 py-3 font-bold text-white">
          {project.link.startsWith('https://github.com/') ? 'View code on GitHub' : 'Open live site'} <ArrowUpRight aria-hidden="true" size={18} />
        </a>
      )}
    </article>
  );
};

export default ProjectStory;
