import { logos } from '../data/logos';

// One technology with its logo; the tile stays white so every logo keeps its own color.
const Skill = ({ name }) => {
  const [Icon, color] = logos[name] || [];
  return (
    <li className="flex min-h-[44px] items-center gap-2.5 rounded-2xl border border-paper-muted/15 bg-paper px-3 py-2 text-sm font-medium text-ink">
      {Icon
        ? <Icon aria-hidden="true" size={22} color={color} className="shrink-0" />
        : <span aria-hidden="true" className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-md bg-gblue/10 text-xs font-bold text-gblue-strong">{name[0]}</span>}
      {name}
    </li>
  );
};

export default Skill;
