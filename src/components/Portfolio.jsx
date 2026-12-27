import { Theme } from "@astryxdesign/core/theme";
import { googleTheme } from "../theme/google";
import useGlobalState from "../redux/useGlobalState";
import OfficeScene from "../office/OfficeScene";
import RoomMap from "./RoomMap";
import Navigation from "./Navigation";
import HomeSection from "./HomeSection";
import AiSection from "./AiSection";
import StackSection from "./StackSection";
import ProjectsSection from "./ProjectsSection";
import ReviewsSection from "./ReviewsSection";
import BlogsSection from "./BlogsSection";
import ContactSection from "./ContactSection";
import Footer from "./Footer";
import TeamSection from "./TeamSection";
import { team } from "../data/team";

const Portfolio = () => {
  const [state, dispatch] = useGlobalState();
  const dark = state.darkMode;

  return (
    <Theme theme={googleTheme} mode={dark ? 'dark' : 'light'}>
      <div className={`relative isolate font-sans min-h-screen overflow-x-clip transition-colors duration-500 ${
        dark ? 'bg-ink text-ink-text' : 'bg-paper text-ink'
      }`}>
        <OfficeScene darkMode={dark} />
        <div aria-hidden="true" className="progress" />
        <Navigation state={state} dispatch={dispatch} />
        <main className="mx-auto max-w-7xl px-5 sm:px-8 [&>section]:min-h-screen lg:[&>section]:max-w-xl lg:[&>section]:mx-0">
          <HomeSection darkMode={dark} />
          <ContactSection darkMode={dark} />
          <AiSection darkMode={dark} />
          <StackSection darkMode={dark} />
          <ProjectsSection darkMode={dark} />
          {team.map((member, i) => <TeamSection key={member.id} member={member} first={i === 0} darkMode={dark} />)}
          <ReviewsSection darkMode={dark} />
          <BlogsSection darkMode={dark} />
        </main>
        <Footer darkMode={dark} />
        <RoomMap darkMode={dark} />
      </div>
    </Theme>
  );
};

export default Portfolio;
