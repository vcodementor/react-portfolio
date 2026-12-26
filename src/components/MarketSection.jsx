import CandleChart from './CandleChart';
import MarketPanel from './MarketPanel';
import Ticker from './Ticker';
import Reveal from '../hooks/Reveal';
import { tone } from './ui';

const MarketSection = ({ darkMode, market, symbol, onSymbol }) => {
  const t = tone(darkMode);
  return (
    <section id="market" className="py-24">
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">Live data, streaming now</h2>
      <p className={`mt-3 max-w-xl text-lg ${t.muted}`}>A working demo: this page reads a public market feed over WebSocket and draws it as it arrives.</p>
      <Reveal className="mt-10">
        <div className={`${t.panel} overflow-hidden`}>
          <div className="grid gap-6 p-6">
            <MarketPanel darkMode={darkMode} symbol={symbol} onSelect={onSymbol} status={market.status} quotes={market.quotes} />
            <CandleChart candles={market.candles} />
          </div>
          <Ticker darkMode={darkMode} quotes={market.quotes} />
        </div>
      </Reveal>
    </section>
  );
};

export default MarketSection;
