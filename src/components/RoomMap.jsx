import { useEffect, useRef, useState } from 'react';
import { rooms, stationAt, roomTops } from '../office/path';
import { team } from '../data/team';

// Office directory: shows which room you are in and jumps between rooms.
const guide = {
  home: 'Welcome. Scroll to walk in, or pick a room.',
  contact: 'The manager is in. Say hello.',
  ai: 'This is where the agents are built.',
  stack: 'Servers for everything around the model.',
  projects: 'Click a project to read its story.',
  reviews: 'Take a seat. Clients talk here.',
  blogs: 'Writing, on the shelf.',
  ...Object.fromEntries(team.map((m) => [m.id, `${m.name}: ${m.role}.`])),
};

const RoomMap = ({ darkMode }) => {
  const [here, setHere] = useState(0);
  const menu = useRef(null);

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
      <details ref={menu} className={`rounded-3xl text-sm font-medium backdrop-blur-md ${darkMode ? 'bg-ink-surface/95' : 'bg-paper/95 shadow-lg'}`}>
        <summary className="min-w-[12rem] cursor-pointer px-5 py-3">{rooms[here]?.[1]}</summary>
        <div className="flex max-h-[60vh] flex-col overflow-y-auto px-2 pb-2">
          {rooms.map(([id, name], i) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => { menu.current.open = false; }}
              aria-current={i === here ? 'location' : undefined}
              className={`rounded-full px-3 py-2 ${i === here ? 'bg-gblue-strong text-white' : 'hover:bg-gblue/10'}`}
            >
              {name}
            </a>
          ))}
        </div>
      </details>
    </div>
  );
};

export default RoomMap;
