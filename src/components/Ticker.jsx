import { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { usd, changeText } from '../market/coinbase';

const symbols = ['LANGCHAIN', 'LANGGRAPH', 'AUTOGEN', 'N8N', 'PYTHON', 'FASTAPI', 'REACT', 'NODE', 'AWS', 'DOCKER'];

const Ticker = ({ darkMode, quotes = {} }) => {
  const [paused, setPaused] = useState(false);
  return (
  <div className={`relative overflow-hidden motion-reduce:overflow-x-auto border-t py-2 pr-12 text-xs font-semibold ${
    darkMode ? 'border-ink-muted/30 text-ink-muted' : 'border-paper-muted/20 text-paper-muted'
  }`}>
    <div className={`flex w-max animate-ticker hover:[animation-play-state:paused] motion-reduce:animate-none ${paused ? '[animation-play-state:paused]' : ''}`}>
      {[false, true].map((copy) => (
        <ul key={String(copy)} aria-hidden={copy || undefined} className="flex">
          {Object.entries(quotes).map(([id, { price, change }]) => (
            <li key={id} className="flex gap-1 px-4 tabular-nums">
              <span>{id.split('-')[0]}</span>
              <span>{usd(price)}</span>
              <span className={change >= 0 ? 'text-ggreen' : 'text-gred'}>{changeText(change)}</span>
            </li>
          ))}
          {symbols.map((symbol) => (
            <li key={symbol} className="flex gap-1 px-4">
              <span>{symbol}</span>
              <span data-arrow aria-hidden="true" className="text-ggreen">▲</span>
            </li>
          ))}
        </ul>
      ))}
    </div>
    <button
      aria-label="Pause ticker"
      aria-pressed={paused}
      onClick={() => setPaused((p) => !p)}
      className={`absolute inset-y-0 right-0 grid w-11 place-items-center motion-reduce:hidden ${darkMode ? 'bg-ink-surface' : 'bg-paper'}`}
    >
      {paused ? <Play size={14} /> : <Pause size={14} />}
    </button>
  </div>
  );
};

export default Ticker;
