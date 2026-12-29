import { tone } from './ui';

// The first thing a visitor reads, in front of the building. Scrolling or "Walk in" goes through the door.
const Street = ({ darkMode }) => {
  const t = tone(darkMode);
  return (
    <div className={`rise above-menu fixed inset-x-3 z-40 max-w-md p-6 sm:p-8 lg:inset-x-auto lg:bottom-8 lg:left-8 ${t.panel}`}>
      <p className="flex items-center gap-2 font-medium">
        <span className="h-2.5 w-2.5 rounded-full bg-ggreen" />
        Available for hire
      </p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">Vivek Patel</h1>
      <p className={`mt-2 text-lg font-bold ${t.accent}`}>Full Stack AI Developer</p>
      <p className={`mt-2 leading-relaxed ${t.muted}`}>This is my virtual AI office. Scroll to walk in and meet the team.</p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <a href="#home" className="rounded-full bg-gblue-strong px-7 py-3.5 font-bold text-white">Walk in</a>
        <a href="mailto:vcodementor@gmail.com" className={`px-3 py-3.5 font-bold ${t.accent}`}>Email me</a>
      </div>
    </div>
  );
};

export default Street;
