import HomeSection from './HomeSection';
import TeamSection from './TeamSection';
import ContactSection from './ContactSection';
import ReviewsSection from './ReviewsSection';
import ProjectsSection from './ProjectsSection';
import AiSection from './AiSection';

const sections = {
  home: [HomeSection],
  team: [TeamSection],
  contact: [ContactSection, ReviewsSection],
  projects: [ProjectsSection],
  ai: [AiSection],
};

// The web content of one room.
const Room = ({ id, ...props }) => sections[id].map((Section) => <Section key={Section.name} {...props} />);

export default Room;
