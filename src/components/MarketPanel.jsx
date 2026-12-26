import { PRODUCTS, usd, changeText } from '../market/coinbase';

const MarketPanel = ({ darkMode, symbol, onSelect, status, quotes }) => {
  const quote = quotes[symbol];
  return (
    <div className="text-center">
      <div className="flex justify-center gap-2" role="group" aria-label="Market shown in the background chart">
        {PRODUCTS.map((id) => (
          <button
            key={id}
            aria-pressed={id === symbol}
            onClick={() => onSelect(id)}
            className={`min-h-[44px] min-w-[64px] rounded-lg text-sm font-semibold ${
              id === symbol ? 'bg-gblue-strong text-white' : darkMode ? 'text-ink-text hover:bg-ink-muted/20' : 'text-ink hover:bg-paper-surface'
            }`}
          >
            {id.split('-')[0]}
          </button>
        ))}
      </div>
      {quote ? (
        <div className="mt-3 tabular-nums">
          <p className="text-3xl font-bold">{usd(quote.price)}</p>
          <p className={quote.change >= 0 ? 'text-ggreen' : 'text-gred'}>{`${changeText(quote.change)} in 24h`}</p>
        </div>
      ) : (
        <p className="mt-3">{status === 'offline' ? 'Live prices unavailable' : 'Connecting to the market…'}</p>
      )}
      <p className={`mt-2 text-xs ${darkMode ? 'text-ink-muted' : 'text-paper-muted'}`}>
        Live prices from Coinbase. Candles are one minute each. Not financial advice.
      </p>
    </div>
  );
};

export default MarketPanel;
