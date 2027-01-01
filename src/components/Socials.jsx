import { Mail, Linkedin, Twitter, Instagram, Facebook } from 'lucide-react';

const socials = [
  ['Email', Mail, 'mailto:vcodementor@gmail.com'],
  ['LinkedIn', Linkedin, 'https://linkedin.com/in/vcodementor'],
  ['X', Twitter, 'https://x.com/vcodementor'],
  ['Instagram', Instagram, 'https://instagram.com/vcodementor'],
  ['Facebook', Facebook, 'https://facebook.com/vcodementor'],
];

const Socials = ({ darkMode, className = '' }) => (
  <div className={`flex gap-2 ${className}`}>
    {socials.map(([label, Icon, href]) => (
      <a
        key={label}
        href={href}
        aria-label={label}
        target="_blank"
        rel="noopener noreferrer"
        className={`grid h-11 w-11 place-items-center rounded-full border transition-transform hover:-translate-y-1 motion-reduce:transform-none ${
          darkMode ? 'border-ink-muted/30 hover:text-gblue-soft' : 'border-paper-muted/20 bg-paper hover:text-gblue-strong'
        }`}
      >
        <Icon size={19} />
      </a>
    ))}
  </div>
);

export default Socials;
