import { useEffect, useRef } from 'react';

const SPARK_COLORS = ['#2454F4', '#FFD52E', '#1F1E1A'];

/**
 * Full-viewport click spark burst overlay (React Bits ClickSpark style).
 */
export function ClickSpark({
  sparkCount = 8,
  sparkRadius = 26,
  sparkSize = 9,
  duration = 420,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const sparks = [];
    let raf = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * ratio);
      canvas.height = Math.round(window.innerHeight * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (now) => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        const t = (now - s.start) / duration;
        if (t >= 1) {
          sparks.splice(i, 1);
          continue;
        }
        const eased = 1 - Math.pow(1 - t, 3);
        const dist = eased * sparkRadius;
        const len = sparkSize * (1 - t);
        const x1 = s.x + Math.cos(s.angle) * dist;
        const y1 = s.y + Math.sin(s.angle) * dist;
        const x2 = s.x + Math.cos(s.angle) * (dist + len);
        const y2 = s.y + Math.sin(s.angle) * (dist + len);

        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'square';
        ctx.globalAlpha = 1 - t;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (sparks.length > 0) {
        raf = requestAnimationFrame(draw);
      } else {
        raf = 0;
      }
    };

    const onPointerDown = (event) => {
      const now = performance.now();
      const baseAngle = Math.random() * Math.PI * 2;
      for (let i = 0; i < sparkCount; i += 1) {
        sparks.push({
          x: event.clientX,
          y: event.clientY,
          angle: baseAngle + (i * Math.PI * 2) / sparkCount,
          color: SPARK_COLORS[i % SPARK_COLORS.length],
          start: now,
        });
      }
      if (!raf) raf = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [sparkCount, sparkRadius, sparkSize, duration]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 60,
      }}
    />
  );
}
