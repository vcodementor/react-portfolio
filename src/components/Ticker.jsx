import { usd, changeText } from '../market/coinbase';

const symbols = ['LANGCHAIN', 'LANGGRAPH', 'AUTOGEN', 'N8N', 'PYTHON', 'FASTAPI', 'REACT', 'NODE', 'AWS', 'DOCKER'];

const Ticker = ({ darkMode, quotes = {} }) => (
  <div className={`overflow-hidden border-t py-1 text-xs font-semibold ${
    darkMode ? 'border-ink-muted/30 text-ink-muted' : 'border-paper-muted/20 text-paper-muted'
  }`}>
    <div className="flex w-max animate-ticker hover:[animation-play-state:paused] motion-reduce:animate-none">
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
  </div>
);

export default Ticker;
