import { useEffect, useRef, useState } from 'react';

// Tips content up into place the first time it is scrolled into view.
const Reveal = ({ children, className = '', delay = 0 }) => {
  const ref = useRef(null);
  const [shown, setShown] = useState(!window.IntersectionObserver);

  useEffect(() => {
    if (shown) return undefined;
    const io = new window.IntersectionObserver(
      ([entry]) => entry.isIntersecting && setShown(true),
      { threshold: 0.12 }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [shown]);

  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`reveal ${shown ? 'reveal-in' : ''} ${className}`}>
      {children}
    </div>
  );
};

export default Reveal;
