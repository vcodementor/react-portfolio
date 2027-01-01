import { ArrowLeft, ArrowRight, CornerDownRight } from 'lucide-react';
import { finish, start, team } from '../data/team';
import Stop, { Route } from './Stop';
import { tone } from './ui';

const HandOver = ({ children, t }) => (
  <p className="mt-3 flex gap-2 text-sm font-medium">
    <CornerDownRight aria-hidden="true" size={16} strokeWidth={1.5} className={`mt-0.5 shrink-0 ${t.muted}`} />
    <span><span className="sr-only">Hands over: </span>{children}</span>
  </p>
);

// The route from a visitor's goal to launch, or one agent's part of it.
const TeamSection = ({ darkMode, pick, onPick }) => {
  const t = tone(darkMode);
  const at = team.findIndex((m) => m.id === pick?.member);
  const one = team[at];
  const next = team[at + 1];
  const link = `inline-flex min-h-[44px] items-center gap-2 font-medium ${t.accent}`;
  return (
    <section id="team" className="py-24 [text-wrap:pretty]">
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">My AI team</h2>
      <p className={`mt-3 text-base ${t.muted}`}>AI tools I work with. Each does one job and hands its work to the next. I decide, check and ship.</p>
      {one ? (
        <>
          <button type="button" onClick={() => onPick(null)} className={`mt-4 ${link}`}>
            <ArrowLeft aria-hidden="true" size={16} strokeWidth={1.5} /> Whole team
          </button>
          <Route as="ul" key={one.id} className="mt-4">
            <Stop darkMode={darkMode}>
              <h4 className="font-medium">Starts from</h4>
              <p className={`mt-1 text-sm ${t.muted}`}>{(team[at - 1] || start).gives}</p>
            </Stop>
            <Stop darkMode={darkMode} number={at + 1} color={one.color}>
              <h3 className="text-xl font-medium">{one.name}</h3>
              <p className="text-sm font-medium">{one.role}</p>
              <p className={`mt-1 text-sm ${t.muted}`}>{one.text}</p>
              <ul className={`mt-3 grid list-disc gap-1 pl-4 text-sm ${t.muted}`}>{one.does.map((line) => <li key={line}>{line}</li>)}</ul>
            </Stop>
            <Stop darkMode={darkMode} last>
              <h4 className="font-medium">Hands over</h4>
              <p className={`mt-1 text-sm ${t.muted}`}>{one.gives}</p>
              {next ? (
                <button type="button" onClick={() => onPick({ member: next.id })} className={`mt-2 ${link}`}>
                  Next: {next.name} <ArrowRight aria-hidden="true" size={16} strokeWidth={1.5} />
                </button>
              ) : <p className={`mt-3 text-sm ${t.muted}`}>{finish.text}</p>}
            </Stop>
          </Route>
        </>
      ) : (
        <Route as="ul" className="mt-8">
          <Stop darkMode={darkMode}>
            <h3 className="font-medium">{start.title}</h3>
            <p className={`mt-1 text-sm ${t.muted}`}>{start.text}</p>
            <HandOver t={t}>{start.gives}</HandOver>
          </Stop>
          {team.map((m, i) => (
            <Stop key={m.id} darkMode={darkMode} number={i + 1} color={m.color}>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-medium">
                  {/* the button covers the whole stop */}
                  <button type="button" onClick={() => onPick({ member: m.id })} className="text-left underline-offset-4 outline-none after:absolute after:-inset-x-2 after:-top-2 after:bottom-4 after:rounded-xl focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-gblue group-hover:underline">
                    {m.name}
                  </button>
                </h3>
                <span className={`text-sm ${t.muted}`}>{m.step}</span>
              </div>
              <p className={`mt-1 text-sm ${t.muted}`}>{m.text}</p>
              <HandOver t={t}>{m.gives}</HandOver>
            </Stop>
          ))}
          <Stop darkMode={darkMode} last>
            <h3 className="font-medium">{finish.title}</h3>
            <p className={`mt-1 text-sm ${t.muted}`}>{finish.text}</p>
          </Stop>
        </Route>
      )}
    </section>
  );
};

export default TeamSection;
