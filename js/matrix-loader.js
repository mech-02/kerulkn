/**
 * Minimal Centered Low-Opacity Hacker Digit Glitch Preloader for KERUL.KN
 * - No box, no mascot, no chrome: just low-opacity glitching binary/hex digits focused at center
 * - Waits for critical fonts + hero CRT image decode (min 1.1s, max 1.85s)
 * - Click or Escape skips immediately; stops rAF completely once dismissed
 */
(function (global) {
  "use strict";

  const loaderEl = document.getElementById("matrix-loader");
  const canvas = document.getElementById("matrix-rain-canvas");
  const codeEl = document.getElementById("matrix-glitch-code");
  const pctEl = document.getElementById("matrix-pct");

  if (!loaderEl) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let dismissed = false;
  let rafId = 0;

  document.documentElement.classList.add("is-booting");

  function finishLoader({ instant = false } = {}) {
    if (dismissed) return;
    dismissed = true;

    if (pctEl) pctEl.textContent = "100%";
    if (codeEl) {
      codeEl.textContent = "KERUL.KN";
      codeEl.setAttribute("data-text", "KERUL.KN");
    }

    const cleanup = () => {
      cancelAnimationFrame(rafId);
      document.documentElement.classList.remove("is-booting");
      loaderEl.classList.add("is-gone");
      loaderEl.setAttribute("aria-hidden", "true");
    };

    if (instant || reducedMotion) {
      loaderEl.classList.add("is-exiting");
      window.setTimeout(cleanup, 150);
      return;
    }

    window.setTimeout(() => {
      loaderEl.classList.add("is-exiting");
      window.setTimeout(cleanup, 420);
    }, 90);
  }

  loaderEl.addEventListener("click", () => finishLoader({ instant: true }));
  window.addEventListener("keydown", (e) => {
    if (!dismissed && (e.key === "Escape" || e.key === "Enter" || e.key === " ")) {
      finishLoader({ instant: true });
    }
  });

  if (reducedMotion) {
    window.setTimeout(() => finishLoader({ instant: true }), 160);
    return;
  }

  const ctx = canvas ? canvas.getContext("2d", { alpha: false }) : null;
  const chars = "01010101100101ABCDEF0123456789";
  let width = 0;
  let height = 0;
  let fontSize = 14;
  let cols = 0;
  let rows = 0;
  let grid = [];

  function initGrid() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    fontSize = width < 640 ? 12 : 14;
    cols = Math.ceil(width / (fontSize * 0.95));
    rows = Math.ceil(height / (fontSize * 1.35));
    grid = new Array(cols * rows);
    for (let i = 0; i < grid.length; i++) {
      grid[i] = chars.charAt((Math.random() * chars.length) | 0);
    }
  }

  initGrid();
  window.addEventListener("resize", () => {
    if (!dismissed) initGrid();
  }, { passive: true });

  // Track real readiness: fonts + hero Kai CRT image
  let assetsReady = false;
  const fontWait = document.fonts && document.fonts.ready
    ? document.fonts.ready.catch(() => {})
    : Promise.resolve();

  const heroImg = document.getElementById("kai-crt-img");
  const imgWait = heroImg
    ? (heroImg.complete
        ? Promise.resolve()
        : new Promise((res) => {
            heroImg.addEventListener("load", res, { once: true });
            heroImg.addEventListener("error", res, { once: true });
          }))
    : Promise.resolve();

  Promise.all([fontWait, imgWait]).then(() => {
    assetsReady = true;
  });

  const startMs = performance.now();
  const MIN_MS = 1100;
  const MAX_MS = 1850;
  const targetWord = "KERUL.KN";
  let lastDraw = 0;

  function tick(now) {
    if (dismissed) return;
    const elapsed = now - startMs;
    const progress = assetsReady
      ? Math.min(1, elapsed / MIN_MS)
      : Math.min(0.88, elapsed / MAX_MS);

    const pct = Math.min(100, Math.round(progress * 100));
    if (pctEl) pctEl.textContent = `${String(pct).padStart(2, "0")}%`;

    // Glitching hacker digit string that progressively resolves into KERUL.KN at the end
    if (now - lastDraw >= 44) {
      lastDraw = now;

      if (codeEl) {
        const resolveCount = progress > 0.72 ? Math.floor(((progress - 0.72) / 0.28) * targetWord.length) : 0;
        let out = "";
        for (let i = 0; i < targetWord.length; i++) {
          out += i < resolveCount ? targetWord[i] : chars.charAt((Math.random() * chars.length) | 0);
        }
        codeEl.textContent = out;
        codeEl.setAttribute("data-text", out);
      }

      if (ctx) {
        ctx.fillStyle = "#06090b";
        ctx.fillRect(0, 0, width, height);

        ctx.font = `400 ${fontSize}px "JetBrains Mono", Consolas, monospace`;
        ctx.textBaseline = "top";

        const colW = fontSize * 0.95;
        const rowH = fontSize * 1.35;
        const cx = width * 0.5;
        const cy = height * 0.5;
        const rxMax = Math.min(width * 0.28, 300);
        const ryMax = Math.min(height * 0.26, 200);

        // Occasional horizontal glitch slice jitter on 1-2 rows
        const glitchRow = Math.random() < 0.35 ? Math.floor(rows * 0.35 + Math.random() * rows * 0.3) : -1;
        const glitchShift = (Math.random() - 0.5) * 14;

        for (let r = 0; r < rows; r++) {
          const y = r * rowH;
          if (Math.abs(y - cy) > ryMax) continue;
          const rowOffset = r === glitchRow ? glitchShift : 0;

          for (let c = 0; c < cols; c++) {
            const x = c * colW;
            if (Math.abs(x - cx) > rxMax) continue;

            const idx = r * cols + c;
            if (Math.random() < 0.16) {
              grid[idx] = chars.charAt((Math.random() * chars.length) | 0);
            }

            // Very low opacity hacker digits concentrated softly at center
            const dx = (x - cx) / rxMax;
            const dy = (y - cy) / ryMax;
            const dist = Math.hypot(dx, dy);
            if (dist > 1) continue;

            const alpha = Math.max(0, (1 - dist) * (r === glitchRow ? 0.26 : 0.15));
            ctx.fillStyle = r === glitchRow
              ? `rgba(180, 245, 225, ${alpha.toFixed(3)})`
              : `rgba(56, 224, 132, ${alpha.toFixed(3)})`;
            ctx.fillText(grid[idx], x + rowOffset, y);
          }
        }
      }
    }

    if ((assetsReady && elapsed >= MIN_MS) || elapsed >= MAX_MS) {
      finishLoader();
      return;
    }

    rafId = requestAnimationFrame(tick);
  }

  rafId = requestAnimationFrame(tick);
})(window);
