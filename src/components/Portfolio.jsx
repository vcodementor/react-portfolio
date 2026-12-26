import { Theme } from "@astryxdesign/core/theme";
import { googleTheme } from "../theme/google";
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

  const renderSection = () => {
    switch (state.activeSection) {
      case 'home':
        return <HomeSection darkMode={state.darkMode} dispatch={dispatch} />;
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
    <div className={`relative isolate min-h-screen transition-all duration-500 ${
      state.darkMode 
        ? 'bg-ink text-ink-text'
        : 'bg-paper text-ink'
    }`}>
      <TradingBackground darkMode={state.darkMode} />
      <Navigation state={state} dispatch={dispatch} />
      <main className="relative z-10">
        {renderSection()}
      </main>
      <Footer state={state} />
    </div>
    </Theme>
  );
};

export default Portfolio;