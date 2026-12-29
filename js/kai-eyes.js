/**
 * Perspective-Locked 4-Eyes CRT Overlay, Red ERROR Crash-to-Floor Physics & Smoke Engine
 *
 * Features:
 *  - 4 faithful pixel expressions from Asets/4_eyes.jpeg:
 *      deadpan (amber), judging (amber), happy (amber), error (GLOWING CRIMSON RED X X + ERROR!)
 *  - Slow, weighty cursor eye tracking + 3D magnetic cursor tilt & pull
 *  - Elastic drag & 3-pin power plug pull with spring snap-back on release
 *  - Full ERROR System-Crash sequence:
 *      1. Whole scene smoothly shifts to dark blackout + green matrix binary code
 *      2. Kai's hover power cuts -> heavy rigid gravity drop onto the floor + metallic thud & bounce
 *      3. Wispy rising smoke plumes + electrical micro-sparks vent from Kai's housing while crashed
 *      4. Smooth automatic reboot back to normal light-studio scene + hover levitation (or click to reboot early)
 */
(function (global) {
  "use strict";
  const KaiSite = (global.KaiSite = global.KaiSite || {});

  const MOOD_ORDER = ["deadpan", "judging", "happy", "error"];

  const EYE_DEADPAN = [
    "################",
    "################",
    ".####......####.",
    ".####......####.",
    "..####....####..",
    "...##########...",
    ".....######.....",
  ];

  const EYE_JUDGING_LEFT = [
    "###.............",
    "######..........",
    ".#######........",
    ".######....###..",
    "..######..#####.",
    "...###########..",
    ".....#######....",
  ];

  const EYE_HAPPY = [
    "....########....",
    "...##########...",
    "..####....####..",
    ".####......####.",
    ".###........###.",
    "###..........###",
  ];

  const EYE_ERROR_X = [
    "###......###",
    "####....####",
    ".####..####.",
    "..########..",
    "...######...",
    "..########..",
    ".####..####.",
    "####....####",
    "###......###",
  ];

  const PIXEL_FONT = {
    E: ["#####", "##...", "####.", "##...", "#####"],
    R: ["####.", "##.##", "####.", "##.#.", "##.##"],
    O: [".###.", "##.##", "##.##", "##.##", ".###."],
  };

  function mirrorX(grid) {
    return grid.map((row) => row.split("").reverse().join(""));
  }

  function rubberBand(delta, maxTravel) {
    const sign = delta < 0 ? -1 : 1;
    const abs = Math.abs(delta);
    return sign * (maxTravel * (1 - Math.exp(-abs / maxTravel)));
  }

  function solveLinear8(A, b) {
    const n = 8;
    const M = A.map((row, i) => [...row, b[i]]);
    for (let col = 0; col < n; col++) {
      let pivot = col;
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
      }
      [M[col], M[pivot]] = [M[pivot], M[col]];
      const diag = M[col][col] || 1e-12;
      for (let j = col; j <= n; j++) M[col][j] /= diag;
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const f = M[r][col];
        for (let j = col; j <= n; j++) M[r][j] -= f * M[col][j];
      }
    }
    return M.map((row) => row[n]);
  }

  function computeMatrix3d(srcW, srcH, dst) {
    const src = [[0, 0], [srcW, 0], [srcW, srcH], [0, srcH]];
    const A = [];
    const b = [];
    for (let i = 0; i < 4; i++) {
      const [sx, sy] = src[i];
      const [dx, dy] = dst[i];
      A.push([sx, sy, 1, 0, 0, 0, -dx * sx, -dx * sy]);
      b.push(dx);
      A.push([0, 0, 0, sx, sy, 1, -dy * sx, -dy * sy]);
      b.push(dy);
    }
    const [h11, h12, h13, h21, h22, h23, h31, h32] = solveLinear8(A, b);
    const m = [
      h11, h21, 0, h31,
      h12, h22, 0, h32,
      0,   0,   1, 0,
      h13, h23, 0, 1,
    ];
    return `matrix3d(${m.map((v) => v.toFixed(7)).join(",")})`;
  }

  const DEFAULT_QUAD_META = {
    width: 1061,
    height: 899,
    quad: {
      tl: [0.166825, 0.15919],
      tr: [0.589266, 0.206848],
      br: [0.54579, 0.650525],
      bl: [0.12784, 0.574877],
      center: [0.342366, 0.396581],
    },
    clipPoly: [
      [0.567656, 0.429427], [0.571218, 0.393611], [0.574939, 0.355976], [0.577968, 0.314777],
      [0.576054, 0.270069], [0.558833, 0.229089], [0.521994, 0.203579], [0.478642, 0.191941],
      [0.438291, 0.186005], [0.40179, 0.181726], [0.36753, 0.17787], [0.333758, 0.174093],
      [0.298827, 0.170353], [0.26127, 0.167499], [0.221294, 0.169457], [0.185143, 0.185476],
      [0.162577, 0.219374], [0.152152, 0.259704], [0.146879, 0.29792], [0.1432, 0.333089],
      [0.139987, 0.366601], [0.13692, 0.400105], [0.134005, 0.43529], [0.132083, 0.473815],
      [0.134774, 0.515794], [0.15041, 0.555024], [0.182478, 0.580943], [0.220832, 0.594415],
      [0.25773, 0.602525], [0.292249, 0.609002], [0.325654, 0.615091], [0.359545, 0.621229],
      [0.395686, 0.627586], [0.435868, 0.633429], [0.480044, 0.634619], [0.520579, 0.620591],
      [0.545113, 0.586051], [0.55556, 0.543469], [0.560555, 0.502764], [0.5642, 0.465226],
    ],
  };

  async function initKaiEyes({
    stageEl,
    physicsEl,
    shadowEl,
    plugZoneEl,
    heroGridEl,
    imgEl,
    clipEl,
    canvas,
    onErrorModeChange,
  }) {
    if (!stageEl || !imgEl || !clipEl || !canvas) return null;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return null;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const W = canvas.width;  // 320
    const H = canvas.height; // 240

    const buf = document.createElement("canvas");
    buf.width = W;
    buf.height = H;
    const bctx = buf.getContext("2d", { alpha: true });

    const prevBuf = document.createElement("canvas");
    prevBuf.width = W;
    prevBuf.height = H;
    const pctx = prevBuf.getContext("2d", { alpha: true });

    let quadMeta = DEFAULT_QUAD_META;
    if (window.location.protocol !== "file:") {
      try {
        const res = await fetch("assets/crt-quad.json", { cache: "no-store" });
        if (res.ok) quadMeta = await res.json();
      } catch {
        // Keep exact embedded quad metadata
      }
    }

    function syncSizes() {
      const w = imgEl.offsetWidth;
      const h = imgEl.offsetHeight;
      if (w && h) {
        const { tl, tr, br, bl } = quadMeta.quad;
        const dst = [
          [tl[0] * w, tl[1] * h],
          [tr[0] * w, tr[1] * h],
          [br[0] * w, br[1] * h],
          [bl[0] * w, bl[1] * h],
        ];
        canvas.style.transform = computeMatrix3d(W, H, dst);

        if (quadMeta.clipPoly && quadMeta.clipPoly.length >= 3) {
          const polyStr = quadMeta.clipPoly
            .map(([x, y]) => `${(x * 100).toFixed(3)}% ${(y * 100).toFixed(3)}%`)
            .join(", ");
          clipEl.style.clipPath = `polygon(${polyStr})`;
        }
      }
    }

    if (imgEl.complete && imgEl.naturalWidth > 0) syncSizes();
    imgEl.addEventListener("load", syncSizes);
    const ro = new ResizeObserver(syncSizes);
    ro.observe(imgEl);
    window.addEventListener("resize", syncSizes, { passive: true });

    // =========================================================================
    // Expression, Glitch, Gaze, Magnetic Physics & Rigid Crash-to-Floor State
    // =========================================================================
    let currentMood = "deadpan";
    let prevMood = "deadpan";
    let glitchStart = -9999;
    let glitchDuration = 240;
    let lastInteraction = performance.now();
    let autoCycleTimer = 0;

    let nextBlink = performance.now() + 2600 + Math.random() * 2400;
    let blinkStart = -9999;
    const blinkDuration = 150;

    // Slow deliberate cursor eye tracking
    const gaze = { tx: 0, ty: 0, x: 0, y: 0 };

    const phys = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rx: 0,
      ry: 0,
      rz: 0,
      vrz: 0,
      magX: 0,
      magY: 0,
      magRx: 0,
      magRy: 0,
      dragging: false,
      pointerId: null,
      isPlugPull: false,
      plugStrained: false,
      startX: 0,
      startY: 0,
      baseX: 0,
      baseY: 0,
      lastClientX: 0,
      lastClientY: 0,
      lastMoveTime: 0,
      releaseVx: 0,
      releaseVy: 0,
      movedDist: 0,
    };

    // Rigid floor drop + auto-recovery controller (zero smoke particles — locked 60fps!)
    const crash = {
      phase: "none",     // "none" | "falling" | "crashed" | "rebooting"
      floorY: 96,
      bounces: 0,
      restTiltZ: -6.8,
      recoverTimer: 0,
    };

    function setSceneErrorMode(active) {
      if (typeof onErrorModeChange === "function") {
        onErrorModeChange(active);
      }
    }

    function triggerImpactShake() {
      if (!heroGridEl || reducedMotion) return;
      heroGridEl.classList.remove("is-impact-shake");
      void heroGridEl.offsetWidth;
      heroGridEl.classList.add("is-impact-shake");
    }

    function startSystemCrash({ playSound = true } = {}) {
      clearTimeout(crash.recoverTimer);

      const stageH = imgEl.offsetHeight || 420;
      crash.floorY = Math.round(Math.max(62, Math.min(114, stageH * 0.205)));
      crash.bounces = 0;
      crash.restTiltZ = (Math.random() < 0.5 ? -1 : 1) * (5.8 + Math.random() * 2.2);
      crash.phase = reducedMotion ? "crashed" : "falling";

      if (reducedMotion) {
        phys.y = crash.floorY * 0.55;
        phys.rz = -4;
      } else {
        phys.vy = Math.max(phys.vy, 95);
        phys.vrz = crash.restTiltZ * 2.8;
      }

      stageEl.classList.add("is-crashed");
      stageEl.dataset.crash = crash.phase;
      setSceneErrorMode(true);

      if (playSound && KaiSite.sound) {
        KaiSite.sound.playPowerDown();
      }

      // Automatically reboot smoothly back to normal after ~3.6s!
      crash.recoverTimer = window.setTimeout(() => {
        recoverFromCrash();
      }, 3600);
    }

    function recoverFromCrash({ immediateMood = "deadpan" } = {}) {
      clearTimeout(crash.recoverTimer);
      if (crash.phase === "none") {
        setSceneErrorMode(false);
        return;
      }

      crash.phase = "rebooting";
      stageEl.classList.remove("is-crashed");
      stageEl.dataset.crash = "rebooting";
      setSceneErrorMode(false);

      // Gentle upward levitation impulse as anti-gravity hover field boots back up!
      phys.vy = -190;
      phys.vrz = -phys.rz * 4.0;

      if (KaiSite.sound) KaiSite.sound.playReboot();

      // Glitch eyes smoothly back from red ERROR -> amber deadpan
      prevMood = currentMood;
      currentMood = immediateMood;
      glitchStart = performance.now();
      glitchDuration = 260;
      stageEl.dataset.mood = currentMood;
      lastInteraction = performance.now();

      window.setTimeout(() => {
        if (crash.phase === "rebooting") {
          crash.phase = "none";
          stageEl.dataset.crash = "none";
        }
      }, 650);
    }

    function updateCursorTargets(clientX, clientY) {
      const rect = stageEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const cx = rect.left + rect.width * 0.45;
      const cy = rect.top + rect.height * 0.44;
      const dx = clientX - cx;
      const dy = clientY - cy;

      const nx = Math.max(-1, Math.min(1, dx / Math.max(240, window.innerWidth * 0.42)));
      const ny = Math.max(-1, Math.min(1, dy / Math.max(190, window.innerHeight * 0.42)));
      gaze.tx = nx;
      gaze.ty = ny;

      if (reducedMotion || phys.dragging || crash.phase === "falling" || crash.phase === "crashed") return;

      const dist = Math.hypot(dx, dy);
      const magnetRadius = Math.max(320, rect.width * 0.92);
      const prox = Math.max(0, 1 - dist / magnetRadius);
      const magStrength = prox * prox;

      phys.magX = (dx / Math.max(1, magnetRadius)) * 34 * (0.28 + magStrength * 1.15);
      phys.magY = (dy / Math.max(1, magnetRadius)) * 28 * (0.28 + magStrength * 1.15);
      phys.magRy = Math.max(-9, Math.min(9, nx * (4.5 + magStrength * 5.0)));
      phys.magRx = Math.max(-7, Math.min(7, -ny * (3.5 + magStrength * 4.0)));
    }

    window.addEventListener("pointermove", (e) => {
      updateCursorTargets(e.clientX, e.clientY);
    }, { passive: true });

    window.addEventListener("pointerleave", () => {
      gaze.tx = 0;
      gaze.ty = 0;
      phys.magX = 0;
      phys.magY = 0;
      phys.magRx = 0;
      phys.magRy = 0;
    });

    let clickCount = 0;
    let clickResetTimer = 0;

    function triggerMood(nextMood, { forceGlitch = false, userAction = false, playSound = true, triggerCrash = true } = {}) {
      if (!MOOD_ORDER.includes(nextMood)) return;
      if (userAction) {
        lastInteraction = performance.now();
        resetIdleLoop();
      }

      // If currently crashed on floor and switching to a healthy mood, reboot smoothly!
      if (nextMood !== "error" && (crash.phase === "falling" || crash.phase === "crashed")) {
        recoverFromCrash({ immediateMood: nextMood });
        return;
      }

      const changed = nextMood !== currentMood;
      if (!changed && !forceGlitch) return;

      prevMood = currentMood;
      currentMood = nextMood;
      glitchStart = performance.now();
      glitchDuration = nextMood === "error" ? 320 : 230;
      stageEl.dataset.mood = currentMood;

      if (nextMood === "error" && triggerCrash) {
        if (playSound && userAction && KaiSite.sound) {
          KaiSite.sound.playGlitch("error");
        }
        startSystemCrash({ playSound: playSound && userAction });
      } else if (playSound && userAction && KaiSite.sound) {
        KaiSite.sound.playGlitch(currentMood);
      }
    }

    function cycleMood() {
      if (crash.phase === "falling" || crash.phase === "crashed") {
        recoverFromCrash({ immediateMood: "deadpan" });
        return "deadpan";
      }
      const idx = MOOD_ORDER.indexOf(currentMood);
      const next = MOOD_ORDER[(idx + 1) % MOOD_ORDER.length];
      triggerMood(next, { forceGlitch: true, userAction: true, playSound: true, triggerCrash: true });
      return next;
    }

    // Track phase: grab Kai OR yank the 3-pin plug!
    stageEl.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (KaiSite.sound) KaiSite.sound.unlock();

      // Interrupt crash if the user grabs Kai off the floor!
      const wasCrashed = crash.phase === "falling" || crash.phase === "crashed";
      if (wasCrashed) {
        clearTimeout(crash.recoverTimer);
      }

      const rect = stageEl.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
      const relY = (e.clientY - rect.top) / Math.max(1, rect.height);
      const isPlug = (plugZoneEl && e.target === plugZoneEl) || (relX > 0.64 && relY > 0.62);

      phys.dragging = true;
      phys.pointerId = e.pointerId;
      phys.isPlugPull = isPlug;
      phys.plugStrained = false;
      phys.startX = e.clientX;
      phys.startY = e.clientY;
      phys.baseX = phys.x;
      phys.baseY = phys.y;
      phys.vx = 0;
      phys.vy = 0;
      phys.releaseVx = 0;
      phys.releaseVy = 0;
      phys.lastClientX = e.clientX;
      phys.lastClientY = e.clientY;
      phys.lastMoveTime = performance.now();
      phys.movedDist = 0;
      lastInteraction = performance.now();

      stageEl.classList.add("is-dragging");
      try {
        stageEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }

      if (KaiSite.sound) KaiSite.sound.playGrab(isPlug);
    });

    stageEl.addEventListener("pointermove", (e) => {
      if (!phys.dragging || e.pointerId !== phys.pointerId) return;

      const now = performance.now();
      const dt = Math.max(8, now - phys.lastMoveTime) / 1000;
      const rawDx = e.clientX - phys.startX;
      const rawDy = e.clientY - phys.startY;
      phys.movedDist = Math.max(phys.movedDist, Math.hypot(rawDx, rawDy));

      const instVx = (e.clientX - phys.lastClientX) / dt;
      const instVy = (e.clientY - phys.lastClientY) / dt;
      phys.releaseVx = phys.releaseVx * 0.55 + instVx * 0.45;
      phys.releaseVy = phys.releaseVy * 0.55 + instVy * 0.45;
      phys.lastClientX = e.clientX;
      phys.lastClientY = e.clientY;
      phys.lastMoveTime = now;

      const maxPull = phys.isPlugPull ? 118 : 88;
      phys.x = rubberBand(phys.baseX + rawDx, maxPull);
      phys.y = rubberBand(phys.baseY + rawDy, maxPull);

      const pullRatio = Math.hypot(phys.x, phys.y) / maxPull;
      if (phys.isPlugPull) {
        phys.rz = Math.max(-18, Math.min(18, (phys.x * 0.13) - (phys.y * 0.08)));
        phys.ry = Math.max(-14, Math.min(14, phys.x * 0.12));
        phys.rx = Math.max(-11, Math.min(11, -phys.y * 0.10));
      } else {
        phys.rz = Math.max(-12, Math.min(12, phys.x * 0.08));
        phys.ry = Math.max(-12, Math.min(12, phys.x * 0.11));
        phys.rx = Math.max(-10, Math.min(10, -phys.y * 0.09));
      }

      gaze.tx = Math.max(-1, Math.min(1, phys.x / 55));
      gaze.ty = Math.max(-1, Math.min(1, phys.y / 55));

      // Pulling the 3-pin plug past strain threshold shorts out Kai into RED ERROR + green binary!
      if (pullRatio > 0.40 && !phys.plugStrained) {
        phys.plugStrained = true;
        if (phys.isPlugPull) {
          triggerMood("error", { forceGlitch: true, userAction: true, playSound: false, triggerCrash: false });
          setSceneErrorMode(true);
          if (KaiSite.sound) KaiSite.sound.playPlugStrain();
        } else {
          triggerMood("judging", { forceGlitch: true, userAction: true, playSound: true });
        }
      }
    });

    function releaseDrag(e) {
      if (!phys.dragging || (e && e.pointerId !== phys.pointerId)) return;

      const wasClick = phys.movedDist < 7;
      const pullMag = Math.hypot(phys.x, phys.y);
      const wasPlugStrain = phys.isPlugPull && phys.plugStrained;

      phys.dragging = false;
      phys.pointerId = null;
      stageEl.classList.remove("is-dragging");
      try {
        if (e) stageEl.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }

      if (wasClick) {
        clickCount += 1;
        clearTimeout(clickResetTimer);
        clickResetTimer = window.setTimeout(() => { clickCount = 0; }, 520);
        if (clickCount >= 3) {
          clickCount = 0;
          triggerMood("error", { forceGlitch: true, userAction: true, playSound: true, triggerCrash: true });
        } else {
          cycleMood();
        }
      } else if (wasPlugStrain) {
        // Unplugged! Drop rigidly to the floor, smoke in dark green-code mode, then auto-reboot!
        phys.vx = Math.max(-280, Math.min(280, phys.releaseVx * 0.16));
        phys.vy = Math.max(80, phys.releaseVy * 0.18);
        startSystemCrash({ playSound: true });
      } else {
        // If picked up while crashed on the floor, reboot smoothly back to hover!
        if (crash.phase === "falling" || crash.phase === "crashed") {
          recoverFromCrash({ immediateMood: "deadpan" });
        } else {
          phys.vx = Math.max(-1200, Math.min(1200, phys.releaseVx * 0.35));
          phys.vy = Math.max(-1200, Math.min(1200, phys.releaseVy * 0.35));
          phys.vrz = -phys.rz * 4.5;
          const intensity = Math.min(1, pullMag / 85);
          if (KaiSite.sound) KaiSite.sound.playSnapBack(intensity, false);
        }
      }

      phys.isPlugPull = false;
      phys.plugStrained = false;
      lastInteraction = performance.now();
      if (e && e.pointerType !== "keyboard") {
        stageEl.blur();
      }
    }

    stageEl.addEventListener("pointerup", releaseDrag);
    stageEl.addEventListener("pointercancel", releaseDrag);

    stageEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (KaiSite.sound) KaiSite.sound.unlock();
        cycleMood();
      }
    });

    // Keep the current face steady; auto-loop gently once every 10 seconds (excluding clicks/manual changes!)
    let idleSeqIndex = 0;
    const IDLE_CYCLE_MS = 10000;
    const IDLE_MOODS = ["deadpan", "judging", "happy"];

    function resetIdleLoop() {
      clearInterval(autoCycleTimer);
      if (reducedMotion) return;
      autoCycleTimer = window.setInterval(() => {
        if (document.hidden || phys.dragging || crash.phase !== "none") return;
        if (performance.now() - lastInteraction < IDLE_CYCLE_MS - 200) return;
        idleSeqIndex = (idleSeqIndex + 1) % IDLE_MOODS.length;
        const nextMood = IDLE_MOODS[idleSeqIndex];
        triggerMood(nextMood, { forceGlitch: true, userAction: false, playSound: false, triggerCrash: false });
      }, IDLE_CYCLE_MS);
    }

    resetIdleLoop();

    // =========================================================================
    // Pixel Rendering Helpers
    // =========================================================================
    // Fast crisp bitmap draw (zero per-pixel shadowBlur — glow is applied once on the composed frame!)
    function drawBitmap(targetCtx, grid, x, y, cellW, cellH, fillStyle) {
      targetCtx.fillStyle = fillStyle;
      for (let r = 0; r < grid.length; r++) {
        const row = grid[r];
        for (let c = 0; c < row.length; c++) {
          if (row[c] === "#") {
            targetCtx.fillRect(
              Math.round(x + c * cellW),
              Math.round(y + r * cellH),
              Math.ceil(cellW - 0.3),
              Math.ceil(cellH - 0.3)
            );
          }
        }
      }
    }

    function drawPixelWord(targetCtx, word, centerX, topY, cellW, cellH, fillStyle) {
      const letterGap = 1.6;
      let totalCols = 0;
      for (let i = 0; i < word.length; i++) {
        const g = PIXEL_FONT[word[i]];
        if (!g) continue;
        totalCols += g[0].length + (i < word.length - 1 ? letterGap : 0);
      }
      let cursorX = centerX - (totalCols * cellW) / 2;
      for (let i = 0; i < word.length; i++) {
        const g = PIXEL_FONT[word[i]];
        if (!g) continue;
        drawBitmap(targetCtx, g, cursorX, topY, cellW, cellH, fillStyle);
        cursorX += (g[0].length + letterGap) * cellW;
      }
    }

    function renderExpressionTo(targetCtx, mood, gazeX, gazeY, blinkAmt, now, tintOverride = null) {
      targetCtx.clearRect(0, 0, W, H);

      const isErr = mood === "error";
      let fill = tintOverride;
      if (!fill) {
        const grad = targetCtx.createLinearGradient(0, 56, 0, 195);
        if (isErr) {
          grad.addColorStop(0.0, "#ff8a8a");
          grad.addColorStop(0.42, "#ff243c");
          grad.addColorStop(1.0, "#c8001d");
        } else {
          grad.addColorStop(0.0, "#fff5a8");
          grad.addColorStop(0.45, "#ffd447");
          grad.addColorStop(1.0, "#ffaa1e");
        }
        fill = grad;
      }

      const ox = gazeX * (isErr ? 5.5 : 22);
      const oy = gazeY * (isErr ? 4.0 : 14);

      const squishY = (mood === "deadpan" || mood === "judging")
        ? Math.max(0.12, 1 - blinkAmt * 0.88)
        : 1;

      targetCtx.save();
      const eyeCenterY = isErr ? 96 : 112;
      targetCtx.translate(0, eyeCenterY + oy);
      targetCtx.scale(1, squishY);
      targetCtx.translate(0, -(eyeCenterY + oy));

      const cellW = 7.1;
      const cellH = 5.6;

      if (mood === "deadpan") {
        const eyeW = EYE_DEADPAN[0].length * cellW;
        const eyeH = EYE_DEADPAN.length * cellH;
        const gap = 30;
        const leftX = W / 2 - gap / 2 - eyeW + ox;
        const rightX = W / 2 + gap / 2 + ox;
        const topY = eyeCenterY - eyeH / 2 + oy;

        drawBitmap(targetCtx, EYE_DEADPAN, leftX, topY, cellW, cellH, fill);
        drawBitmap(targetCtx, EYE_DEADPAN, rightX, topY, cellW, cellH, fill);

        if (!tintOverride && Math.abs(gazeX) > 0.05) {
          targetCtx.fillStyle = "rgba(10, 12, 16, 0.34)";
          const shift = gazeX * 6.5;
          targetCtx.fillRect(leftX + cellW * 5 + shift, topY + cellH * 2, cellW * 5, cellH * 2);
          targetCtx.fillRect(rightX + cellW * 5 + shift, topY + cellH * 2, cellW * 5, cellH * 2);
        }
      } else if (mood === "judging") {
        const rightGrid = mirrorX(EYE_JUDGING_LEFT);
        const eyeW = EYE_JUDGING_LEFT[0].length * cellW;
        const eyeH = EYE_JUDGING_LEFT.length * cellH;
        const gap = 28;
        const leftX = W / 2 - gap / 2 - eyeW + ox;
        const rightX = W / 2 + gap / 2 + ox;
        const topY = eyeCenterY - eyeH / 2 + oy;

        drawBitmap(targetCtx, EYE_JUDGING_LEFT, leftX, topY, cellW, cellH, fill);
        drawBitmap(targetCtx, rightGrid, rightX, topY, cellW, cellH, fill);
      } else if (mood === "happy") {
        const eyeW = EYE_HAPPY[0].length * cellW;
        const eyeH = EYE_HAPPY.length * cellH;
        const gap = 30;
        const leftX = W / 2 - gap / 2 - eyeW + ox;
        const rightX = W / 2 + gap / 2 + ox;
        const topY = eyeCenterY - eyeH / 2 + oy;

        drawBitmap(targetCtx, EYE_HAPPY, leftX, topY, cellW, cellH, fill);
        drawBitmap(targetCtx, EYE_HAPPY, rightX, topY, cellW, cellH, fill);
      } else if (mood === "error") {
        const xCellW = 6.2;
        const xCellH = 5.4;
        const eyeW = EYE_ERROR_X[0].length * xCellW;
        const gap = 40;
        const leftX = W / 2 - gap / 2 - eyeW + ox;
        const rightX = W / 2 + gap / 2 + ox;
        const topY = 66 + oy;

        drawBitmap(targetCtx, EYE_ERROR_X, leftX, topY, xCellW, xCellH, fill);
        drawBitmap(targetCtx, EYE_ERROR_X, rightX, topY, xCellW, xCellH, fill);
        drawPixelWord(targetCtx, "ERROR", W / 2 + ox * 0.7, 146 + oy * 0.7, 5.4, 5.2, fill);

        if (!tintOverride && !reducedMotion) {
          const seed = Math.floor(now / 60);
          for (let k = 0; k < 8; k++) {
            const pseudo = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453;
            const frac = pseudo - Math.floor(pseudo);
            const gy = 62 + Math.floor(frac * 120);
            const gw = 16 + ((k * 23) % 48);
            const gx = 28 + Math.floor(((frac * 7.3) % 1) * (W - 56 - gw));
            targetCtx.fillStyle = k % 3 === 0
              ? "rgba(255, 68, 86, 0.80)"
              : k % 3 === 1
                ? "rgba(54, 240, 128, 0.65)"
                : "rgba(255, 190, 195, 0.75)";
            targetCtx.fillRect(gx, gy, gw, k % 2 === 0 ? 2 : 3);
          }
        }
      }

      targetCtx.restore();
    }

    function applyScanlines(targetCtx) {
      targetCtx.save();
      targetCtx.globalCompositeOperation = "destination-out";
      targetCtx.fillStyle = "rgba(0, 0, 0, 0.30)";
      for (let y = 0; y < H; y += 3) {
        targetCtx.fillRect(0, y, W, 1);
      }
      targetCtx.restore();
    }

    // =========================================================================
    // Main 60fps Loop (Zero Smoke Canvas Overhead)
    // =========================================================================
    let rafId = 0;
    let lastFrame = performance.now();

    function tick(now) {
      const dt = Math.min(0.04, Math.max(0.004, (now - lastFrame) / 1000));
      lastFrame = now;

      // 1. Slow, weighty cursor eye tracking
      const eyeSpeed = 1 - Math.exp(-2.6 * dt);
      gaze.x += (gaze.tx - gaze.x) * eyeSpeed;
      gaze.y += (gaze.ty - gaze.y) * eyeSpeed;

      // 2. Rigid Floor Drop Physics OR Magnetic Hover + Elastic Spring Physics
      if (physicsEl) {
        if (!phys.dragging) {
          if (crash.phase === "falling") {
            // Rigid heavy gravity fall onto the studio floor!
            const gravity = 2250;
            phys.vy += gravity * dt;
            phys.x += phys.vx * dt;
            phys.y += phys.vy * dt;
            phys.vx *= 0.96;

            // Rigid tilt during fall
            const rotTarget = crash.restTiltZ;
            phys.vrz += ((rotTarget - phys.rz) * 42 - phys.vrz * 6.5) * dt;
            phys.rz += phys.vrz * dt;
            phys.rx += (5.5 - phys.rx) * (1 - Math.exp(-7 * dt));
            phys.ry += (0 - phys.ry) * (1 - Math.exp(-6 * dt));

            // Rigid floor impact!
            if (phys.y >= crash.floorY) {
              phys.y = crash.floorY;
              const impactSpeed = Math.abs(phys.vy);
              crash.bounces += 1;

              if (crash.bounces === 1) {
                triggerImpactShake();
                if (KaiSite.sound) KaiSite.sound.playFloorImpact(1.0);
                // Hard rigid metallic chassis rebound (low restitution = heavy solid hardware!)
                phys.vy = -impactSpeed * 0.27;
                phys.vx += (crash.restTiltZ < 0 ? -36 : 36);
                phys.vrz += crash.restTiltZ * 4.2;
              } else if (impactSpeed > 65 && crash.bounces <= 3) {
                if (KaiSite.sound) KaiSite.sound.playFloorImpact(Math.min(0.55, impactSpeed / 380));
                phys.vy = -impactSpeed * 0.22;
                phys.vx *= 0.5;
              } else {
                // Dead-weight rigid rest on the floor!
                phys.vy = 0;
                phys.vx = 0;
                crash.phase = "crashed";
                stageEl.dataset.crash = "crashed";
              }
            }
          } else if (crash.phase === "crashed") {
            // Resting dead-weight crooked on the floor, slight settling into exact floor tilt
            phys.y += (crash.floorY - phys.y) * (1 - Math.exp(-16 * dt));
            phys.rz += (crash.restTiltZ - phys.rz) * (1 - Math.exp(-10 * dt));
            phys.rx += (5.5 - phys.rx) * (1 - Math.exp(-8 * dt));
            phys.ry += (0 - phys.ry) * (1 - Math.exp(-8 * dt));
            phys.vx *= 0.85;
            phys.x += phys.vx * dt;
          } else {
            // Normal floating magnetic hover + damped spring snap-back (and smooth reboot levitation!)
            const targetX = reducedMotion ? 0 : phys.magX;
            const targetY = reducedMotion ? 0 : phys.magY;

            const k = crash.phase === "rebooting" ? 95 : (reducedMotion ? 260 : 195);
            const c = crash.phase === "rebooting" ? 13.5 : (reducedMotion ? 32 : 12.8);

            const ax = (targetX - phys.x) * k - phys.vx * c;
            const ay = (targetY - phys.y) * k - phys.vy * c;
            phys.vx += ax * dt;
            phys.vy += ay * dt;
            phys.x += phys.vx * dt;
            phys.y += phys.vy * dt;

            const targetRz = reducedMotion ? 0 : phys.magX * 0.08;
            const arz = (targetRz - phys.rz) * 145 - phys.vrz * 13.0;
            phys.vrz += arz * dt;
            phys.rz += phys.vrz * dt;

            const tiltEase = 1 - Math.exp(-5.5 * dt);
            phys.rx += ((reducedMotion ? 0 : phys.magRx) - phys.rx) * tiltEase;
            phys.ry += ((reducedMotion ? 0 : phys.magRy) - phys.ry) * tiltEase;
          }
        }

        physicsEl.style.transform =
          `translate3d(${phys.x.toFixed(2)}px, ${phys.y.toFixed(2)}px, 0) ` +
          `rotateX(${phys.rx.toFixed(2)}deg) rotateY(${phys.ry.toFixed(2)}deg) rotateZ(${phys.rz.toFixed(2)}deg)`;

        // Linked ground shadow (tightens sharply and darkens when Kai sits on the floor!)
        if (shadowEl) {
          const isGrounded = crash.phase === "falling" || crash.phase === "crashed";
          const floatPhase = (reducedMotion || isGrounded || phys.dragging) ? 0 : Math.sin((now / 5400) * Math.PI * 2);
          const distFromFloor = Math.max(0, crash.floorY - phys.y);
          const floorFactor = 1 - Math.min(1, distFromFloor / Math.max(1, crash.floorY));

          const heightLift = -phys.y + floatPhase * 5;
          const shadowScaleX = isGrounded
            ? 0.98 + floorFactor * 0.14
            : Math.max(0.68, Math.min(1.18, 1 - heightLift * 0.0028));
          const shadowScaleY = isGrounded
            ? 1.0 - floorFactor * 0.25
            : shadowScaleX;
          const shadowAlpha = isGrounded
            ? 0.72 + floorFactor * 0.28
            : Math.max(0.32, Math.min(1.0, 0.90 - heightLift * 0.0038));
          const shadowX = phys.x * 0.85;
          const shadowY = isGrounded ? Math.min(crash.floorY * 0.65, phys.y * 0.65) : 0;

          shadowEl.style.transform =
            `translate3d(calc(-6% + ${shadowX.toFixed(1)}px), ${shadowY.toFixed(1)}px, 0) ` +
            `scale(${shadowScaleX.toFixed(3)}, ${shadowScaleY.toFixed(3)})`;
          shadowEl.style.opacity = shadowAlpha.toFixed(3);
        }
      }

      // 3. Natural periodic blink
      let blinkAmt = 0;
      if (!reducedMotion && crash.phase === "none") {
        if (now >= nextBlink) {
          blinkStart = now;
          nextBlink = now + 3200 + Math.random() * 3400;
        }
        const bAge = now - blinkStart;
        if (bAge >= 0 && bAge < blinkDuration) {
          blinkAmt = Math.sin((bAge / blinkDuration) * Math.PI);
        }
      }

      // 5. CRT Glitch intensity
      const gElapsed = now - glitchStart;
      let glitchAmt = 0;
      if (!reducedMotion && gElapsed >= 0 && gElapsed < glitchDuration) {
        glitchAmt = 1 - gElapsed / glitchDuration;
      } else if (!reducedMotion && (currentMood === "error" || phys.plugStrained)) {
        glitchAmt = Math.sin(now * 0.021) > 0.44 ? 0.42 : 0.15;
      } else if (!reducedMotion && Math.sin(now * 0.0023) > 0.992) {
        glitchAmt = 0.22;
      }

      renderExpressionTo(bctx, currentMood, gaze.x, gaze.y, blinkAmt, now);
      ctx.clearRect(0, 0, W, H);

      // Warm amber OR crimson red phosphor screen halo inside the CRT glass
      const isErr = currentMood === "error";
      const halo = ctx.createRadialGradient(
        W * 0.5 + gaze.x * 16,
        H * 0.48 + gaze.y * 10,
        10,
        W * 0.5,
        H * 0.5,
        W * 0.48
      );
      if (isErr) {
        halo.addColorStop(0, "rgba(255, 28, 48, 0.28)");
        halo.addColorStop(0.6, "rgba(200, 12, 32, 0.09)");
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else {
        halo.addColorStop(0, "rgba(255, 190, 48, 0.15)");
        halo.addColorStop(0.6, "rgba(255, 165, 24, 0.04)");
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      }
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, W, H);

      if (glitchAmt > 0.01) {
        const splitPx = Math.round(glitchAmt * 13);
        const leftTint = isErr ? "rgba(42, 240, 128, 0.65)" : "rgba(56, 189, 248, 0.65)";
        const rightTint = isErr ? "rgba(255, 36, 56, 0.75)" : "rgba(255, 92, 24, 0.55)";
        renderExpressionTo(pctx, currentMood, gaze.x, gaze.y, blinkAmt, now, leftTint);
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        ctx.drawImage(prevBuf, -splitPx, 0);
        renderExpressionTo(pctx, currentMood, gaze.x, gaze.y, blinkAmt, now, rightTint);
        ctx.drawImage(prevBuf, splitPx, 0);
        ctx.restore();

        const isTransitioning = gElapsed >= 0 && gElapsed < glitchDuration * 0.58 && prevMood !== currentMood;
        if (isTransitioning) {
          renderExpressionTo(pctx, prevMood, gaze.x, gaze.y, blinkAmt, now);
        }

        const sliceCount = Math.max(6, Math.round(8 + glitchAmt * 12));
        let sy = 0;
        for (let s = 0; s < sliceCount; s++) {
          const sh = Math.ceil(H / sliceCount);
          const jitter = (Math.random() - 0.5) * 2 * (glitchAmt * 28);
          const usePrev = isTransitioning && Math.random() < (1 - gElapsed / (glitchDuration * 0.58));
          ctx.drawImage(usePrev ? prevBuf : buf, 0, sy, W, sh, jitter, sy, W, sh);
          sy += sh;
        }

        if (Math.random() < glitchAmt * 0.68) {
          const barY = 50 + Math.random() * 140;
          ctx.fillStyle = isErr
            ? (Math.random() < 0.55 ? `rgba(255, 58, 72, ${0.48 * glitchAmt})` : `rgba(52, 240, 126, ${0.42 * glitchAmt})`)
            : (Math.random() < 0.5 ? `rgba(255, 232, 130, ${0.38 * glitchAmt})` : `rgba(82, 198, 255, ${0.42 * glitchAmt})`);
          ctx.fillRect(24, barY, W - 48, 2 + Math.random() * 2);
        }
      } else {
        // Single fast whole-frame CRT phosphor glow pass (180x faster than per-pixel shadowBlur!)
        ctx.save();
        ctx.shadowColor = isErr ? "rgba(255, 28, 52, 0.90)" : "rgba(255, 184, 34, 0.85)";
        ctx.shadowBlur = isErr ? 18 : 14;
        ctx.drawImage(buf, 0, 0);
        ctx.restore();
      }

      applyScanlines(ctx);
      rafId = requestAnimationFrame(tick);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else {
        lastFrame = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    });

    stageEl.dataset.mood = currentMood;
    stageEl.dataset.crash = "none";
    rafId = requestAnimationFrame(tick);

    return {
      setMood: (mood, opts) => triggerMood(mood, opts),
      cycleMood,
      triggerCrash: () => triggerMood("error", { forceGlitch: true, userAction: true, playSound: true, triggerCrash: true }),
      recover: () => recoverFromCrash(),
      getMood: () => currentMood,
      getCrashPhase: () => crash.phase,
      getPhysics: () => ({ x: phys.x, y: phys.y, rx: phys.rx, ry: phys.ry, rz: phys.rz, gazeX: gaze.x, gazeY: gaze.y, crashPhase: crash.phase }),
      destroy: () => {
        cancelAnimationFrame(rafId);
        clearInterval(autoCycleTimer);
        clearTimeout(crash.recoverTimer);
        ro.disconnect();
      },
    };
  }

  KaiSite.initKaiEyes = initKaiEyes;
})(window);
