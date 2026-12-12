import { useEffect, useRef } from 'react';

const TOKENS = [
  { label: 'Flutter · Mobile', bg: '#2454F4', fg: '#FFF8EA' },
  { label: 'Laravel · PHP', bg: '#1F1E1A', fg: '#FFF8EA' },
  { label: '4,000+ Submissions', bg: '#FFD52E', fg: '#1F1E1A' },
  { label: '81% AI Automated', bg: '#FFF8EA', fg: '#1F1E1A' },
  { label: 'iPOSB Logistics', bg: '#2454F4', fg: '#FFF8EA' },
  { label: 'Palm Oil Mill ERP', bg: '#1F1E1A', fg: '#FFF8EA' },
  { label: 'STEM Virtual Lab', bg: '#FFD52E', fg: '#1F1E1A' },
  { label: 'Apploqic PLT', bg: '#FFF8EA', fg: '#1F1E1A' },
  { label: 'REST APIs', bg: '#2454F4', fg: '#FFF8EA' },
  { label: 'Python · AI', bg: '#1F1E1A', fg: '#FFF8EA' },
  { label: 'React · UI/UX', bg: '#FFD52E', fg: '#1F1E1A' },
  { label: 'UMS · CGPA 3.24', bg: '#FFF8EA', fg: '#1F1E1A' },
];

/**
 * Interactive 2D gravity drop-box: milestone & stack pills fall from the top
 * when scrolled into view, bounce off walls and each other, and can be dragged/tossed.
 */
export function PhysicsDropBox() {
  const arenaRef = useRef(null);
  const pillRefs = useRef([]);

  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena) return;

    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = motion.matches;
    let width = arena.clientWidth || 800;
    let height = arena.clientHeight || 240;
    let visible = false;
    let hasDropped = false;
    let raf = 0;
    let dragIdx = -1;
    let dragOffX = 0;
    let dragOffY = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const bodies = TOKENS.map((_, idx) => {
      const el = pillRefs.current[idx];
      const w = el?.offsetWidth || 136;
      const h = el?.offsetHeight || 38;
      return {
        x: 30 + ((idx * 97) % Math.max(80, width - w - 60)),
        y: -70 - idx * 42,
        vx: (Math.random() - 0.5) * 4,
        vy: 0,
        w,
        h,
        angle: (Math.random() - 0.5) * 0.25,
        va: (Math.random() - 0.5) * 0.02,
      };
    });

    const syncSizes = () => {
      width = arena.clientWidth || 800;
      height = arena.clientHeight || 240;
      bodies.forEach((b, idx) => {
        const el = pillRefs.current[idx];
        if (!el) return;
        b.w = el.offsetWidth;
        b.h = el.offsetHeight;
        if (reduced) {
          const cols = Math.max(2, Math.floor(width / 170));
          const col = idx % cols;
          const row = Math.floor(idx / cols);
          b.x = 18 + col * ((width - 36) / cols);
          b.y = 20 + row * 52;
          b.angle = 0;
          el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0)`;
        }
      });
    };

    const step = () => {
      raf = 0;
      if (!visible || reduced || document.hidden) return;

      const gravity = 0.42;
      const bounce = 0.58;
      const friction = 0.992;

      for (let i = 0; i < bodies.length; i += 1) {
        const b = bodies[i];
        if (i === dragIdx) continue;

        b.vy += gravity;
        b.vx *= friction;
        b.vy *= friction;
        b.x += b.vx;
        b.y += b.vy;
        b.angle += b.va;
        b.va *= 0.96;

        // Floor & ceiling
        if (b.y + b.h > height - 8) {
          b.y = height - 8 - b.h;
          b.vy *= -bounce;
          b.vx *= 0.94;
          b.va = b.vx * 0.008;
          if (Math.abs(b.vy) < 0.6) b.vy = 0;
        }
        // Left & right walls
        if (b.x < 8) {
          b.x = 8;
          b.vx *= -bounce;
        } else if (b.x + b.w > width - 8) {
          b.x = width - 8 - b.w;
          b.vx *= -bounce;
        }
      }

      // Simple AABB separation & impulse between pills
      for (let i = 0; i < bodies.length; i += 1) {
        for (let j = i + 1; j < bodies.length; j += 1) {
          const a = bodies[i];
          const b = bodies[j];
          const ax = a.x + a.w / 2;
          const ay = a.y + a.h / 2;
          const bx = b.x + b.w / 2;
          const by = b.y + b.h / 2;
          const ox = (a.w + b.w) / 2 - Math.abs(ax - bx);
          const oy = (a.h + b.h) / 2 - Math.abs(ay - by);

          if (ox > 0 && oy > 0) {
            if (ox < oy) {
              const sign = ax < bx ? -1 : 1;
              if (i !== dragIdx) a.x += sign * ox * 0.5;
              if (j !== dragIdx) b.x -= sign * ox * 0.5;
              const tmp = a.vx;
              a.vx = b.vx * 0.7;
              b.vx = tmp * 0.7;
            } else {
              const sign = ay < by ? -1 : 1;
              if (i !== dragIdx) a.y += sign * oy * 0.5;
              if (j !== dragIdx) b.y -= sign * oy * 0.5;
              const tmp = a.vy;
              a.vy = b.vy * 0.65;
              b.vy = tmp * 0.65;
            }
          }
        }
      }

      for (let i = 0; i < bodies.length; i += 1) {
        const el = pillRefs.current[i];
        const b = bodies[i];
        if (!el) continue;
        el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(3)}rad)`;
      }

      raf = requestAnimationFrame(step);
    };

    const start = () => {
      if (!raf && visible && !reduced && !document.hidden) {
        raf = requestAnimationFrame(step);
      }
    };

    const dropAll = () => {
      syncSizes();
      bodies.forEach((b, idx) => {
        b.x = 24 + ((idx * 103) % Math.max(80, width - b.w - 48));
        b.y = -50 - idx * 38;
        b.vx = (Math.random() - 0.5) * 5;
        b.vy = Math.random() * 2;
        b.angle = (Math.random() - 0.5) * 0.3;
      });
    };

    const obs = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting);
        if (visible) {
          if (!hasDropped) {
            hasDropped = true;
            dropAll();
          }
          start();
        } else {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(arena);

    const onMove = (event) => {
      if (dragIdx === -1) return;
      const rect = arena.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      const b = bodies[dragIdx];
      b.vx = (px - lastPointerX) * 0.85;
      b.vy = (py - lastPointerY) * 0.85;
      b.x = Math.max(8, Math.min(width - b.w - 8, px - dragOffX));
      b.y = Math.max(8, Math.min(height - b.h - 8, py - dragOffY));
      lastPointerX = px;
      lastPointerY = py;
    };

    const onUp = () => {
      dragIdx = -1;
    };

    const onResize = new ResizeObserver(syncSizes);
    onResize.observe(arena);

    const onPointerDownArena = (event) => {
      const target = event.target.closest('[data-pill-idx]');
      if (!target) return;
      const idx = Number(target.dataset.pillIdx);
      const rect = arena.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      dragIdx = idx;
      dragOffX = px - bodies[idx].x;
      dragOffY = py - bodies[idx].y;
      lastPointerX = px;
      lastPointerY = py;
      bodies[idx].vx = 0;
      bodies[idx].vy = 0;
    };

    const onMotion = (event) => {
      reduced = event.matches;
      syncSizes();
      if (!reduced) start();
    };

    arena.addEventListener('pointerdown', onPointerDownArena);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    motion.addEventListener('change', onMotion);

    syncSizes();

    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
      onResize.disconnect();
      arena.removeEventListener('pointerdown', onPointerDownArena);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      motion.removeEventListener('change', onMotion);
    };
  }, []);

  return (
    <div className="physics-wrap">
      <div className="physics-head">
        <span>EXPERIENCE &amp; MILESTONES · DRAG &amp; TOSS</span>
        <small>Apploqic Technologies PLT · Royal Malaysian Customs · UMS</small>
      </div>
      <div ref={arenaRef} className="physics-arena">
        {TOKENS.map((token, idx) => (
          <div
            key={token.label}
            ref={(el) => {
              pillRefs.current[idx] = el;
            }}
            data-pill-idx={idx}
            className="physics-pill"
            style={{ background: token.bg, color: token.fg }}
          >
            {token.label}
          </div>
        ))}
      </div>
    </div>
  );
}
