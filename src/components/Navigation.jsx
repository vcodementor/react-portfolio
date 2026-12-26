import Ticker from './Ticker';
import { Menu, X, Sun, Moon, Home, Briefcase, BookOpen, Mail} from 'lucide-react';

const Navigation = ({ state, dispatch, quotes }) => {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'projects', label: 'Projects', icon: Briefcase },
    { id: 'blogs', label: 'Blogs', icon: BookOpen },
    { id: 'contact', label: 'Contact', icon: Mail },
  ];

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
      state.darkMode ? 'bg-ink/90 border-gblue-soft/20' : 'bg-white/90 border-gblue/30'
    } backdrop-blur-md border-b`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className={`text-2xl font-bold ${state.darkMode ? 'text-gblue-soft' : 'text-gblue-strong'}`}>
            Vcode<span className={state.darkMode ? 'text-ggreen' : 'text-gblue-strong'}>Mentor</span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-8">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => dispatch({ type: 'SET_ACTIVE_SECTION', payload: id })}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-300 ${
                  state.activeSection === id
                    ? state.darkMode
                      ? 'bg-gblue-soft/20 text-gblue-soft border border-gblue-soft/30'
                      : 'bg-gblue/10 text-gblue-strong border border-gblue/30'
                    : state.darkMode
                      ? 'text-ink-text hover:text-gblue-soft hover:bg-ink-surface/50'
                      : 'text-paper-muted hover:text-gblue-strong hover:bg-paper-surface/50'
                }`}
              >
                <Icon size={18} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Theme Toggle & Mobile Menu */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => dispatch({ type: 'TOGGLE_THEME' })}
              className={`p-2 rounded-lg transition-all duration-300 ${
                state.darkMode
                  ? 'bg-ink-surface text-gyellow hover:bg-ink-muted/30'
                  : 'bg-paper-surface text-paper-muted hover:bg-paper-surface'
              }`}
            >
              {state.darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <button
              onClick={() => dispatch({ type: 'TOGGLE_MENU' })}
              className={`md:hidden p-2 rounded-lg ${
                state.darkMode ? 'text-ink-text' : 'text-paper-muted'
              }`}
            >
              {state.isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {state.isMenuOpen && (
          <div className={`md:hidden py-4 ${state.darkMode ? 'border-ink-muted/30' : 'border-paper-muted/20'} border-t`}>
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => {
                  dispatch({ type: 'SET_ACTIVE_SECTION', payload: id });
                  dispatch({ type: 'TOGGLE_MENU' });
                }}
                className={`flex items-center space-x-3 w-full px-4 py-3 rounded-lg transition-all duration-300 ${
                  state.activeSection === id
                    ? state.darkMode
                      ? 'bg-gblue-soft/20 text-gblue-soft'
                      : 'bg-gblue/10 text-gblue-strong'
                    : state.darkMode
                      ? 'text-ink-text hover:bg-ink-surface/50'
                      : 'text-paper-muted hover:bg-paper-surface/50'
                }`}
              >
                <Icon size={20} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <Ticker darkMode={state.darkMode} quotes={quotes} />
    </nav>
  );
};

export default Navigation;