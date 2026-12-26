import { tiltHandlers } from '../three/tilt';
import { Card } from "@astryxdesign/core/Card";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Code, Globe, Database, Cloud } from "lucide-react";

const SkillsSection = ({ darkMode }) => {
  const skillCategories = [
    {
      title: "AI/ML",
      icon: <Code className="w-10 h-10" />,
      skills: ['LangChain', 'LangGraph', 'N8N', 'Autogen', 'Prompt Engineering']
    },
    {
      title: "Frontend Development",
      icon: <Globe className="w-10 h-10" />,
      skills: ["React", "Next.js", "Vue", "Angular", "TypeScript", "Tailwind CSS", "Three.js", "Bootstrap", "HTML", "CSS", "Javascript"]
    },
    {
      title: "Backend Development",
      icon: <Database className="w-10 h-10" />,
      skills: ["Node.js", "Python", "PHP", "Express", "Django", "Laravel", "FastAPI",'Flask']
    },
    {
      title: "Web & Mobile Development",
      icon: <Code className="w-10 h-10" />,
      skills: ['Wordpress', 'Shopify', 'Webflow', 'Wix', 'Magento', 'Cordova', 'Ionic', 'React Native']
    },
     {
      title: "Cyber Security & Pen Testing",
      icon: <Cloud className="w-10 h-10" />,
      skills: [    "Monitoring",
        "Splunk", "Wireshark", "Nmap", "Metasploit", "Burp Suite",
        "CloudTrail", "GuardDuty", "SecurityHub",
        "SIEM", "NIST", "ISO 27001", "HIPAA",
        "OWASP ZAP", "Kali Linux", "OpenVAS", "Nessus",
        "Cyber Threat Analysis", "Penetration Testing", "Vulnerability Assessment"]
    },
    {
      title: "Cloud & DevOps",
      icon: <Cloud className="w-10 h-10" />,
      skills: ["AWS", "Azure", "Docker", "Kubernetes", "CI/CD", "Terraform", 'Jenkins', "Monitoring", 'Grafana', 'prometheus', 'Ansible', 'DataDog', 'NewRelic', 'DataBrick']
    },
    
    {
      title: "Digital Marketing",
      icon: <Code className="w-10 h-10" />,
      skills: ['Figma', 'Adobe XD', 'SEO', 'Social Media Marketing', 'Sendgrid', 'Mailchimp','Sendy']
    },
  ];

  return (
    <section className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className={`text-4xl md:text-5xl font-bold mb-4 ${
            darkMode ? "text-white" : "text-ink"
          }`}>
            My <span className={darkMode ? "text-gblue-soft" : "text-gblue-strong"}>Skills</span>
          </h2>
          <p className={`text-lg ${
            darkMode ? "text-ink-text" : "text-paper-muted"
          }`}>
            A broad range of tools and technologies across development and design
          </p>
        </div>

        <Swiper
          spaceBetween={30}
          slidesPerView={1}
          breakpoints={{
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 3 }
          }}
          pagination={{ clickable: true }}
          modules={[Autoplay, Pagination, Navigation]}
          className="h-full"
        >
          {skillCategories.map((category, idx) => (
            <SwiperSlide key={idx} className="h-auto cusotm-swipe">
              <Card
              {...tiltHandlers} className={`flex flex-col h-full p-6 rounded-3xl transition-all duration-300 shadow-md ${
                darkMode
                  ? 'bg-ink-surface border border-ink-muted/30 hover:border-gblue-soft/50'
                  : 'bg-paper border border-paper-muted/20 hover:border-gblue-strong/50'
              }`}>
                <div className={`flex items-center mb-4 gap-3 ${
                  darkMode ? 'text-gblue-soft' : 'text-gblue-strong'
                }`}>
                  {category.icon}
                  <h3 className={`text-xl font-bold ${
                    darkMode ? "text-white" : "text-ink"
                  }`}>
                    {category.title}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {category.skills.map((skill, i) => (
                    <span
                      key={i}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition hover:scale-105 ${
                        darkMode
                          ? 'bg-ink-muted/20 text-ink-text hover:bg-gblue-soft/30 hover:text-gblue-soft'
                          : 'bg-paper-surface text-paper-muted hover:bg-gblue/10 hover:text-gblue-strong'
                      }`}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </Card>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
};

export default SkillsSection;
