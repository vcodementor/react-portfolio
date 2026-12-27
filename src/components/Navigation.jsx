import { Menu, X, Sun, Moon } from 'lucide-react';
import { tone } from './ui';
import { rooms } from '../office/path';

const links = [
  ['ai', 'AI Lab'],
  ['projects', 'Projects'],
  ['perplexity', 'Team'],
  ['blogs', 'Blogs'],
];

const Navigation = ({ state, dispatch }) => {
  const t = tone(state.darkMode);
  const item = `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
    state.darkMode ? 'hover:bg-ink-muted/20' : 'hover:bg-gblue/10'
  }`;

  return (
    <nav className={`fixed inset-x-0 top-0 z-50 backdrop-blur-md ${state.darkMode ? 'bg-ink/80' : 'bg-paper-surface/80'}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#home" className="flex items-center gap-2 text-lg font-bold">
          <span aria-hidden="true" className="flex gap-0.5">
            {['bg-gblue', 'bg-gred', 'bg-gyellow', 'bg-ggreen'].map((c) => (
              <span key={c} className={`h-4 w-1.5 rounded-full ${c}`} />
            ))}
          </span>
          VcodeMentor
        </a>
        <div className="hidden md:flex md:gap-1">
          {links.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={item}>{label}</a>
          ))}
          <a href="#contact" className="rounded-full bg-gblue-strong px-4 py-2 text-sm font-bold text-white">Meet the manager</a>
        </div>
        <div className="flex items-center gap-1">
          <button
            aria-label={state.darkMode ? 'Use light theme' : 'Use dark theme'}
            onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
            className={`grid h-11 w-11 place-items-center rounded-full ${t.accent}`}
          >
            {state.darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button
            aria-label="Menu"
            aria-expanded={state.isMenuOpen}
            onClick={() => dispatch({ type: 'TOGGLE_MENU' })}
            className="grid h-11 w-11 place-items-center rounded-full md:hidden"
          >
            {state.isMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {state.isMenuOpen && (
        <div className="flex max-h-[70vh] flex-col overflow-y-auto px-5 pb-4 md:hidden">
          {rooms.map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={() => dispatch({ type: 'CLOSE_MENU' })} className={`${item} py-3`}>{label}</a>
          ))}
        </div>
      )}
    </nav>
  );
};

export default Navigation;
