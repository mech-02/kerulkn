import { useEffect, useRef } from 'react';

/**
 * Interactive halftone dot-wave background (React Bits PatternWaves style).
 * Pauses automatically when off-screen or when reduced motion is preferred.
 */
export function PatternWaves({
  dotColor = '#2454F4',
  accentColor = '#1F1E1A',
  spacing = 26,
  className = '',
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = motion.matches;
    let visible = false;
    let raf = 0;
    let width = 0;
    let height = 0;
    const pointer = { x: -9999, y: -9999, active: false, strength: 0 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (reduced) draw(0);
    };

    const draw = (now) => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      const t = now * 0.0012;
      pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * 0.08;

      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;

      for (let row = 0; row < rows; row += 1) {
        const baseY = row * spacing;
        for (let col = 0; col < cols; col += 1) {
          const baseX = col * spacing;
          const wave1 = Math.sin(col * 0.24 + t + row * 0.14);
          const wave2 = Math.cos(row * 0.22 - t * 0.85 + col * 0.1);
          const swell = (wave1 + wave2) * 0.5;

          let ripple = 0;
          if (pointer.strength > 0.01) {
            const dx = baseX - pointer.x;
            const dy = baseY - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 220) {
              ripple = Math.sin(dist * 0.06 - t * 5) * (1 - dist / 220) * pointer.strength;
            }
          }

          const energy = swell + ripple * 1.4;
          const radius = Math.max(1.2, 2.8 + energy * 2.2);
          const px = baseX + swell * 4;
          const py = baseY + Math.cos(col * 0.18 + t) * 4;

          ctx.globalAlpha = Math.max(0.09, Math.min(0.32, 0.16 + energy * 0.09));
          ctx.fillStyle = energy > 0.35 ? dotColor : accentColor;
          ctx.beginPath();
          ctx.arc(px, py, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now) => {
      raf = 0;
      if (!visible || reduced || document.hidden) return;
      draw(now);
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!raf && visible && !reduced && !document.hidden) {
        raf = requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        if (visible) start();
        else {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    const parent = canvas.parentElement;
    const onMove = (event) => {
      if (reduced || event.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else {
        start();
      }
    };

    const onMotion = (event) => {
      reduced = event.matches;
      if (reduced) {
        cancelAnimationFrame(raf);
        raf = 0;
        draw(0);
      } else {
        start();
      }
    };

    const resizeObs = new ResizeObserver(resize);
    resizeObs.observe(canvas);
    parent?.addEventListener('pointermove', onMove, { passive: true });
    parent?.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVisibility);
    motion.addEventListener('change', onMotion);

    resize();

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      resizeObs.disconnect();
      parent?.removeEventListener('pointermove', onMove);
      parent?.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      motion.removeEventListener('change', onMotion);
    };
  }, [dotColor, accentColor, spacing]);

  return <canvas ref={canvasRef} className={`rb-pattern-waves ${className}`.trim()} aria-hidden="true" />;
}
