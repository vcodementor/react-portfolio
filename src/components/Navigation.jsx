import { BrainCircuit, FolderKanban, Mail, Moon, Sun, UserRound, Users } from 'lucide-react';
import { tone } from './ui';

const links = [
  ['home', 'About me', UserRound],
  ['team', 'Team', Users],
  ['contact', 'Contact', Mail],
  ['projects', 'Project Lab', FolderKanban],
  ['ai', 'AI Skills', BrainCircuit],
];

// Five places to go: a top bar on a computer, thumb-sized tabs at the bottom of a phone.
const Navigation = ({ state, dispatch, here }) => {
  const t = tone(state.darkMode);
  const skin = state.darkMode ? 'bg-ink/90' : 'bg-paper/90';
  const active = state.darkMode ? 'bg-ink-muted/25 text-gblue-soft' : 'bg-gblue/10 text-gblue-strong';

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 backdrop-blur-md ${skin}`}>
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-8 lg:h-16">
          <a href="#home" className="flex min-h-[44px] items-center gap-2 text-lg font-bold">
            <span aria-hidden="true" className="flex gap-0.5">
              {['bg-gblue', 'bg-gred', 'bg-gyellow', 'bg-ggreen'].map((c) => (
                <span key={c} className={`h-4 w-1.5 rounded-full ${c}`} />
              ))}
            </span>
            Vivek Patel
          </a>
          <button
            type="button"
            aria-label={state.darkMode ? 'Use light theme' : 'Use dark theme'}
            onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
            className={`grid h-11 w-11 place-items-center rounded-full ${t.accent}`}
          >
            {state.darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>
      <nav aria-label="Rooms" className={`menu-bar fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 gap-1 px-1.5 pt-1.5 backdrop-blur-md lg:inset-x-auto lg:bottom-auto lg:left-1/2 lg:top-2.5 lg:flex lg:-translate-x-1/2 lg:bg-transparent lg:p-0 lg:backdrop-blur-none ${skin}`}>
        {links.map(([id, label, Icon]) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={here === id ? 'location' : undefined}
            className={`flex min-h-[48px] flex-col items-center justify-center rounded-2xl px-0.5 text-xs font-medium lg:min-h-[44px] lg:flex-row lg:gap-2 lg:rounded-full lg:px-5 lg:text-sm ${here === id ? active : ''}`}
          >
            <Icon aria-hidden="true" size={20} />
            {label}
          </a>
        ))}
      </nav>
    </>
  );
};

export default Navigation;
