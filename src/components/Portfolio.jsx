import { Theme } from "@astryxdesign/core/theme";
import { googleTheme } from "../theme/google";
import { useState } from "react";
import useMarket from "../market/useMarket";
import useGlobalState from "../redux/useGlobalState";
import BlogsSection from "./BlogsSection";
import ContactSection from "./ContactSection";
import HomeSection from "./HomeSection";
import ProjectsSection from "./ProjectsSection";
import Navigation from "./Navigation";
import TradingBackground from "./TradingBackground";
import Footer from "./Footer";

const Portfolio = () => {
  const [state, dispatch] = useGlobalState();
  const [symbol, setSymbol] = useState("BTC-USD");
  const market = useMarket(symbol);
  const bullish = (market.quotes[symbol]?.change ?? 0) >= 0;

  const renderSection = () => {
    switch (state.activeSection) {
      case 'home':
        return <HomeSection darkMode={state.darkMode} dispatch={dispatch} market={market} symbol={symbol} onSymbol={setSymbol} />;
      case 'projects':
        return <ProjectsSection darkMode={state.darkMode} />;
      case 'blogs':
        return <BlogsSection darkMode={state.darkMode} />;
      case 'contact':
        return <ContactSection darkMode={state.darkMode} />;
      default:
        return <HomeSection darkMode={state.darkMode} />;
    }
  };

  return (
    <Theme theme={googleTheme} mode={state.darkMode ? 'dark' : 'light'}>
    <div className={`relative isolate font-sans min-h-screen transition-all duration-500 ${
      state.darkMode 
        ? 'bg-ink text-ink-text'
        : 'bg-paper text-ink'
    }`}>
      <TradingBackground darkMode={state.darkMode} candles={market.candles} bullish={bullish} />
      <Navigation state={state} dispatch={dispatch} quotes={market.quotes} />
      <main className="relative z-10">
        {renderSection()}
      </main>
      <Footer state={state} />
    </div>
    </Theme>
  );
};

export default Portfolio;