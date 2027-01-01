import { useEffect, useState } from 'react';

const Footer = ({ darkMode }) => {
  const [year, setYear] = useState(''); // filled in by the browser: the page may have been built last year
  useEffect(() => setYear(new Date().getFullYear()), []);
  return (
    <footer className={`px-5 py-10 text-center text-sm ${darkMode ? 'text-ink-muted' : 'text-paper-muted'}`}>
      <a href="#contact" className="mb-3 block text-base font-bold underline">Contact me</a>
      © {year} vcodementor. All rights reserved.
    </footer>
  );
};

export default Footer;
