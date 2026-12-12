import { useEffect } from 'react';

const COLORS = ['#2454F4', '#A8BBFF', '#FFD52E', '#FFF8EA', '#FFFFFF'];
const CELL = 32;
const DEPTH_SELECTORS = [
  ['.card-area', 5],
  ['.sprite-heart', 7],
  ['.sprite-star', 10],
  ['.sprite-cursor', 12],
  ['.sprite-bubble', 8],
  ['.sprite-star-small', 5],
];

/**
 * Drives the interactive grid canvas, edge pixel clusters, parallax depth layers,
 * headline auto-fit, and custom cursor ring within the hero workspace.
 */
export function useWorkspaceScene(stageRef, canvasRef, ringRef) {
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const ring = ringRef.current;
    if (!stage || !canvas) return;

    const ctx = canvas.getContext('2d');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = motion.matches;
    let width = 0;
    let height = 0;
    let clusters = [];
    let zones = [];
    const trails = new Map();
    let raf = 0;
    let measureRaf = 0;
    let last = 0;
    let edgeWidth = 100;
    const scene = { x: 0, y: 0, targetX: 0, targetY: 0, pointerActive: false, time: 0 };

    const depthLayers = DEPTH_SELECTORS
      .map(([selector, depth]) => ({ element: stage.querySelector(selector), depth }))
      .filter((item) => item.element);

    function fitHeadline() {
      const heading = stage.querySelector('#intro-heading');
      const line = heading?.querySelector('.headline-line');
      if (!heading || !line) return;
      heading.style.setProperty('--headline-fit', '1');
      const natural = line.getBoundingClientRect().width;
      if (natural) {
        heading.style.setProperty('--headline-fit', String(heading.clientWidth / natural));
      }
    }

    function parallax(now) {
      const dt = Math.min(now - scene.time || 16, 50);
      scene.time = now;
      const idle = !scene.pointerActive;
      const targetX = reduced ? 0 : idle ? Math.sin(now / 6500) * 0.1 : scene.targetX;
      const targetY = reduced ? 0 : idle ? Math.cos(now / 7400) * 0.09 : scene.targetY;
      const ease = 1 - Math.exp(-dt / 150);
      scene.x += (targetX - scene.x) * ease;
      scene.y += (targetY - scene.y) * ease;

      for (const { element, depth } of depthLayers) {
        element.style.setProperty('--parallax-x', `${scene.x * depth}px`);
        element.style.setProperty('--parallax-y', `${scene.y * depth}px`);
      }

      const cardScene = stage.querySelector('#business-card');
      if (cardScene) {
        cardScene.style.setProperty('--scene-tilt-x', `${-scene.y * 1.6}deg`);
        cardScene.style.setProperty('--scene-tilt-y', `${scene.x * 1.8}deg`);
      }
    }

    function clarity(x, y) {
      let alpha = 1;
      for (const z of zones) {
        const dx = Math.max(z.x - x, 0, x - z.x - z.w);
        const dy = Math.max(z.y - y, 0, y - z.y - z.h);
        const d = Math.hypot(dx, dy);
        if (d < 40) alpha = Math.min(alpha, d / 40);
      }
      return alpha;
    }

    function pixel(x, y, color, alpha, baseClarity) {
      const a = alpha * baseClarity;
      if (a <= 0.01) return;
      ctx.globalAlpha = a;
      ctx.fillStyle = color;
      ctx.fillRect(x + 2 + scene.x * 3, y + 2 + scene.y * 3, CELL - 4, CELL - 4);
    }

    function draw(now) {
      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#1F1E1A10';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = -CELL; x <= width + CELL; x += CELL) {
        ctx.moveTo(x + 0.5 + scene.x * 2, 0);
        ctx.lineTo(x + 0.5 + scene.x * 2, height);
      }
      for (let y = -CELL; y <= height + CELL; y += CELL) {
        ctx.moveTo(0, y + 0.5 + scene.y * 2);
        ctx.lineTo(width, y + 0.5 + scene.y * 2);
      }
      ctx.stroke();

      for (const p of clusters) {
        const twinkle = reduced ? 0.65 : 0.65 + 0.35 * Math.sin(now * 0.001 * p.speed + p.phase);
        const wave = reduced
          ? 0
          : Math.pow(Math.max(0, Math.sin((now / 6000) * Math.PI * 2 - (p.x / width) * Math.PI * 2)), 7);
        pixel(
          p.x,
          p.y,
          wave > 0.5 ? (p.color % 2 ? '#FFD52E' : '#2454F4') : COLORS[p.color],
          twinkle * (0.45 + 0.55 * p.edge),
          p.clarity
        );
      }

      if (!reduced) {
        for (const [key, t] of trails) {
          const life = 1 - (now - t.time) / 600;
          if (life <= 0) {
            trails.delete(key);
            continue;
          }
          pixel(t.x, t.y, t.color, life, t.clarity ?? 1);
        }
      }
      ctx.globalAlpha = 1;
    }

    function measure() {
      fitHeadline();
      const stageRect = stage.getBoundingClientRect();
      width = stageRect.width;
      height = stageRect.height;

      const clusterReach =
        width > 1200
          ? Math.min(448, Math.max(256, width * 0.24))
          : width > 760
            ? width * 0.26
            : width * 0.38;
      edgeWidth = Math.ceil(clusterReach / CELL) * CELL;

      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      zones = [
        ...stage.querySelectorAll(
          '.intro h1,.intro-bottom p,.intro-action,.intro .eyebrow,.edition,.location,.card-hint,.floating-nav'
        ),
      ].map((el) => {
        const r = el.getBoundingClientRect();
        const pad = el.matches('.floating-nav') ? 35 : 15;
        return {
          x: r.left - stageRect.left - pad,
          y: r.top - stageRect.top - 12,
          w: r.width + pad * 2,
          h: r.height + 24,
        };
      });

      const cols = Math.ceil(width / CELL);
      const rows = Math.ceil(height / CELL);
      const band = Math.max(2, Math.ceil(edgeWidth / CELL));
      const connected = new Map();

      function block(col, row, color, edge) {
        if (
          col < 0 ||
          row < 0 ||
          col >= cols ||
          row >= rows ||
          (col * CELL >= edgeWidth && col * CELL < width - edgeWidth)
        ) {
          return;
        }
        connected.set(`${col},${row}`, {
          x: col * CELL,
          y: row * CELL,
          phase: Math.random() * Math.PI * 2,
          speed: 0.7 + Math.random() * 0.8,
          color,
          edge,
        });
      }

      for (const side of [0, 1]) {
        let lane = 1;
        let color = side ? 0 : 2;
        for (let row = 0; row < rows; row++) {
          const previous = lane;
          if (row % 3 === 0) {
            lane = Math.max(0, Math.min(band - 2, lane + (Math.random() > 0.5 ? 1 : -1)));
          }
          for (let c = Math.min(previous, lane); c <= Math.max(previous, lane) + 1; c++) {
            block(side ? cols - 1 - c : c, row, color, 0.95);
          }
          if (row % 5 === 0) {
            color = (color + 1) % 3;
            block(side ? cols - 1 - (lane + 2) : lane + 2, row, 1, 0.65);
          }
          if (Math.random() < 0.55) {
            block(side ? cols - 1 : 0, row, Math.random() < 0.5 ? 0 : 2, 0.9);
          }
        }
      }

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const edge = Math.min(col, cols - 1 - col);
          const vertical = Math.min(row, rows - 1 - row);
          const intensity = Math.max(1 - edge / band, (1 - vertical / 3) * 0.7);
          if (intensity > 0 && Math.random() < Math.pow(intensity, 0.8) * 0.8) {
            block(col, row, Math.floor(Math.random() * 5), intensity);
          }
        }
      }

      clusters = [...connected.values()].map((p) => ({
        ...p,
        clarity: clarity(p.x + CELL / 2, p.y + CELL / 2),
      }));
      stage.querySelectorAll('.sprite').forEach((sprite) => {
        const r = sprite.getBoundingClientRect();
        sprite.style.opacity = String(
          Math.min(0.9, clarity(r.left - stageRect.left + r.width / 2, r.top - stageRect.top + r.height / 2))
        );
      });

      draw(performance.now());
    }

    function tick(now) {
      raf = 0;
      if (document.hidden || reduced) return;
      parallax(now);
      if (now - last > 30) {
        last = now;
        draw(now);
      }
      raf = requestAnimationFrame(tick);
    }

    function start() {
      if (!raf && !document.hidden && !reduced) {
        raf = requestAnimationFrame(tick);
      }
    }

    const onPointerMove = (event) => {
      if (reduced || event.pointerType === 'touch') return;
      const r = stage.getBoundingClientRect();
      const x = Math.floor((event.clientX - r.left) / CELL) * CELL;
      const y = Math.floor((event.clientY - r.top) / CELL) * CELL;
      scene.pointerActive = true;
      scene.targetX = Math.max(-1, Math.min(1, ((event.clientX - r.left) / r.width) * 2 - 1));
      scene.targetY = Math.max(-1, Math.min(1, ((event.clientY - r.top) / r.height) * 2 - 1));
      trails.set(`${x},${y}`, {
        x,
        y,
        time: performance.now(),
        color: (x / CELL + y / CELL) % 3 ? '#2454F4' : '#FFD52E',
        clarity: clarity(x + CELL / 2, y + CELL / 2),
      });
      if (ring) {
        ring.style.transform = `translate(${event.clientX}px,${event.clientY}px)`;
        ring.style.opacity = '1';
      }
    };

    const onPointerLeave = () => {
      if (ring) ring.style.opacity = '0';
      scene.pointerActive = false;
    };

    const interactiveEls = [...stage.querySelectorAll('button,a,[role=button]')];
    const onButtonEnter = () => ring?.classList.add('hovering');
    const onButtonLeave = () => ring?.classList.remove('hovering');
    interactiveEls.forEach((el) => {
      el.addEventListener('pointerenter', onButtonEnter);
      el.addEventListener('pointerleave', onButtonLeave);
    });

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else {
        start();
      }
    };

    const onMotionChange = (event) => {
      reduced = event.matches;
      if (reduced) {
        cancelAnimationFrame(raf);
        raf = 0;
        trails.clear();
        scene.x = scene.y = scene.targetX = scene.targetY = 0;
        parallax(performance.now());
        draw(performance.now());
      } else {
        start();
      }
    };

    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerleave', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);
    motion.addEventListener('change', onMotionChange);

    const scheduleMeasure = () => {
      if (measureRaf) return;
      measureRaf = requestAnimationFrame(() => {
        measureRaf = 0;
        measure();
      });
    };

    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(stage);
    document.fonts?.ready.then(scheduleMeasure);

    measure();
    start();

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(measureRaf);
      observer.disconnect();
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      document.removeEventListener('visibilitychange', onVisibility);
      motion.removeEventListener('change', onMotionChange);
      interactiveEls.forEach((el) => {
        el.removeEventListener('pointerenter', onButtonEnter);
        el.removeEventListener('pointerleave', onButtonLeave);
      });
    };
  }, [stageRef, canvasRef, ringRef]);
}
