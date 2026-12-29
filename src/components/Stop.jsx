// One stop on a route: a dot or a numbered circle on the line, and what happens there.
const Stop = ({ number, color, last, darkMode, children }) => (
  <li className="group relative grid grid-cols-[2rem_1fr] gap-x-4 pb-8 last:pb-0">
    {!last && <span aria-hidden="true" className={`absolute bottom-0 left-4 top-0 w-px ${darkMode ? 'bg-ink-muted/30' : 'bg-paper-muted/25'}`} />}
    <span
      className={`relative grid h-8 w-8 place-items-center justify-self-center rounded-full text-sm font-medium tabular-nums ${number ? `border-2 ${darkMode ? 'bg-ink' : 'bg-paper'}` : ''}`}
      style={number ? { borderColor: color } : undefined}
    >
      {number || <span aria-hidden="true" className={`h-3 w-3 rounded-full ${darkMode ? 'bg-ink-text' : 'bg-ink'}`} />}
    </span>
    <div className="min-w-0 pt-1">{children}</div>
  </li>
);

export default Stop;
