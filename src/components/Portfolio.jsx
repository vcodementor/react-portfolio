import { useState } from "react";
import { Theme } from "@astryxdesign/core/theme";
import { googleTheme } from "../theme/google";
import useGlobalState from "../redux/useGlobalState";
import useMarket from "../market/useMarket";
import OfficeScene from "../office/OfficeScene";
import RoomMap from "./RoomMap";
import Navigation from "./Navigation";
import HomeSection from "./HomeSection";
import StackSection from "./StackSection";
import ProjectsSection from "./ProjectsSection";
import MarketSection from "./MarketSection";
import ReviewsSection from "./ReviewsSection";
import BlogsSection from "./BlogsSection";
import ContactSection from "./ContactSection";
import Footer from "./Footer";

const Portfolio = () => {
  const [state, dispatch] = useGlobalState();
  const [symbol, setSymbol] = useState("BTC-USD");
  const market = useMarket(symbol);
  const dark = state.darkMode;

  return (
    <Theme theme={googleTheme} mode={dark ? 'dark' : 'light'}>
      <div className={`relative isolate font-sans min-h-screen overflow-x-clip transition-colors duration-500 ${
        dark ? 'bg-ink text-ink-text' : 'bg-paper-surface text-ink'
      }`}>
        <OfficeScene darkMode={dark} candles={market.candles} />
        <Navigation state={state} dispatch={dispatch} />
        <main className="mx-auto max-w-7xl px-5 sm:px-8 [&>section]:min-h-screen lg:[&>section]:max-w-xl lg:[&>section]:mx-0">
          <HomeSection darkMode={dark} />
          <StackSection darkMode={dark} />
          <ProjectsSection darkMode={dark} />
          <MarketSection darkMode={dark} market={market} symbol={symbol} onSymbol={setSymbol} />
          <ReviewsSection darkMode={dark} />
          <BlogsSection darkMode={dark} />
          <ContactSection darkMode={dark} />
        </main>
        <Footer darkMode={dark} />
        <RoomMap darkMode={dark} />
      </div>
    </Theme>
  );
};

export default Portfolio;
