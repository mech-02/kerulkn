(function (global) {
  "use strict";

  async function boot() {
    const KaiSite = global.KaiSite || {};
    const sound = KaiSite.sound;

    // 1. Cursor-reactive left & right binary bit columns (turns emerald green during ERROR)
    const binaryCtrl = KaiSite.initBinaryColumns
      ? KaiSite.initBinaryColumns(document.getElementById("binary-canvas"))
      : null;
    KaiSite.binary = binaryCtrl;

    // 2. Perspective-locked 4-eyes CRT glitch overlay + magnetic 3-pin pull + rigid floor crash
    const kai = KaiSite.initKaiEyes
      ? await KaiSite.initKaiEyes({
          stageEl: document.getElementById("kai-stage"),
          physicsEl: document.getElementById("kai-physics-rig"),
          shadowEl: document.getElementById("kai-ground-shadow"),
          plugZoneEl: document.getElementById("kai-plug-zone"),
          heroGridEl: document.querySelector(".hero-grid"),
          imgEl: document.getElementById("kai-crt-img"),
          clipEl: document.getElementById("crt-overlay-clip"),
          canvas: document.getElementById("kai-eyes-canvas"),
          onErrorModeChange: (isError) => {
            if (binaryCtrl) binaryCtrl.setErrorMode(isError);
          },
        })
      : null;

    KaiSite.eyes = kai;

    // 2b. Act III Midnight Terminal trailer reel + live playable iframe controller
    let portfolio = null;
    const terminal = KaiSite.initTerminalTrailer
      ? KaiSite.initTerminalTrailer({
          shellEl: document.getElementById("terminal-shell"),
          iframeEl: document.getElementById("terminal-iframe"),
          trailerEl: document.getElementById("terminal-trailer"),
          playBtn: document.getElementById("terminal-play-btn"),
          modeToggleBtn: document.getElementById("terminal-mode-toggle"),
          exitBtn: document.getElementById("terminal-exit-btn"),
          chaptersEl: document.getElementById("trailer-chapters"),
          liveBarEl: document.getElementById("terminal-live-bar"),
          beatTagEl: document.getElementById("trailer-beat-tag"),
          captionEl: document.getElementById("trailer-caption"),
          backSystemsBtn: document.getElementById("terminal-back-systems"),
          backTopBtn: document.getElementById("terminal-back-top"),
          onJumpSystems: () => {
            if (portfolio) portfolio.jumpToStage(7);
          },
          onJumpTop: () => {
            if (portfolio) portfolio.jumpHome();
          },
          sound,
        })
      : null;

    KaiSite.terminal = terminal;

    // 2c. Unified sticky Hero -> horizontal chamfered door -> 8-stage 3D assembly (unpins into Midnight Terminal below!)
    const terminalSectionEl = document.getElementById("terminal");
    portfolio = KaiSite.initScrollPortfolio
      ? await KaiSite.initScrollPortfolio({
          trackEl: document.getElementById("experience"),
          stageEl: document.getElementById("experience-stage"),
          heroLayerEl: document.getElementById("hero"),
          heroScrollCueEl: document.getElementById("hero-scroll-cue"),
          portfolioLayerEl: document.getElementById("work"),
          rigEl: document.getElementById("scrollbot-rig"),
          dossierEl: document.getElementById("portfolio-dossier"),
          bottomTabEl: document.getElementById("portfolio-bottom-tab"),
          terminalSectionEl,
          canvas: document.getElementById("scrollbot-canvas"),
          shadowEl: document.getElementById("scrollbot-shadow"),
          bodyEl: document.getElementById("dossier-body"),
          indexEl: document.getElementById("dossier-index"),
          titleEl: document.getElementById("dossier-title"),
          descEl: document.getElementById("dossier-desc"),
          tagsEl: document.getElementById("dossier-tags"),
          stageMetaEl: document.getElementById("dossier-stage-meta"),
          frameReadoutEl: document.getElementById("dossier-frame-readout"),
          pipsEl: document.getElementById("dossier-pips"),
          scrollCueBtn: document.getElementById("dossier-scroll-cue"),
          scrollCueLabel: document.getElementById("dossier-scroll-label"),
          sound,
        })
      : null;

    KaiSite.portfolio = portfolio;

    // 2d. Act IV Client Websites inline walkthroughs & fullscreen lightbox
    const clients = KaiSite.initClientWebsites
      ? KaiSite.initClientWebsites({
          sectionEl: document.getElementById("clients"),
          lightboxEl: document.getElementById("client-lightbox"),
          lightboxVideoEl: document.getElementById("lightbox-video"),
          lightboxTitleEl: document.getElementById("lightbox-title"),
          lightboxMetaEl: document.getElementById("lightbox-meta"),
          lightboxCloseBtn: document.getElementById("lightbox-close"),
          sound,
        })
      : null;

    KaiSite.clients = clients;

    // 2e. Act V The Journey (2002 -> 2018 -> 2019 -> 2025) pinned blueprint roadmap
    const journey = KaiSite.initJourneyStory
      ? KaiSite.initJourneyStory({
          outerEl: document.getElementById("journey-pin-outer"),
          progressPathEl: document.getElementById("journey-road-progress"),
          avatarEl: document.getElementById("journey-avatar"),
          avatarImgEl: document.getElementById("journey-avatar-img"),
          nodesContainerEl: document.getElementById("journey-nodes"),
          cardEl: document.getElementById("journey-card"),
          yearBadgeEl: document.getElementById("journey-year-badge"),
          placeEl: document.getElementById("journey-place"),
          titleEl: document.getElementById("journey-card-title"),
          descEl: document.getElementById("journey-card-desc"),
          stepBtnsEl: document.getElementById("journey-step-btns"),
          sound,
        })
      : null;

    KaiSite.journey = journey;

    // Pixel-accurate dark-surface detector for top-left KERUL.KN logo contrast
    // (#terminal, #clients, and #contact are dark; #experience and #story are bright silver studio)
    const darkSurfaces = Array.from(document.querySelectorAll('[data-dark-surface="true"]'));
    const footerEl = document.getElementById("contact");
    const navSections = [
      { id: "#hero", el: document.getElementById("experience") },
      { id: "#terminal", el: document.getElementById("terminal") },
      { id: "#clients", el: document.getElementById("clients") },
      { id: "#story", el: document.getElementById("story") },
      { id: "#contact", el: footerEl },
    ];
    let chromeRaf = false;
    function syncTopChromeContrast() {
      chromeRaf = false;
      const probeY = 38;
      let overDark = false;
      for (let i = 0; i < darkSurfaces.length; i++) {
        const r = darkSurfaces[i].getBoundingClientRect();
        if (r.top <= probeY && r.bottom > probeY) {
          overDark = true;
          break;
        }
      }
      document.body.classList.toggle("is-midnight-active", overDark);
      const inFooter = Boolean(footerEl && footerEl.getBoundingClientRect().top <= probeY + 24);
      document.body.classList.toggle("is-in-footer", inFooter);

      // Keep MENU active-section indicator cleanly synced as user scrolls
      let activeHref = "#hero";
      const midY = window.innerHeight * 0.4;
      for (let i = 0; i < navSections.length; i++) {
        const s = navSections[i];
        if (!s.el) continue;
        const r = s.el.getBoundingClientRect();
        if (r.top <= midY && r.bottom > midY) {
          if (s.id === "#hero" && window.scrollY > window.innerHeight * 0.35) {
            activeHref = "#work";
          } else {
            activeHref = s.id;
          }
          break;
        }
      }
      document.querySelectorAll(".menu-fluid-link").forEach((link) => {
        link.classList.toggle("is-current", link.getAttribute("href") === activeHref);
      });
    }

    window.addEventListener("scroll", () => {
      if (!chromeRaf) {
        chromeRaf = true;
        requestAnimationFrame(syncTopChromeContrast);
      }
    }, { passive: true });
    window.addEventListener("resize", syncTopChromeContrast, { passive: true });
    syncTopChromeContrast();

    // Natural scroll observers for Act III Midnight Terminal (pre-arms iframe early + trailer play/pause)
    if (terminalSectionEl && "IntersectionObserver" in global) {
      const prearmObs = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            if (terminal) terminal.armIframe();
            prearmObs.disconnect();
          }
        },
        { rootMargin: "700px 0px" }
      );
      prearmObs.observe(terminalSectionEl);

      let wasInTerminal = false;
      const viewObs = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          const inView = Boolean(entry && entry.isIntersecting);
          if (terminal) terminal.setInView(inView);
          if (inView && !wasInTerminal && sound && sound.playSignalHijack) {
            sound.playSignalHijack();
          }
          wasInTerminal = inView;
        },
        { threshold: 0.35 }
      );
      viewObs.observe(terminalSectionEl);
    }

    // Footer back-to-top button
    const footerTopBtn = document.getElementById("footer-back-top");
    if (footerTopBtn) {
      footerTopBtn.addEventListener("click", () => {
        if (terminal) terminal.exitLiveMode({ silent: true });
        if (clients) clients.pauseAll();
        if (portfolio) portfolio.jumpHome();
        else window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    // 2f. Bottom-Left Floating Animated Pixel-Kai Companion (Click -> WhatsApp & LinkedIn)
    const kaiDock = document.getElementById("kai-float-dock");
    const kaiFloatBtn = document.getElementById("kai-float-btn");
    if (kaiDock && kaiFloatBtn) {
      // Lively idle cycle across all 4 sprites: 0=Happy, 1=Judging, 2=Alert, 3=Sleepy
      const exprSequence = [0, 1, 0, 3, 2, 1];
      let seqIdx = 0;
      let isDockOpen = false;
      let isHovered = false;
      const reducedFloat = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      function setDockExpr(code) {
        kaiDock.dataset.expr = String(code);
      }

      function setDockOpen(open, { silent = false } = {}) {
        if (open === isDockOpen) return;
        isDockOpen = open;
        kaiDock.dataset.open = open ? "true" : "false";
        kaiFloatBtn.setAttribute("aria-expanded", open ? "true" : "false");
        setDockExpr(open ? 0 : exprSequence[seqIdx]);

        if (!silent && sound) {
          sound.unlock();
          if (open) sound.playMenuOpen();
          else sound.playMenuClose();
        }
      }

      kaiFloatBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        setDockOpen(!isDockOpen);
      });

      kaiFloatBtn.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "touch") return;
        isHovered = true;
        if (!isDockOpen) setDockExpr(2); // Perks right up to Alert (O O) on hover!
      });

      kaiFloatBtn.addEventListener("pointerleave", (e) => {
        if (e.pointerType === "touch") return;
        isHovered = false;
        if (!isDockOpen) setDockExpr(exprSequence[seqIdx]);
      });

      kaiDock.querySelectorAll(".kai-quick-link").forEach((link, idx) => {
        link.addEventListener("pointerenter", (e) => {
          if (e.pointerType === "touch") return;
          setDockExpr(idx === 0 ? 0 : 2); // Happy for WhatsApp, Alert for LinkedIn
          if (sound) sound.playMenuItemHover(idx);
        });
        link.addEventListener("click", () => {
          if (sound) {
            sound.unlock();
            sound.playBtnClick();
          }
          setDockOpen(false, { silent: true });
        });
      });

      document.addEventListener("pointerdown", (e) => {
        if (isDockOpen && !kaiDock.contains(e.target)) {
          setDockOpen(false);
        }
      });

      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && isDockOpen) {
          setDockOpen(false);
          kaiFloatBtn.focus();
        }
      });

      if (!reducedFloat) {
        window.setInterval(() => {
          if (document.hidden || isDockOpen || isHovered) return;
          seqIdx = (seqIdx + 1) % exprSequence.length;
          setDockExpr(exprSequence[seqIdx]);
        }, 3200);
      }
    }

    // 3. Pixel button hover/click retro SFX (does NOT override Kai's face unless clicked!)
    const pixelButtons = document.querySelectorAll(".pixel-btn");
    pixelButtons.forEach((btn, idx) => {
      btn.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "touch") return;
        const bIdx = Number(btn.getAttribute("data-btn-idx") ?? idx);
        if (sound) sound.playBtnHover(bIdx);
      });
      btn.addEventListener("click", () => {
        if (sound) {
          sound.unlock();
          sound.playBtnClick();
        }
      });
    });

    // 3b. Smooth in-page hash navigation (#hero, #work, #terminal, #clients, #story, #contact)
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const hash = anchor.getAttribute("href");
        if (!hash || hash === "#") return;
        e.preventDefault();
        if (terminal) terminal.exitLiveMode({ silent: true });
        if (clients) clients.pauseAll();
        if (hash === "#hero") {
          if (portfolio) portfolio.jumpHome();
          else window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
          return;
        }
        if (hash === "#work" && portfolio) {
          portfolio.jumpToStage(0);
          return;
        }
        if (hash === "#terminal" && portfolio) {
          portfolio.jumpToTerminal();
          return;
        }
        const target = document.querySelector(hash);
        if (target) {
          const top = Math.round(target.getBoundingClientRect().top + window.scrollY);
          window.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
        }
      });
    });

    // Keyboard shortcuts 1–4 for testing/demo of all 4 eye expressions
    if (kai) {
      const keyMap = { "1": "deadpan", "2": "judging", "3": "happy", "4": "error" };
      window.addEventListener("keydown", (e) => {
        if (e.target.matches("input, textarea, select")) return;
        const mood = keyMap[e.key];
        if (mood) {
          if (sound) sound.unlock();
          kai.setMood(mood, { forceGlitch: true, userAction: true, playSound: true });
        }
      });
    }

    // 4. Fluid Hover-Expand Top-Center Hardware MENU Island (smooth 6-vertex morph, clean click toggle, post-close cooldown)
    const menuIsland = document.getElementById("menu-island");
    const menuTrigger = document.getElementById("menu-trigger");
    const menuLabelEl = menuIsland ? menuIsland.querySelector(".menu-label") : null;
    const menuLinks = menuIsland ? menuIsland.querySelectorAll(".menu-fluid-link") : [];
    const sfxToggle = document.getElementById("sfx-toggle");
    const sfxLabel = document.getElementById("sfx-label");

    let isMenuOpen = false;
    let isPinned = false;
    let closeDelayTimer = 0;
    let suppressHoverUntil = 0;
    const fineHover = window.matchMedia("(hover: hover) and (pointer: fine)");

    function setMenuOpen(open, { silent = false } = {}) {
      if (!menuIsland || !menuTrigger) return;
      if (open === isMenuOpen) return;
      isMenuOpen = open;
      menuIsland.dataset.open = open ? "true" : "false";
      menuTrigger.setAttribute("aria-expanded", open ? "true" : "false");
      if (menuLabelEl) menuLabelEl.textContent = open ? "CLOSE" : "MENU";

      if (!silent && sound) {
        if (open) sound.playMenuOpen();
        else sound.playMenuClose();
      }
    }

    if (menuIsland && menuTrigger) {
      menuIsland.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "touch" || !fineHover.matches) return;
        if (performance.now() < suppressHoverUntil) return;
        clearTimeout(closeDelayTimer);
        setMenuOpen(true);
      });

      menuIsland.addEventListener("pointerleave", (e) => {
        if (e.pointerType === "touch" || isPinned) return;
        clearTimeout(closeDelayTimer);
        closeDelayTimer = window.setTimeout(() => {
          setMenuOpen(false);
        }, 200);
      });

      menuTrigger.addEventListener("click", (e) => {
        e.stopPropagation();
        clearTimeout(closeDelayTimer);
        if (sound) sound.unlock();
        if (isMenuOpen) {
          // Clicking trigger while open ALWAYS closes cleanly and suppresses instant hover bounce-back
          isPinned = false;
          suppressHoverUntil = performance.now() + 420;
          setMenuOpen(false);
        } else {
          isPinned = true;
          setMenuOpen(true);
        }
      });

      menuLinks.forEach((link, idx) => {
        link.addEventListener("pointerenter", (e) => {
          if (e.pointerType === "touch") return;
          const mIdx = Number(link.getAttribute("data-menu-idx") ?? idx);
          if (sound) sound.playMenuItemHover(mIdx);
        });
        link.addEventListener("click", () => {
          if (sound) sound.playBtnClick();
          isPinned = false;
          suppressHoverUntil = performance.now() + 480;
          setMenuOpen(false, { silent: true });
        });
      });

      document.addEventListener("pointerdown", (e) => {
        if (isMenuOpen && !menuIsland.contains(e.target)) {
          isPinned = false;
          setMenuOpen(false);
        }
      });

      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && isMenuOpen) {
          isPinned = false;
          suppressHoverUntil = performance.now() + 420;
          setMenuOpen(false);
          menuTrigger.focus();
        }
      });
    }

    if (sfxToggle && sfxLabel && sound) {
      sfxToggle.addEventListener("click", (e) => {
        e.stopPropagation();
        sound.unlock();
        const next = sound.toggle();
        sfxToggle.setAttribute("aria-pressed", next ? "true" : "false");
        sfxLabel.textContent = next ? "SFX ON" : "SFX OFF";
        if (next) sound.playBtnClick();
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);
