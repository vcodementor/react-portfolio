import { useState } from 'react';
import { scenes } from '../content/scenes';
import { visitors } from '../content/visitors';

export default function Menu({ here, onGo, visitor, onVisitor }) {
  const [open, setOpen] = useState(false); // phones only; wide screens always show the list
  return (
    <nav aria-label="Rooms" className="menu">
      <span className="brand">VcodeMentor</span>
      <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="menu-list" onClick={() => setOpen(!open)}>Menu</button>
      <div id="menu-list" className="menu-list" data-open={open}>
        {scenes.map((s) => (
          <button key={s.id} type="button" aria-current={here === s.id ? 'true' : undefined} onClick={() => { setOpen(false); onGo(s.id); }}>
            {s.label}
          </button>
        ))}
        <label>
          I am here because{' '}
          <select value={visitor ?? ''} onChange={(e) => onVisitor(e.target.value || null)}>
            <option value="">Choose</option>
            {visitors.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
      </div>
    </nav>
  );
}
