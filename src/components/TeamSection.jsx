import Reveal from '../hooks/Reveal';
import { tone } from './ui';

const TeamSection = ({ member, first, darkMode }) => {
  const t = tone(darkMode, member.tone);
  return (
    <section id={member.id} className="flex flex-col justify-center py-24">
      {first && <p className={`mb-4 text-lg font-bold ${t.accent}`}>AI tools I work with</p>}
      <Reveal>
        <div className={`${t.panel} max-w-md border-l-8 p-7`} style={{ borderLeftColor: member.color }}>
          <h2 className="text-4xl font-bold tracking-tight">{member.name}</h2>
          <p className="mt-1 font-bold">{member.role}</p>
          <p className={`mt-3 text-lg ${t.muted}`}>{member.text}</p>
        </div>
      </Reveal>
    </section>
  );
};

export default TeamSection;
