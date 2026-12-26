import { useEffect, useState } from 'react';
import { rooms, stationAt, roomTops } from '../office/path';

// Floor plan: shows which room you are in and jumps between rooms.
const guide = {
  home: 'Hi, I am your guide. Scroll to walk in.',
  ai: 'This is where the agents are built.',
  stack: 'Servers for everything around the model.',
  projects: 'Six projects, live on the wall.',
  reviews: 'Take a seat. Clients talk here.',
  blogs: 'Writing, on the shelf.',
  contact: 'Say hello at the desk.',
};

const RoomMap = ({ darkMode }) => {
  const [here, setHere] = useState(0);

  useEffect(() => {
    const onScroll = () =>
      setHere(Math.round(stationAt(roomTops(), window.scrollY, window.innerHeight * 0.9)));
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-40 hidden flex-col items-end gap-2 lg:flex">
      <p key={here} className={`rise rounded-2xl rounded-br-sm px-4 py-2 text-sm ${darkMode ? 'bg-gblue-soft text-ink' : 'bg-gblue-strong text-white'}`}>
        {guide[rooms[here]?.[0]]}
      </p>
    <div className={`flex items-center gap-3 rounded-full px-4 py-2 text-sm font-medium backdrop-blur-md ${
      darkMode ? 'bg-ink-surface/90' : 'bg-paper/90 shadow-lg'
    }`}>
      <span className="min-w-[8rem]">{rooms[here]?.[1]}</span>
      {rooms.map(([id, name], i) => (
        <a
          key={id}
          href={`#${id}`}
          aria-label={name}
          aria-current={i === here ? 'location' : undefined}
          className={`h-3 rounded-full transition-all ${i === here ? 'w-8 bg-gblue-strong' : 'w-3 bg-paper-muted/40'}`}
        />
      ))}
    </div>
    </div>
  );
};

export default RoomMap;
