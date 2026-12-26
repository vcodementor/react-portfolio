import { fitCandles } from '../market/coinbase';

// Real candles only; renders nothing without data.
const CandleChart = ({ candles }) => {
  const data = fitCandles(candles, 140);
  if (!data.length) return null;
  return (
    <svg viewBox="0 -80 400 160" className="h-44 w-full" role="img" aria-label="One-minute price candles">
      {data.map((c, i) => {
        const x = (i + 40 - data.length) * 10 + 5;
        const color = c.close >= c.open ? '#34A853' : '#EA4335';
        return (
          <g key={c.time} fill={color}>
            <rect x={x - 0.75} y={-c.high} width="1.5" height={c.high - c.low} />
            <rect x={x - 3} y={-Math.max(c.open, c.close)} width="6" height={Math.max(Math.abs(c.close - c.open), 1)} rx="1" />
          </g>
        );
      })}
    </svg>
  );
};

export default CandleChart;
