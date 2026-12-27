const Footer = ({ darkMode }) => (
  <footer className={`px-5 py-10 text-center text-sm ${darkMode ? 'text-ink-muted' : 'text-paper-muted'}`}>
    <a href="#contact" className="mb-3 block text-base font-bold underline">Meet the manager</a>
    © {new Date().getFullYear()} vcodementor. All rights reserved.
  </footer>
);

export default Footer;
