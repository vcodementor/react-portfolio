export const tone = (dark) => ({
  text: dark ? 'text-ink-text' : 'text-ink',
  muted: dark ? 'text-ink-muted' : 'text-paper-muted',
  accent: dark ? 'text-gblue-soft' : 'text-gblue-strong',
  panel: `rounded-3xl border backdrop-blur-md ${dark ? 'bg-ink-surface/85 border-ink-muted/25' : 'bg-paper/85 border-paper-muted/15 shadow-xl shadow-ink/5'}`,
  chip: `rounded-full px-3 py-1 text-sm ${dark ? 'bg-ink-muted/20 text-ink-text' : 'bg-paper-surface text-ink'}`,
});
