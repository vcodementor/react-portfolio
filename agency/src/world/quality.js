export const firstQuality = ({ width, dpr }) => ({ dpr: Math.min(dpr, width < 1024 ? 1.5 : 2), shadows: true });

export const lowerQuality = ({ dpr }) => (dpr > 1.5 ? { dpr: 1.5, shadows: true } : { dpr: 1, shadows: false });
