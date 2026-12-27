import { ArrowLeft } from 'lucide-react';
import { team } from '../data/team';
import { tone } from './ui';

// skin, hair, long hair: same order as data/team.js and PEOPLE in assets-src/people.py
const looks = [
  ['#C68E63', '#17110E'], ['#D29A70', '#1F1A17', true], ['#B57E55', '#17110E', true], ['#D9A47A', '#1F1A17', true],
  ['#A8714A', '#17110E'], ['#C68E63', '#1F1A17', true], ['#D29A70', '#2A201B'], ['#B57E55', '#17110E'],
];
// The face of the person at the desk
const Face = ({ color, look: [skin, hair, long] }) => (
  <svg aria-hidden="true" viewBox="0 0 48 48" className="h-14 w-14 shrink-0">
    <circle cx="24" cy="24" r="23" fill={color} opacity="0.18" />
    {long && <rect x="10" y="14" width="28" height="28" rx="10" fill={hair} />}
    <path d="M9 45c2-8 8-11 15-11s13 3 15 11a23 23 0 0 1-30 0Z" fill="#2B3A55" />
    <path d="M19 34.5 24 43l5-8.500Z" fill="#FFFFFF" />
    <circle cx="24" cy="23" r="12" fill={skin} />
    <path d="M12 23c-1-11 5-16 12-16s13 5 12 16c-2-6-5-8-8-9-4 3-10 4-16 9Z" fill={hair} />
    <circle cx="19.5" cy="24" r="1.7" fill="#3C4043" />
    <circle cx="28.5" cy="24" r="1.7" fill="#3C4043" />
    <path d="M20 29q4 3 8 0" fill="none" stroke="#A0453B" strokeWidth="1.8" strokeLinecap="round" />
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
            <Face color={m.color} look={looks[team.indexOf(m) % looks.length]} />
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
