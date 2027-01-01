"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Theme } from "@astryxdesign/core/theme";
import { googleTheme } from "../theme/built/google";
import { currentRoom, lengthOfRoom, rooms, walkedIn } from "../office/path";
import { discoveries, pickOf } from "../office/picks";
import useGlobalState from "../redux/useGlobalState";
import OfficeScene from "../office/OfficeScene";
import Navigation from "./Navigation";
import SidePanel from "./SidePanel";
import Footer from "./Footer";
import Room from "./Room";
import Loader from "./Loader";
import Street from "./Street";
import Explore from "./Explore";

const Portfolio = () => {
  const [state, dispatch] = useGlobalState();
  const dark = state.darkMode;
  // the classic page shows until the 3D office has loaded, and stays if it cannot
  const [immersive, setImmersive] = useState(false);
  const [here, setHere] = useState(0);
  const [inside, setInside] = useState(true); // false on the street, before the door
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [panel, setPanel] = useState(true);
  const [pick, setPick] = useState(null); // one project, agent, AI system or tab
  const [found, setFound] = useState([]);
  const quiet = useRef(false); // closed by hand: stays closed until asked for
  const stick = useRef({ x: 0, y: 0 });
  const roomAtLoad = useRef(0);
  const [id, name] = rooms[here];

  // every visit starts at the front door, also after a reload in another room
  useLayoutEffect(() => {
    window.history.scrollRestoration = 'manual';
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  useEffect(() => {
    const onScroll = () => {
      setHere(currentRoom());
      setInside(walkedIn() > 0.8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [immersive]);
  useEffect(() => setPick(null), [here]);
  useEffect(() => {
    const key = JSON.stringify(pick);
    if (discoveries.has(key)) setFound((all) => (all.includes(key) ? all : [...all, key]));
  }, [pick]);

  // never hold the page back: a slow connection gets the plain page after a while
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 12000);
    return () => clearTimeout(timer);
  }, []);

  const enterOffice = () => {
    setLoading(false);
    roomAtLoad.current = window.scrollY > 0 ? currentRoom() : 0;
    setImmersive(true);
  };
  // stay in the same room when the page turns into the office
  useLayoutEffect(() => {
    if (immersive && roomAtLoad.current) document.getElementById(rooms[roomAtLoad.current][0])?.scrollIntoView({ behavior: 'instant' });
  }, [immersive]);

  const openDetails = (next) => {
    setPick(next);
    quiet.current = false;
    setPanel(true);
  };
  // the details open at an object or in a doorway, and close on the way to the next
  const arriveAt = (name) => {
    if (name) setPick(pickOf(name)?.pick || null);
    setPanel(Boolean(name) && !quiet.current);
  };
  const togglePanel = () => {
    quiet.current = panel;
    setPanel(!panel);
  };

  return (
    <Theme theme={googleTheme} mode={dark ? 'dark' : 'light'}>
      <div className={`relative isolate font-sans min-h-screen overflow-x-clip transition-colors duration-500 ${
        dark ? 'bg-ink text-ink-text' : 'bg-paper text-ink'
      }`}>
        <OfficeScene darkMode={dark} panelOpen={immersive && inside && panel} onReady={enterOffice} onPick={openDetails} onFocus={arriveAt} stick={stick} onProgress={setProgress} onFail={() => setLoading(false)} />
        {loading && <Loader progress={progress} onSkip={() => setLoading(false)} />}
        <Navigation state={state} dispatch={dispatch} here={inside ? id : undefined} />
        {immersive ? (
          <>
            {/* empty: they only give the walk its length */}
            <main>
              <section id="street" aria-label="In front of the office" className="h-[170vh]" />
              {rooms.map(([room, label]) => <section key={room} id={room} aria-label={label} style={{ height: `${lengthOfRoom(room)}vh`, scrollMarginTop: 0 }} />)}
            </main>
            {inside
              ? <SidePanel id={id} name={name} open={panel} onToggle={togglePanel} darkMode={dark} pick={pick} onPick={setPick} />
              : <Street darkMode={dark} />}
            {inside && <Explore darkMode={dark} found={found.length} stick={stick} panelOpen={panel} />}
          </>
        ) : (
          <>
            <main className="mx-auto max-w-3xl px-5 sm:px-8">
              {rooms.map(([room]) => <Room key={room} id={room} darkMode={dark} pick={pick} onPick={setPick} />)}
            </main>
            <Footer darkMode={dark} />
          </>
        )}
      </div>
    </Theme>
  );
};

export default Portfolio;
