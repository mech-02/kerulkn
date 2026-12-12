import { useEffect, useState } from 'react';

/**
 * Smooth vertical slot-style rotating text (React Bits RotatingText style).
 */
export function RotatingText({ texts, interval = 3200, className = '' }) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState('in');

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || texts.length <= 1) return;

    let swapTimer;
    const id = setInterval(() => {
      setPhase('out');
      swapTimer = setTimeout(() => {
        setIndex((prev) => (prev + 1) % texts.length);
        setPhase('in');
      }, 240);
    }, interval);

    return () => {
      clearInterval(id);
      clearTimeout(swapTimer);
    };
  }, [texts, interval]);

  return (
    <span className={`rb-rotating-wrap ${className}`.trim()}>
      <span className={`rb-rotating-item is-${phase}`}>{texts[index]}</span>
    </span>
  );
}
