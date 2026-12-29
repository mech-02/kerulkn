import { useEffect, useState } from 'react';

/**
 * Staggered character-by-character entrance animation (React Bits SplitText style).
 * Preserves horizontal layout metrics for headline auto-fitting.
 */
export function SplitText({
  text,
  className = '',
  delay = 35,
  initialDelay = 60,
}) {
  const [visible, setVisible] = useState(() =>
    typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    if (visible) return;
    let id2 = 0;
    const id1 = requestAnimationFrame(() => {
      id2 = requestAnimationFrame(() => setVisible(true));
    });
    return () => {
      cancelAnimationFrame(id1);
      cancelAnimationFrame(id2);
    };
  }, [visible]);

  return (
    <span className={className} aria-label={text}>
      {text.split('').map((char, index) => (
        <span
          key={`${char}-${index}`}
          aria-hidden="true"
          className={`rb-split-char${visible ? ' is-visible' : ''}`}
          style={{
            transitionDelay: `${initialDelay + index * delay}ms`,
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
}
