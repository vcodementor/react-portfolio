import { visitors } from '../content/visitors';

export default function Reception({ visitor, onChoose }) {
  return (
    <>
      <h2>Welcome to VcodeMentor. How can I help?</h2>
      <div className="choices">
        {visitors.map(([id, label]) => (
          <button key={id} type="button" className="choice" aria-pressed={visitor === id} onClick={() => onChoose(id)}>
            {label}
          </button>
        ))}
      </div>
    </>
  );
}
