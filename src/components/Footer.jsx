const Footer = ({ darkMode }) => (
  <footer className={`px-5 py-10 text-center text-sm ${darkMode ? 'text-ink-muted' : 'text-paper-muted'}`}>
    © {new Date().getFullYear()} vcodementor. All rights reserved.
  </footer>
);

export default Footer;
