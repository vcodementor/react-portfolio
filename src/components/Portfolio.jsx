import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Theme } from "@astryxdesign/core/theme";
import { googleTheme } from "../theme/google";
import { currentRoom, rooms, walkedIn } from "../office/path";
import useGlobalState from "../redux/useGlobalState";
import OfficeScene from "../office/OfficeScene";
import Navigation from "./Navigation";
import SidePanel from "./SidePanel";
import Footer from "./Footer";
import Room from "./Room";
import Loader from "./Loader";
import Street from "./Street";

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
    setPanel(true);
  };

  return (
    <Theme theme={googleTheme} mode={dark ? 'dark' : 'light'}>
      <div className={`relative isolate font-sans min-h-screen overflow-x-clip transition-colors duration-500 ${
        dark ? 'bg-ink text-ink-text' : 'bg-paper text-ink'
      }`}>
        <OfficeScene darkMode={dark} panelOpen={immersive && inside && panel} onReady={enterOffice} onPick={openDetails} onProgress={setProgress} onFail={() => setLoading(false)} />
        {loading && <Loader progress={progress} onSkip={() => setLoading(false)} />}
        <Navigation state={state} dispatch={dispatch} here={inside ? id : undefined} />
        {immersive ? (
          <>
            {/* empty: they only give the walk its length */}
            <main>
              <section id="street" aria-label="In front of the office" className="h-[170vh]" />
              {rooms.map(([room, label]) => <section key={room} id={room} aria-label={label} className="h-[160vh]" style={{ scrollMarginTop: 0 }} />)}
            </main>
            {inside
              ? <SidePanel id={id} name={name} open={panel} onToggle={() => setPanel(!panel)} darkMode={dark} pick={pick} onPick={setPick} />
              : <Street darkMode={dark} />}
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
