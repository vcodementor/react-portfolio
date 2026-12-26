const steps = ['Question', 'Retrieve', 'Reason', 'Use tools', 'Check', 'Answer'];
const colors = ['#4285F4', '#EA4335', '#FBBC04', '#34A853'];
const point = (i) => [i % 2 ? 290 : 90, 40 + i * 70];
const path = `M ${steps.map((_, i) => point(i).join(' ')).join(' L ')}`;

// The agent loop as a signal travelling through its steps.
const AgentFlow = () => {
  const moving = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  return (
    <svg viewBox="0 0 380 430" className="mx-auto w-full max-w-sm" role="img" aria-label={`How an AI agent answers: ${steps.join(', ')}`}>
      <path d={path} fill="none" stroke="#9AA0A6" strokeWidth="2" strokeDasharray="6 8" className="flow-line" />
      {steps.map((step, i) => {
        const [x, y] = point(i);
        return (
          <g key={step}>
            <rect x={x - 72} y={y - 24} width="144" height="48" rx="24" fill={colors[i % 4]} />
            <text x={x} y={y + 5} textAnchor="middle" fontSize="16" fontWeight="700" fill={i % 4 === 2 ? '#202124' : '#FFFFFF'}>{step}</text>
          </g>
        );
      })}
      {moving && (
        <circle r="9" fill="#FFFFFF" stroke="#1A73E8" strokeWidth="4">
          <animateMotion dur="6s" repeatCount="indefinite" path={path} />
        </circle>
      )}
    </svg>
  );
};

export default AgentFlow;
