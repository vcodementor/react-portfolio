import { useEffect, useRef } from 'react';
import { ChevronUp, X } from 'lucide-react';
import Room from './Room';

// Details of the current room: beside the office on a computer, a sheet above the menu on a phone.
const SidePanel = ({ id, name, open, onToggle, darkMode, pick, onPick }) => {
  const body = useRef(null);
  useEffect(() => {
    if (body.current) body.current.scrollTop = 0;
  }, [id, pick]);
  const skin = darkMode ? 'bg-ink/95 text-ink-text' : 'bg-paper/95 text-ink';

  if (!open) {
    return (
      <button type="button" onClick={onToggle} className={`above-menu fixed inset-x-3 z-40 flex min-h-[52px] items-center justify-between rounded-2xl px-5 font-bold shadow-xl backdrop-blur-md lg:inset-x-auto lg:bottom-6 lg:right-6 lg:gap-3 ${skin}`}>
        <span>{name}</span>
        <span className="flex items-center gap-1 text-gblue-strong">Details <ChevronUp aria-hidden="true" size={18} /></span>
      </button>
    );
  }
  return (
    <aside aria-label={`${name} details`} className={`side-panel above-menu fixed inset-x-0 z-40 flex h-[52vh] flex-col rounded-t-3xl shadow-2xl backdrop-blur-md lg:inset-x-auto lg:bottom-4 lg:right-4 lg:top-20 lg:h-auto lg:w-[26rem] lg:rounded-3xl ${skin}`}>
      <div className="flex shrink-0 items-center justify-between px-5 pt-3">
        <p className="font-bold">{name}</p>
        <button type="button" aria-label="Hide details" onClick={onToggle} className="grid h-11 w-11 place-items-center rounded-full border border-paper-muted/30">
          <X size={20} />
        </button>
      </div>
      <div ref={body} className="flex-1 overflow-y-auto overscroll-contain px-5 pb-6">
        <Room id={id} darkMode={darkMode} pick={pick} onPick={onPick} />
      </div>
    </aside>
  );
};

export default SidePanel;
