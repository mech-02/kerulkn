import { useEffect, useRef, useState } from 'react';

/**
 * Interactive dark-grey halftone portrait that dissolves into the crisp cutout
 * under the cursor or on click/tap, with no box border so it blends into the surface.
 */
export function HalftoneReveal({
  src,
  alt,
  dotSize = 6,
  revealRadius = 100,
  className = '',
}) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [revealedAll, setRevealedAll] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = motion.matches;

    const img = new Image();
    img.src = src;
    const imgCanvas = document.createElement('canvas');
    const imgCtx = imgCanvas.getContext('2d');
    const monoCanvas = document.createElement('canvas');
    const monoCtx = monoCanvas.getContext('2d');

    let samples = [];
    let width = 0;
    let height = 0;
    let raf = 0;
    let visible = true;

    const pointer = { x: -999, y: -999, active: false };
    const trail = [];

    const buildSamples = () => {
      if (!img.complete || !img.naturalWidth || !width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      imgCanvas.width = Math.round(width);
      imgCanvas.height = Math.round(height);
      imgCtx.clearRect(0, 0, width, height);

      // Cover-fit portrait anchored toward top for head clearance
      const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (width - dw) / 2;
      const dy = Math.max(height - dh, (height - dh) * 0.12);
      imgCtx.drawImage(img, dx, dy, dw, dh);

      // Build soft dark-grey monochrome silhouette base so face reads as greyscale halftone (not yellow)
      monoCanvas.width = imgCanvas.width;
      monoCanvas.height = imgCanvas.height;
      monoCtx.clearRect(0, 0, width, height);
      monoCtx.filter = 'grayscale(1) contrast(1.08) brightness(0.96)';
      monoCtx.drawImage(imgCanvas, 0, 0);
      monoCtx.filter = 'none';

      const data = imgCtx.getImageData(0, 0, imgCanvas.width, imgCanvas.height).data;
      samples = [];
      const half = dotSize / 2;

      for (let y = half; y < height; y += dotSize) {
        const rowOffset = Math.floor(y / dotSize) % 2 ? dotSize * 0.25 : 0;
        for (let x = half + rowOffset; x < width; x += dotSize) {
          const sx = Math.min(imgCanvas.width - 1, Math.floor(x));
          const sy = Math.min(imgCanvas.height - 1, Math.floor(y));
          const idx = (sy * imgCanvas.width + sx) * 4;
          const a = data[idx + 3] / 255;
          if (a < 0.08) continue;

          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          const darkness = (1 - lum) * a;
          const shade = Math.round(28 + lum * 70);
          samples.push({
            x,
            y,
            radius: Math.max(0.85, darkness * (dotSize * 0.55)),
            color: `rgb(${shade},${shade},${shade})`,
          });
        }
      }
      draw(performance.now());
    };

    const draw = (now) => {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = trail.length - 1; i >= 0; i -= 1) {
        if (now - trail[i].time > 750) trail.splice(i, 1);
      }

      if (reduced || revealedAll) {
        ctx.drawImage(imgCanvas, 0, 0, width, height);
        return;
      }

      // Soft monochrome undertone inside the cutout silhouette only
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.drawImage(monoCanvas, 0, 0, width, height);
      ctx.restore();

      // Dark-grey halftone ink dots
      for (let i = 0; i < samples.length; i += 1) {
        const s = samples[i];
        let reveal = 0;

        if (pointer.active) {
          const d = Math.hypot(s.x - pointer.x, s.y - pointer.y);
          if (d < revealRadius) {
            reveal = Math.max(reveal, 1 - d / revealRadius);
          }
        }
        for (let j = 0; j < trail.length; j += 1) {
          const tp = trail[j];
          const age = 1 - (now - tp.time) / 750;
          const d = Math.hypot(s.x - tp.x, s.y - tp.y);
          if (d < revealRadius * 0.85) {
            reveal = Math.max(reveal, (1 - d / (revealRadius * 0.85)) * age);
          }
        }

        const r = s.radius * (1 - reveal * 0.92);
        if (r <= 0.25) continue;

        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Crisp full-color photo inside cursor reveal circle
      if (pointer.active || trail.length > 0) {
        ctx.save();
        ctx.beginPath();
        if (pointer.active) {
          ctx.moveTo(pointer.x + revealRadius, pointer.y);
          ctx.arc(pointer.x, pointer.y, revealRadius * 0.92, 0, Math.PI * 2);
        }
        for (let j = 0; j < trail.length; j += 1) {
          const tp = trail[j];
          const rad = revealRadius * 0.82 * (1 - (now - tp.time) / 750);
          if (rad > 2) {
            ctx.moveTo(tp.x + rad, tp.y);
            ctx.arc(tp.x, tp.y, rad, 0, Math.PI * 2);
          }
        }
        ctx.clip();
        ctx.drawImage(imgCanvas, 0, 0, width, height);
        ctx.restore();
      }
    };

    const tick = (now) => {
      raf = 0;
      if (!visible || reduced) return;
      draw(now);
      if (pointer.active || trail.length > 0) {
        raf = requestAnimationFrame(tick);
      }
    };

    const ensureTick = () => {
      if (!raf && visible && !reduced) {
        raf = requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      buildSamples();
    };

    img.onload = buildSamples;

    const onMove = (event) => {
      if (reduced || event.pointerType === 'touch') return;
      const rect = wrap.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
      trail.push({ x: pointer.x, y: pointer.y, time: performance.now() });
      if (trail.length > 18) trail.shift();
      ensureTick();
    };

    const onLeave = () => {
      pointer.active = false;
      ensureTick();
    };

    const visObs = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) draw(performance.now());
    });
    visObs.observe(wrap);

    const resizeObs = new ResizeObserver(resize);
    resizeObs.observe(wrap);

    const onMotion = (event) => {
      reduced = event.matches;
      draw(performance.now());
    };

    wrap.addEventListener('pointermove', onMove, { passive: true });
    wrap.addEventListener('pointerleave', onLeave);
    motion.addEventListener('change', onMotion);

    resize();

    return () => {
      cancelAnimationFrame(raf);
      visObs.disconnect();
      resizeObs.disconnect();
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      motion.removeEventListener('change', onMotion);
    };
  }, [src, dotSize, revealRadius, revealedAll]);

  return (
    <div
      ref={wrapRef}
      className={`rb-halftone-frame ${className}`.trim()}
      role="img"
      aria-label={alt}
      onClick={() => setRevealedAll((prev) => !prev)}
      title="Hover or click to reveal portrait"
    >
      <canvas ref={canvasRef} className="rb-halftone-canvas" />
      <span className="rb-halftone-badge">
        {revealedAll ? 'click for halftone' : 'hover to reveal'}
      </span>
    </div>
  );
}
