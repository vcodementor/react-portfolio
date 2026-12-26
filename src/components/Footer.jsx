const Footer = ({ state }) => {


  return (
    <footer className={`p-12 bottom-0 w-full z-50 transition-all duration-300 ${
      state.darkMode ? 'bg-ink/90 border-gblue-soft/20' : 'bg-white/90 border-gblue/30'
    } backdrop-blur-md border-b`}>
        <div className={`text-2xl font-bold ${state.darkMode ? 'text-gblue-soft' : 'text-gblue-strong'}`}>
          <div>
            <p className="text-sm text-paper-muted mt-2">
              © {new Date().getFullYear()} vcodementor. All rights reserved.
            </p>
          </div>
          <div className="flex gap-4">
           
          </div>
        </div>
      </footer>
  );
};

export default Footer;