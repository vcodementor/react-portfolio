// Covers the page while the 3D office downloads. `progress` is 0 to 1.
const Loader = ({ progress, onSkip }) => (
  <div className="fixed inset-0 z-[70] flex flex-col items-center justify-center gap-6 bg-paper text-ink">
    {/* .orbit is styled in public/index.html, which shows it before the scripts arrive */}
    <div aria-hidden="true" className="orbit"><i /><i /><i /><i /><b>AI</b></div>
    <p role="status" className="text-lg font-bold text-ink">Opening my AI office…</p>
    <progress aria-label="Office download" max="1" value={progress} className="loader-progress h-1.5 w-56" />
    <button type="button" onClick={onSkip} className="min-h-[44px] px-4 text-sm font-bold text-gblue-strong">Skip to the page</button>
  </div>
);

export default Loader;
