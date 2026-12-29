/**
 * Act V: The Journey (2002 -> 2018 -> 2019 -> 2025)
 * Pinned blueprint roadmap with piecewise scroll-dwell pauses, animated SVG road progress,
 * pose-swapping Kai avatar following the orthogonal path, and clickable milestones.
 */
(function (global) {
  "use strict";
  const KaiSite = (global.KaiSite = global.KaiSite || {});

  const CHECKPOINTS = [
    {
      year: "2002",
      place: "Lahad Datu, Sabah",
      title: "Where It Started",
      desc: "Born in Lahad Datu—where I first fell in love with drawing cartoons and filling every sketchbook I could find.",
      pose: "assets/journey/pose-3.webp",
      t: 0,
      scrollTarget: 0.02,
    },
    {
      year: "2018",
      place: "High School · SPM",
      title: "Science Stream",
      desc: "Focused on the Science stream for SPM, building my analytical foundation while keeping my creative side active.",
      pose: "assets/journey/pose-2.webp",
      t: 0.34,
      scrollTarget: 0.35,
    },
    {
      year: "2019",
      place: "Asasi UMS",
      title: "Foundation in Science",
      desc: "Started my Foundation in Science at UMS—focusing on mathematics and sharpening my critical problem-solving skills.",
      pose: "assets/journey/pose-5.webp",
      t: 0.68,
      scrollTarget: 0.70,
    },
    {
      year: "2025",
      place: "UMS → Software Dev",
      title: "Degree & Career",
      desc: "Graduated with Honours in Mathematics Computer Graphics, funded my studies with part-time design work, and now work full-time as a Software Developer.",
      pose: "assets/journey/pose-1.webp",
      t: 1,
      scrollTarget: 0.96,
    },
  ];

  // Piecewise dwell curve so scrolling naturally pauses at each milestone while reading
  function mapScrollToPath(raw) {
    const p = Math.max(0, Math.min(1, raw));
    if (p <= 0.08) return 0;
    if (p <= 0.26) return ((p - 0.08) / 0.18) * 0.34;
    if (p <= 0.43) return 0.34;
    if (p <= 0.61) return 0.34 + ((p - 0.43) / 0.18) * 0.34;
    if (p <= 0.78) return 0.68;
    if (p <= 0.92) return 0.68 + ((p - 0.78) / 0.14) * 0.32;
    return 1;
  }

  function initJourneyStory(opts) {
    const {
      outerEl,
      progressPathEl,
      avatarEl,
      avatarImgEl,
      nodesContainerEl,
      cardEl,
      yearBadgeEl,
      placeEl,
      titleEl,
      descEl,
      stepBtnsEl,
      sound,
    } = opts || {};

    if (!outerEl || !progressPathEl) return null;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodeBtns = nodesContainerEl
      ? Array.from(nodesContainerEl.querySelectorAll(".journey-node"))
      : [];
    const stepBtns = stepBtnsEl
      ? Array.from(stepBtnsEl.querySelectorAll(".journey-step-btn"))
      : [];

    const totalLen = progressPathEl.getTotalLength();
    progressPathEl.style.strokeDasharray = `${totalLen}`;
    progressPathEl.style.strokeDashoffset = `${totalLen}`;

    // Preload all 4 avatar poses cleanly so swapping along the path never flickers
    CHECKPOINTS.forEach((cp) => {
      const img = new Image();
      img.src = cp.pose;
    });

    let activeIdx = -1;
    let currentProgress = -1;
    let rafPending = false;
    let swapTimer = 0;

    function applyCheckpoint(idx, { playAudio = false, immediate = false } = {}) {
      if (idx === activeIdx && !immediate) return;
      activeIdx = idx;
      const cp = CHECKPOINTS[idx];
      if (!cp) return;

      if (playAudio && sound) sound.playStageTick(idx);

      if (avatarImgEl && avatarImgEl.getAttribute("src") !== cp.pose) {
        avatarImgEl.src = cp.pose;
      }

      nodeBtns.forEach((btn, i) => {
        btn.classList.toggle("is-active", i === idx);
        btn.classList.toggle("is-passed", i < idx);
        btn.setAttribute("aria-current", i === idx ? "step" : "false");
      });

      stepBtns.forEach((btn, i) => {
        const active = i === idx;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });

      const writeCardText = () => {
        if (yearBadgeEl) yearBadgeEl.textContent = cp.year;
        if (placeEl) placeEl.textContent = cp.place;
        if (titleEl) titleEl.textContent = cp.title;
        if (descEl) descEl.textContent = cp.desc;
      };

      if (immediate || reducedMotion || !cardEl) {
        writeCardText();
        return;
      }

      clearTimeout(swapTimer);
      cardEl.classList.add("is-swapping");
      swapTimer = window.setTimeout(() => {
        writeCardText();
        cardEl.classList.remove("is-swapping");
      }, 95);
    }

    function renderAtPathProgress(pathP, { allowAudio = false } = {}) {
      const clamped = Math.max(0, Math.min(1, pathP));
      if (Math.abs(clamped - currentProgress) < 0.0004) return;
      currentProgress = clamped;

      // Animate cobalt path progress
      progressPathEl.style.strokeDashoffset = `${totalLen * (1 - clamped)}`;

      // Move Kai cutout avatar along the exact SVG road coordinates (viewBox 600x420)
      if (avatarEl) {
        const pt = progressPathEl.getPointAtLength(clamped * totalLen);
        avatarEl.style.left = `${(pt.x / 600) * 100}%`;
        avatarEl.style.top = `${(pt.y / 420) * 100}%`;
      }

      // Determine active checkpoint from path progress
      let nextIdx = 0;
      for (let i = 0; i < CHECKPOINTS.length; i++) {
        if (clamped >= CHECKPOINTS[i].t - 0.14) {
          nextIdx = i;
        }
      }
      applyCheckpoint(nextIdx, { playAudio: allowAudio });
    }

    function updateFromScroll(allowAudio = true) {
      const rect = outerEl.getBoundingClientRect();
      const scrollable = Math.max(1, outerEl.offsetHeight - window.innerHeight);
      const raw = Math.max(0, Math.min(1, -rect.top / scrollable));
      const mapped = mapScrollToPath(raw);
      renderAtPathProgress(mapped, { allowAudio: allowAudio && rect.top < 0 && rect.bottom > window.innerHeight * 0.2 });
    }

    function onScroll() {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(() => {
        rafPending = false;
        updateFromScroll(true);
      });
    }

    function jumpToCheckpoint(idx) {
      const clamped = Math.max(0, Math.min(CHECKPOINTS.length - 1, idx));
      const cp = CHECKPOINTS[clamped];
      if (!cp) return;

      if (sound) {
        sound.unlock();
        sound.playBtnClick();
      }

      // On narrow mobile stacked mode (where pin-outer isn't taller than 1.5vh), jump state directly
      const scrollable = outerEl.offsetHeight - window.innerHeight;
      if (scrollable <= 120) {
        renderAtPathProgress(cp.t, { allowAudio: false });
        applyCheckpoint(clamped, { playAudio: false });
        return;
      }

      const outerTop = outerEl.getBoundingClientRect().top + window.scrollY;
      const targetY = Math.round(outerTop + cp.scrollTarget * scrollable);
      window.scrollTo({
        top: targetY,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }

    nodeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-cp"));
        if (!Number.isNaN(idx)) jumpToCheckpoint(idx);
      });
    });

    stepBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-cp"));
        if (!Number.isNaN(idx)) jumpToCheckpoint(idx);
      });
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", () => updateFromScroll(false), { passive: true });

    // Initial state at 2002
    applyCheckpoint(0, { playAudio: false, immediate: true });
    renderAtPathProgress(0, { allowAudio: false });
    updateFromScroll(false);

    return {
      jumpToCheckpoint,
      getActiveIndex: () => activeIdx,
    };
  }

  KaiSite.initJourneyStory = initJourneyStory;
})(window);
