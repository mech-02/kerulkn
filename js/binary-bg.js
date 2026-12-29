/**
 * Cursor-reactive left & right binary bit columns (0 / 1).
 * - Smoothly transitions into glowing Matrix/terminal GREEN cascading digits in ERROR mode
 * - Organically flips bits over time and reacts to pointer proximity, velocity, and click waves
 * - DPR-scaled 60fps Canvas
 */
(function (global) {
  "use strict";
  const KaiSite = (global.KaiSite = global.KaiSite || {});

  function initBinaryColumns(canvas) {
    if (!canvas) return null;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return null;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let cells = [];
    let fontSize = 13;
    let rowCount = 1;

    // Smooth dark/green ERROR mode interpolation (0 = light studio slate, 1 = dark green code)
    let errorTarget = 0;
    let errorMix = 0;

    // Smooth pointer state
    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      speed: 0,
      active: false,
    };

    const waves = [];

    function buildGrid() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isMobile = width < 640;
      const isNarrow = width < 820;
      fontSize = isMobile ? 10 : isNarrow ? 11 : Math.round(Math.max(12, Math.min(14.5, width * 0.0095)));
      const colStep = fontSize * 1.18;
      const rowStep = fontSize * 1.38;
      const colsPerSide = isMobile ? 2 : isNarrow ? 4 : Math.max(7, Math.min(9, Math.round((width * 0.092) / colStep)));
      rowCount = Math.ceil(height / rowStep) + 1;

      cells = [];
      const marginX = isMobile ? 4 : isNarrow ? 6 : 10;

      const addBand = (side) => {
        for (let c = 0; c < colsPerSide; c++) {
          const edgeRatio = c / Math.max(1, colsPerSide - 1);
          const x = side === "left"
            ? marginX + c * colStep
            : width - marginX - (c + 1) * colStep + colStep * 0.35;
          const colPhase = Math.random() * 100;
          const colSpeed = 6 + Math.random() * 9;

          for (let r = 0; r < rowCount; r++) {
            const y = 14 + r * rowStep;
            const vNorm = y / Math.max(1, height);
            const bottomFade = vNorm > 0.84 ? 1 - ((vNorm - 0.84) / 0.16) * (edgeRatio * 0.85) : 1;
            const mobileAtten = isMobile ? 0.58 : 1;
            const baseAlpha = Math.max(0.025, (1 - edgeRatio * 0.88) ** 1.35 * 0.44 * bottomFade * mobileAtten);

            if (baseAlpha < 0.035 && Math.random() < 0.45) continue;

            cells.push({
              x,
              y,
              row: r,
              colPhase,
              colSpeed,
              edgeRatio,
              dx: 0,
              dy: 0,
              bit: Math.random() < 0.5 ? "0" : "1",
              baseAlpha,
              energy: 0,
              spark: 0,
              nextFlip: performance.now() + 280 + Math.random() * 2800,
            });
          }
        }
      };

      addBand("left");
      addBand("right");
    }

    window.addEventListener("resize", buildGrid, { passive: true });

    window.addEventListener("pointermove", (e) => {
      const nx = e.clientX;
      const ny = e.clientY;
      if (pointer.active) {
        pointer.vx = nx - pointer.x;
        pointer.vy = ny - pointer.y;
        pointer.speed = Math.min(48, Math.hypot(pointer.vx, pointer.vy));
      }
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;
    }, { passive: true });

    window.addEventListener("pointerleave", () => {
      pointer.active = false;
    });

    window.addEventListener("pointerdown", (e) => {
      if (reducedMotion) return;
      waves.push({
        x: e.clientX,
        y: e.clientY,
        radius: 0,
        maxRadius: Math.max(width, height) * 0.52,
        born: performance.now(),
      });
    }, { passive: true });

    buildGrid();

    let rafId = 0;

    function render(now) {
      ctx.clearRect(0, 0, width, height);
      ctx.font = `500 ${fontSize}px "JetBrains Mono", monospace`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";

      // Smoothly transition between normal silver-studio slate and dark-mode neon green code!
      errorMix += (errorTarget - errorMix) * 0.075;
      if (Math.abs(errorTarget - errorMix) < 0.002) errorMix = errorTarget;

      pointer.speed *= 0.88;
      const radius = Math.max(150, Math.min(235, width * 0.16));
      const radiusSq = radius * radius;
      const sec = now * 0.001;

      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.radius = (now - w.born) * 0.85;
        if (w.radius > w.maxRadius) waves.splice(i, 1);
      }

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];

        // Ambient bit ticking (speeds up dynamically during green ERROR code mode!)
        if (now >= cell.nextFlip) {
          cell.bit = cell.bit === "0" ? "1" : "0";
          const speedMult = 1 - errorMix * 0.72;
          const baseDelay = reducedMotion
            ? 2400 + Math.random() * 4200
            : (360 + Math.random() * 2200) * speedMult;
          cell.nextFlip = now + Math.max(90, baseDelay);
        }

        // Subtle vertical Matrix rain pulse down each column when in ERROR mode
        let rainPulse = 0;
        if (errorMix > 0.02 && !reducedMotion) {
          const headRow = (sec * cell.colSpeed + cell.colPhase) % (rowCount + 12);
          const distFromHead = headRow - cell.row;
          if (distFromHead >= 0 && distFromHead < 9) {
            rainPulse = (1 - distFromHead / 9) ** 1.6 * errorMix;
          }
        }

        // Cursor proximity reaction
        let targetDx = 0;
        let targetDy = 0;
        let prox = 0;

        if (pointer.active) {
          const rx = cell.x - pointer.x;
          const ry = cell.y - pointer.y;
          const distSq = rx * rx + ry * ry;
          if (distSq < radiusSq) {
            const dist = Math.sqrt(distSq);
            prox = 1 - dist / radius;
            const eased = prox * prox;

            const flipChance = (reducedMotion ? 0.04 : 0.12 + pointer.speed * 0.012) * eased;
            if (Math.random() < flipChance) {
              cell.bit = cell.bit === "0" ? "1" : "0";
              if (pointer.speed > 4 && prox > 0.55 && KaiSite.sound) {
                KaiSite.sound.playBitTick(pointer.speed);
              }
            }

            cell.energy = Math.max(cell.energy, eased);

            if (prox > 0.55 && Math.random() < 0.06) {
              cell.spark = Math.random() < 0.75 ? 1 : 2;
            }

            if (!reducedMotion && dist > 1) {
              const push = eased * (6.5 + pointer.speed * 0.18);
              targetDx = (rx / dist) * push;
              targetDy = (ry / dist) * push;
            }
          }
        }

        // Click wave excitement
        for (let wi = 0; wi < waves.length; wi++) {
          const w = waves[wi];
          const dist = Math.hypot(cell.x - w.x, cell.y - w.y);
          const band = Math.abs(dist - w.radius);
          if (band < 38) {
            const strength = (1 - band / 38) * (1 - w.radius / w.maxRadius);
            if (Math.random() < 0.35 * strength) {
              cell.bit = cell.bit === "0" ? "1" : "0";
            }
            cell.energy = Math.max(cell.energy, strength * 0.9);
            if (strength > 0.45) cell.spark = 1;
          }
        }

        cell.dx += (targetDx - cell.dx) * 0.16;
        cell.dy += (targetDy - cell.dy) * 0.16;
        cell.energy *= 0.91;
        if (cell.energy < 0.08) cell.spark = 0;

        // Smooth blended slate -> crisp emerald terminal GREEN on bright white studio background during ERROR!
        const baseLightA = cell.baseAlpha;
        const baseErrA = Math.min(0.92, cell.baseAlpha * 1.68 + rainPulse * 0.56);
        const mixedBaseA = baseLightA + (baseErrA - baseLightA) * errorMix;
        const alpha = Math.min(0.98, mixedBaseA + cell.energy * 0.55);

        if (errorMix > 0.05) {
          const normR = 36;
          const normG = 42;
          const normB = 52;

          // Rich crisp matrix emerald green tuned cleanly for bright silver-white studio!
          let errR = 14 + rainPulse * 22;
          let errG = 142 + rainPulse * 68;
          let errB = 64 + rainPulse * 36;

          if (cell.energy > 0.18) {
            const t = Math.min(1, cell.energy * 1.2);
            if (cell.spark === 2) {
              errR = 224;
              errG = 34;
              errB = 48;
            } else {
              errR = Math.round(errR + (10 - errR) * t);
              errG = Math.round(errG + (186 - errG) * t);
              errB = Math.round(errB + (78 - errB) * t);
            }
          }

          const r = Math.round(normR + (errR - normR) * errorMix);
          const g = Math.round(normG + (errG - normG) * errorMix);
          const b = Math.round(normB + (errB - normB) * errorMix);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        } else if (cell.spark === 2 && cell.energy > 0.25) {
          ctx.fillStyle = `rgba(218, 146, 12, ${Math.min(0.95, alpha + 0.15)})`;
        } else if (cell.energy > 0.16) {
          const t = Math.min(1, cell.energy * 1.15);
          const r = Math.round(36 + (31 - 36) * t);
          const g = Math.round(42 + (80 - 42) * t);
          const b = Math.round(52 + (200 - 52) * t);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        } else {
          ctx.fillStyle = `rgba(36, 42, 52, ${alpha})`;
        }

        ctx.fillText(cell.bit, cell.x + cell.dx, cell.y + cell.dy);
      }

      rafId = requestAnimationFrame(render);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else {
        rafId = requestAnimationFrame(render);
      }
    });

    rafId = requestAnimationFrame(render);

    return {
      setErrorMode: (active) => {
        errorTarget = active ? 1 : 0;
      },
      getErrorMix: () => errorMix,
    };
  }

  KaiSite.initBinaryColumns = initBinaryColumns;
})(window);
