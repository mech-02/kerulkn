import { useEffect, useRef, useState } from 'react';

/**
 * Magnetic cursor attraction wrapper for buttons and interactive pills (React Bits Magnet style).
 */
export function Magnet({
  children,
  padding = 48,
  strength = 0.28,
  disabled = false,
  className = '',
}) {
  const ref = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0, active: false });

  useEffect(() => {
    if (disabled) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reduced || !fine) return;

    const onMove = (event) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;

      if (Math.abs(dx) < rect.width / 2 + padding && Math.abs(dy) < rect.height / 2 + padding) {
        setOffset({ x: dx * strength, y: dy * strength, active: true });
      } else {
        setOffset((prev) => (prev.active ? { x: 0, y: 0, active: false } : prev));
      }
    };

    const onLeave = () => setOffset({ x: 0, y: 0, active: false });

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('blur', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('blur', onLeave);
    };
  }, [padding, strength, disabled]);

  return (
    <span
      ref={ref}
      className={`rb-magnet ${className}`.trim()}
      style={{
        display: 'inline-block',
        transform: `translate3d(${offset.x.toFixed(2)}px, ${offset.y.toFixed(2)}px, 0)`,
        transition: offset.active
          ? 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1)'
          : 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
        willChange: 'transform',
      }}
    >
      {children}
    </span>
  );
}
