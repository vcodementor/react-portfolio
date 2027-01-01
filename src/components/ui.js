// Light Google tints from docs/brand-guidelines.md.
const tints = { blue: 'bg-[#E8F0FE]/90', red: 'bg-[#FCE8E6]/90', yellow: 'bg-[#FEF7E0]/90', green: 'bg-[#E6F4EA]/90' };

export const tone = (dark, color) => ({
  text: dark ? 'text-ink-text' : 'text-ink',
  muted: dark ? 'text-ink-muted' : color ? 'text-ink/75' : 'text-paper-muted',
  accent: dark ? 'text-gblue-soft' : 'text-gblue-strong',
  panel: `rounded-3xl border backdrop-blur-md ${dark ? 'bg-ink-surface/85 border-ink-muted/25' : `${tints[color] || 'bg-paper/85'} border-paper-muted/15 shadow-xl shadow-ink/5`}`,
  chip: `rounded-full px-3 py-1 text-sm ${dark ? 'bg-ink-muted/20 text-ink-text' : color ? 'bg-paper text-ink' : 'bg-paper-surface text-ink'}`,
});
