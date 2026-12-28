import { actionsFor } from '../content/contact';

const intro = {
  project: 'Tell me what you want to build. I plan it with you, build it with my AI team, and check every part myself.',
  hiring: "I'm a Full Stack AI Developer. I decide what gets built, check the work and ship it.",
  looking: 'I run this office with a team of AI agents. I decide what gets built, check the work and ship it.',
};

export default function Manager({ visitor }) {
  return (
    <>
      <h2>Hi, I'm Vivek.</h2>
      <p>{intro[visitor ?? 'looking']}</p>
      <h3>How I work</h3>
      <ol className="steps">
        {['Idea', 'Plan', 'Build', 'Test', 'Launch'].map((step) => <li key={step}>{step}</li>)}
      </ol>
      <div className="actions">
        {actionsFor(visitor).map(({ id, label, href }) => <a key={id} className="action" href={href}>{label}</a>)}
      </div>
    </>
  );
}
