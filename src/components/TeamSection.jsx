import { ArrowLeft } from 'lucide-react';
import { team } from '../data/team';
import { tone } from './ui';

// The face of the robot at the desk
const Face = ({ color }) => (
  <svg aria-hidden="true" viewBox="0 0 48 48" className="h-14 w-14 shrink-0">
    <path d="M24 9V3" stroke="#5F6368" strokeWidth="3" />
    <circle cx="24" cy="4" r="3.5" fill={color} />
    <circle cx="5" cy="26" r="4" fill={color} />
    <circle cx="43" cy="26" r="4" fill={color} />
    <rect x="7" y="9" width="34" height="32" rx="12" fill="#FFFFFF" stroke="#BDC1C6" strokeWidth="2" />
    <rect x="12" y="19" width="24" height="12" rx="6" fill="#3C4043" />
    <circle cx="19" cy="25" r="3" fill={color} />
    <circle cx="29" cy="25" r="3" fill={color} />
  </svg>
);

// The whole team, or one agent after a click on its desk.
const TeamSection = ({ darkMode, pick, onPick }) => {
  const t = tone(darkMode, 'blue');
  const one = team.find((m) => m.id === pick?.member);
  return (
    <section id="team" className="py-24">
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">My AI team</h2>
      <p className={`mt-3 text-lg ${t.muted}`}>AI tools I work with. I decide, check and ship.</p>
      {one && (
        <button type="button" onClick={() => onPick(null)} className={`mt-4 inline-flex min-h-[44px] items-center gap-2 font-bold ${t.accent}`}>
          <ArrowLeft aria-hidden="true" size={18} /> Whole team
        </button>
      )}
      <ul className="mt-6 grid gap-4">
        {(one ? [one] : team).map((m) => (
          <li key={m.id} className={`${tone(darkMode, m.tone).panel} flex items-center gap-4 border-l-8 p-4`} style={{ borderLeftColor: m.color }}>
            <Face color={m.color} />
            <div>
            <h3 className="text-xl font-bold">{m.name}</h3>
            <p className="font-medium">{m.role}</p>
            <p className={`mt-1 ${t.muted}`}>{m.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default TeamSection;
