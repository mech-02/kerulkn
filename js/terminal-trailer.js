/**
 * Act III: Midnight Terminal — Interactive 4-Scene Trailer Reel + Live Playable Iframe Controller.
 * - Cycles real gameplay scenes with synchronized lore beats and ambient ice-cyan/crimson lighting
 * - Pre-arms the real https://mech-02.github.io/terminal/ iframe cleanly when approaching Act III
 * - Keeps mousewheel scrolling untrapped during trailer preview; 1-click boots the playable game in-frame
 */
(function (global) {
  "use strict";
  const KaiSite = (global.KaiSite = global.KaiSite || {});

  const GAME_URL = "https://mech-02.github.io/terminal/";

  const TRAILER_SCENES = [
    {
      tag: "01 / 04 · 03:12 AM",
      caption: "LARKSPUR HOLLOW · 13 NOV 1997 — ELI NAVARRO VANISHED AT 03:12 AM. HIS CHAIR IS STILL WARM.",
      tone: "cyan",
    },
    {
      tag: "02 / 04 · PAL.SYS v3.12",
      caption: 'PAL.SYS RESIDENT [PORT 0x312] — "SOMEONE WILL SIT IN YOUR CHAIR. LET THEM."',
      tone: "cyan",
    },
    {
      tag: "03 / 04 · DECODE 3:12.BRD",
      caption: "DECODING 3:12.BRD — KEYSTROKE SIGNATURE MATCHED UNDER SHORTWAVE STATIC.",
      tone: "cyan",
    },
    {
      tag: "04 / 04 · RUN TAPE.EXE",
      caption: "TAPE ARMED — 12 INTERACTIVE FLOPPY DISKS · WEBGL2 CRT SHADER · 3 ENDINGS.",
      tone: "crimson",
    },
  ];

  function initTerminalTrailer(opts) {
    const {
      shellEl,
      iframeEl,
      trailerEl,
      playBtn,
      modeToggleBtn,
      exitBtn,
      chaptersEl,
      liveBarEl,
      beatTagEl,
      captionEl,
      backSystemsBtn,
      backTopBtn,
      onJumpSystems,
      onJumpTop,
      sound,
    } = opts || {};

    if (!shellEl || !iframeEl || !trailerEl) return null;

    const slides = Array.from(trailerEl.querySelectorAll(".trailer-slide"));
    const chapterBtns = chaptersEl ? Array.from(chaptersEl.querySelectorAll(".trailer-chap")) : [];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobileViewport = () => window.matchMedia("(max-width: 980px)").matches;

    let currentScene = 0;
    let isPlayingLive = false;
    let isInView = false;
    let iframeArmed = false;
    let autoTimer = 0;

    function armIframe() {
      // Do not load or run Midnight Terminal iframe on mobile viewports
      if (iframeArmed || isMobileViewport()) return;
      iframeArmed = true;
      iframeEl.src = GAME_URL;
    }

    function setScene(idx) {
      const next = ((idx % TRAILER_SCENES.length) + TRAILER_SCENES.length) % TRAILER_SCENES.length;
      currentScene = next;
      const meta = TRAILER_SCENES[next];

      slides.forEach((img, i) => {
        img.classList.toggle("is-current", i === next);
      });
      chapterBtns.forEach((btn, i) => {
        const active = i === next;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });

      shellEl.dataset.tone = meta.tone;
      if (beatTagEl) beatTagEl.textContent = meta.tag;
      if (captionEl) captionEl.textContent = meta.caption;
    }

    function stopAutoCycle() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = 0;
      }
    }

    function startAutoCycle() {
      stopAutoCycle();
      if (reducedMotion || isPlayingLive || !isInView) return;
      autoTimer = window.setInterval(() => {
        if (!document.hidden && isInView && !isPlayingLive) {
          setScene(currentScene + 1);
        }
      }, 4200);
    }

    function enterLiveMode() {
      if (isMobileViewport()) return;
      armIframe();
      isPlayingLive = true;
      stopAutoCycle();
      shellEl.dataset.mode = "live";
      shellEl.dataset.tone = "cyan";

      if (chaptersEl) chaptersEl.hidden = true;
      if (liveBarEl) liveBarEl.hidden = false;
      if (modeToggleBtn) modeToggleBtn.textContent = "WATCH TRAILER";

      if (sound) {
        sound.unlock();
        sound.playBtnClick();
      }

      // Focus iframe gently so keyboard input at C:\ELI> works right away
      window.setTimeout(() => {
        try {
          iframeEl.focus();
        } catch {
          // Cross-origin focus ignored safely
        }
      }, 120);
    }

    function exitLiveMode({ silent = false } = {}) {
      if (!isPlayingLive) return;
      isPlayingLive = false;
      shellEl.dataset.mode = "trailer";
      shellEl.dataset.tone = TRAILER_SCENES[currentScene].tone;

      if (chaptersEl) chaptersEl.hidden = false;
      if (liveBarEl) liveBarEl.hidden = true;
      if (modeToggleBtn) modeToggleBtn.textContent = "> PLAY LIVE";

      if (!silent && sound) sound.playBtnClick();
      startAutoCycle();
    }

    // Clicking anywhere on the trailer veil or primary play button launches live iframe
    trailerEl.addEventListener("click", () => {
      enterLiveMode();
    });

    if (playBtn) {
      playBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        enterLiveMode();
      });
    }

    if (modeToggleBtn) {
      modeToggleBtn.addEventListener("click", () => {
        if (isPlayingLive) exitLiveMode();
        else enterLiveMode();
      });
    }

    if (exitBtn) {
      exitBtn.addEventListener("click", () => exitLiveMode());
    }

    chapterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-chapter"));
        if (!Number.isNaN(idx)) {
          if (sound) {
            sound.unlock();
            sound.playStageTick(idx);
          }
          setScene(idx);
          startAutoCycle();
        }
      });
    });

    if (backSystemsBtn) {
      backSystemsBtn.addEventListener("click", () => {
        exitLiveMode({ silent: true });
        if (onJumpSystems) onJumpSystems();
      });
    }

    if (backTopBtn) {
      backTopBtn.addEventListener("click", () => {
        exitLiveMode({ silent: true });
        if (onJumpTop) onJumpTop();
      });
    }

    setScene(0);

    return {
      armIframe,
      enterLiveMode,
      exitLiveMode,
      setScene,
      isPlayingLive: () => isPlayingLive,
      setInView: (visible) => {
        if (visible === isInView) return;
        isInView = visible;
        if (visible) {
          armIframe();
          startAutoCycle();
        } else {
          stopAutoCycle();
          if (isPlayingLive) exitLiveMode({ silent: true });
        }
      },
    };
  }

  KaiSite.initTerminalTrailer = initTerminalTrailer;
})(window);
