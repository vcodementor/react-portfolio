import Socials from './Socials';
import Reveal from '../hooks/Reveal';
import { tone } from './ui';
import { resumeUrl } from '../data/team';

const map = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d369115.04650811513!2d-80.00122787362278!3d43.71654840893945!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89d4cb90d7c63ba5%3A0x323555502ab4c477!2sToronto%2C%20ON!5e0!3m2!1sen!2sca!4v1749581051176!5m2!1sen!2sca';

const ContactSection = ({ darkMode }) => {
  const t = tone(darkMode, 'blue');
  return (
    <section id="contact" className="py-24">
      <Reveal>
        <div className={`${t.panel} grid gap-8 overflow-hidden p-8`}>
          <div className="self-center">
            <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">Manager: Vivek Patel</h2>
            <p className={`mt-4 text-lg ${t.muted}`}>Full Stack AI Developer. I lead this office: I decide what gets built, check the work and ship it. Available for hire.</p>
            <a href="mailto:vcodementor@gmail.com" className="mt-6 inline-block rounded-full bg-gblue-strong px-7 py-3.5 font-bold text-white">Email me</a>
            {resumeUrl && <a href={resumeUrl} className={`ml-3 inline-block font-bold underline ${t.accent}`}>Resume</a>}
            <Socials darkMode={darkMode} className="mt-6" />
          </div>
          <iframe src={map} title="Map of Toronto" className="h-80 w-full rounded-2xl border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </Reveal>
    </section>
  );
};

export default ContactSection;
