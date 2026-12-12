import { useEffect, useState } from 'react';

/**
 * Smooth blur-to-sharp entrance for text blocks (React Bits BlurText style).
 */
export function BlurText({ children, className = '', delay = 260 }) {
  const [visible, setVisible] = useState(() =>
    typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (visible) return;
    let id1 = 0;
    const timer = setTimeout(() => {
      id1 = requestAnimationFrame(() => setVisible(true));
    }, delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(id1);
    };
  }, [visible, delay]);

  return (
    <span className={`rb-blur-text${visible ? ' is-visible' : ''} ${className}`.trim()}>
      {children}
    </span>
  );
}
