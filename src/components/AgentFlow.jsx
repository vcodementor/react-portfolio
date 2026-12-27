const point = (i) => [i % 2 ? 290 : 90, 40 + i * 62];

// One AI architecture as a signal travelling through its steps.
const AgentFlow = ({ title, steps, color }) => {
  const moving = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const names = steps.map(([name]) => name);
  const path = `M ${names.map((_, i) => point(i).join(' ')).join(' L ')}`;
  return (
    <svg viewBox="0 0 380 390" className="mx-auto w-full max-w-sm" role="img" aria-label={`${title}: ${names.join(', ')}`}>
      <path d={path} fill="none" stroke={color} strokeWidth="3" strokeDasharray="6 8" className="flow-line" />
      {names.map((name, i) => {
        const [x, y] = point(i);
        return (
          <g key={name}>
            <rect x={x - 76} y={y - 23} width="152" height="46" rx="23" fill="#FFFFFF" stroke={color} strokeWidth="3" />
            <text x={x} y={y + 5} textAnchor="middle" fontSize="16" fontWeight="700" fill="#202124">{i + 1}. {name}</text>
          </g>
        );
      })}
      {moving && (
        <circle key={title} r="9" fill={color} stroke="#FFFFFF" strokeWidth="3">
          <animateMotion dur="6s" repeatCount="indefinite" path={path} />
        </circle>
      )}
    </svg>
  );
};

export default AgentFlow;
