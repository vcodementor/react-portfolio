import { useState, useEffect } from 'react';
import { Mail, Linkedin, Twitter, Instagram, Facebook } from 'lucide-react';
import { Button } from '@astryxdesign/core/Button';
import MarketPanel from './MarketPanel';
import SkillsSection from './SkillsSection';
import ReviewsSection from './ReviewsSection';

const HomeSection = ({ darkMode, dispatch, market, symbol, onSymbol }) => {
  const skills = ['AI Agents & LLM Apps', 'AI & Machine Learning', 'Full Stack Development', 'Web Development', 'Mobile Application Development', 'E-commerce Solutions', 'SEO', 'Social Media Marketing'];
  const [currentSkill, setCurrentSkill] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSkill((prev) => (prev + 1) % skills.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [skills.length]);

  return (
    <section className="min-h-screen flex items-center justify-center px-4 pt-28">
      <div className="max-w-6xl w-full min-w-0 mx-auto text-center">
        <div className={`inline-block px-4 py-2 rounded-full mb-6 ${
          darkMode ? 'bg-ggreen/20 text-ggreen border border-ggreen/40' : 'bg-ggreen/10 text-[#188038] border border-ggreen/40'
        }`}>
          <span className="text-sm font-medium">Available for hire</span>
        </div>

        <h1 className={`text-5xl md:text-7xl font-bold mb-6 ${
          darkMode ? 'text-white' : 'text-ink'
        }`}>
          Vivek <span className={`${darkMode ? 'text-gblue-soft' : 'text-gblue-strong'}`}>
            Patel
          </span>
        </h1>

        <h1 className={`text-5xl md:text-7xl font-bold mb-6 ${
          darkMode ? 'text-white' : 'text-ink'
        }`}>
          Full Stack AI <span className={`${darkMode ? 'text-gblue-soft' : 'text-gblue-strong'}`}>
            Developer
          </span>
        </h1>

        <div className={`text-xl md:text-2xl mb-8 h-8 ${
          darkMode ? 'text-ink-text' : 'text-paper-muted'
        }`}>
          Specializing in{' '}
          <span className={`font-semibold ${
            darkMode ? 'text-gblue-soft' : 'text-gblue-strong'
          } transition-all duration-500`}>
            {skills[currentSkill]}
          </span>
        </div>

        <p className={`text-lg md:text-xl mb-12 max-w-3xl mx-auto leading-relaxed ${
          darkMode ? 'text-ink-muted' : 'text-paper-muted'
        }`}>
          Building AI-powered products from concept to deployment: agents and LLM apps with LangChain and LangGraph, automation with n8n,
          and the full stack around them, from web and mobile to cloud.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button
            label="View My Work"
            variant="primary"
            className="h-auto px-8 py-4 rounded-lg font-semibold"
            onClick={() => dispatch({ type: 'SET_ACTIVE_SECTION', payload: 'projects' })}
          />
          <Button
            label="Get In Touch"
            variant="secondary"
            className="h-auto px-8 py-4 rounded-lg font-semibold"
            onClick={() => dispatch({ type: 'SET_ACTIVE_SECTION', payload: 'contact' })}
          />
        </div>
        {market && <MarketPanel darkMode={darkMode} symbol={symbol} onSelect={onSymbol} {...market} />}
        <div className="flex justify-center space-x-6 mt-12">
          {[
            { icon: Mail, link: "mailto:vcodementor@gmail.com" },
            {
              icon: Linkedin,
              link: 'https://linkedin.com/in/vcodementor',
            },
            {
              icon: Twitter,
              link: 'https://x.com/vcodementor',
            },
            { icon: Instagram, 
              link: "https://instagram.com/vcodementor" },
            { icon: Facebook, 
              link: "https://facebook.com/vcodementor"
            }
          ].map(({ icon: Icon, link }, index) => (
            <a
              key={index}
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className={`p-3 rounded-lg transition-all duration-300 transform hover:scale-110 ${
                darkMode
                  ? 'bg-ink-surface/50 text-ink-text hover:text-gblue-soft hover:bg-ink-muted/20'
                  : 'bg-paper-surface/50 text-paper-muted hover:text-gblue-strong hover:bg-paper-surface/50'
              }`}
            >
              <Icon size={24} />
            </a>
          ))}
        </div>
        <SkillsSection darkMode={darkMode} />
        <ReviewsSection darkMode={darkMode} />
      </div>
    </section>
  );
};

export default HomeSection;