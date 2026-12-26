import { tiltHandlers } from '../three/tilt';
import { Card } from "@astryxdesign/core/Card";
import { ExternalLink } from "lucide-react";

const ProjectsSection = ({ darkMode }) => {
  const projects = [
    {
      title: "E-commerce Platform",
      category: "Full-Stack",
      tech: ["PHP", "React", "My Sql", "Stripe"],
      description: "Modern e-commerce solution with AI recommendations",
      image: "🛒",
      link: "https://www.auroramarine.ca"
    },
    {
      title: "Hotel booking",
      category: "Full-Stack",
      tech: ["PHP", "Wordpress", "MYSQL", "AWS"],
      description: "Patient management system with telemedicine features",
      image: "🏥",
      link: "https://hotelamavi.com/"
    },
    {
      title: "Real Estate Platform",
      category: "Full-Stack",
      tech: ["React", "Nodejs", "MySQL", "Google Maps"],
      description: "Property listing platform with virtual tours",
      image: "🏠",
      link: "https://www.charthome.ca/"
    },
    {
      title: "Tour guide",
      category: "Full-Stack",
      tech: ["Angular", "PHP", "Redis", "Aws"],
      description: "Complete travel booking solution with AI itinerary",
      image: "✈️",
      link: "https://www.shakaguide.com/"
    },
    {
      title: "tour Book",
      category: "Full-Stack",
      tech: ["Vue.js", "PHP", "Docker", "Azure"],
      description: "Multi-platform tour booking management tool",
      image: "📱",
      link: "https://citysightseeingtoronto.com/"
    },
    {
      title: "AI Content Generator",
      category: "AI/ML",
      tech: ["Python", "TensorFlow", "Django", "React"],
      description: "Content generation platform using advanced AI",
      image: "🤖",
      link: "https://vosyn.ai/"
    }
  ];

  return (
    <section className="min-h-screen pt-28 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className={`text-4xl md:text-5xl font-bold mb-6 ${
            darkMode ? 'text-white' : 'text-ink'
          }`}>
            My <span className={`${
              darkMode ? 'text-gblue-soft' : 'text-gblue-strong'
            }`}>Works</span>
          </h2>
          <p className={`text-xl max-w-3xl mx-auto ${
            darkMode ? 'text-ink-muted' : 'text-paper-muted'
          }`}>
            Innovative solutions across various industries
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <a href={project.link} target="_blank" title={project.title} rel="noopener noreferrer">
            <Card
              {...tiltHandlers}
              key={index}
              className={`group relative rounded-2xl p-6 transition-all duration-300 ${
                darkMode
                  ? 'bg-ink-surface/50 border border-ink-muted/30 hover:border-gblue-soft/50 hover:shadow-2xl hover:shadow-gblue-soft/10'
                  : 'bg-white/50 border border-paper-muted/20 hover:border-gblue-strong/50 hover:shadow-2xl hover:shadow-gblue-strong/10'
              } backdrop-blur-sm`}
            >
              <div className="text-4xl mb-4">{project.image}</div>
              <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium mb-3 ${
                darkMode ? 'bg-gblue-soft/20 text-gblue-soft' : 'bg-gblue/10 text-gblue-strong'
              }`}>
                {project.category}
              </div>
              <h3 className={`text-xl font-bold mb-2 ${
                darkMode ? 'text-white' : 'text-ink'
              }`}>
                {project.title}
              </h3>
              <p className={`mb-4 ${
                darkMode ? 'text-ink-muted' : 'text-paper-muted'
              }`}>
                {project.description}
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                {project.tech.map((tech, techIndex) => (
                  <span
                    key={techIndex}
                    className={`px-2 py-1 rounded text-xs ${
                      darkMode
                        ? 'bg-ink-muted/20 text-ink-text'
                        : 'bg-paper-surface text-paper-muted'
                    }`}
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <button className={`flex items-center space-x-2 font-medium transition-all duration-300 ${
                darkMode
                  ? 'text-gblue-soft hover:text-gblue-soft'
                  : 'text-gblue-strong hover:text-gblue-strong'
              }`}>
                <span>View Project</span>
                <ExternalLink size={16}  />
              </button>
            </Card>
            </a>
          ))}

        </div>
    
      </div>
    </section>
  );
};
export default ProjectsSection;