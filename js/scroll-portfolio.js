/**
 * Unified GSAP ScrollTrigger Master Stage:
 *   Phase A (t = 0.00 -> 1.35): Sticky Home Hero blurs, scales gently back & dissolves
 *                               while the Obsidian Chamfered Door glides in from the RIGHT
 *                               and the 3D scroll_bot assembly sweeps in from the LEFT.
 *   Phase B (t = 1.35 -> 9.35): Pinned 8-stage linear hardware assembly scrub (Frames 001..240)
 *                               synced 1-to-1 with Projects 01..08.
 */
(function (global) {
  "use strict";
  const KaiSite = (global.KaiSite = global.KaiSite || {});

  const DOOR_DUR = 1.35;
  const STAGE_DUR = 1.0;
  const TOTAL_TL_DUR = DOOR_DUR + 8 * STAGE_DUR; // 9.35

  const PROJECTS = [
    {
      num: "01",
      title: "LOGISTICS APP",
      fullName: "Logistics & Transport App",
      desc: "LOGISTICS & TRANSPORT APP — CROSS-PLATFORM FLUTTER APPLICATION DESIGNED FOR FLEET OPERATIONS, DELIVERY ROUTING, AND REAL-TIME REST API SYNC.",
      stack: ["FLUTTER", "DART", "UI/UX", "REST API"],
      stageName: "BARE CHASSIS & FRAME",
      frameStart: 1,
      frameEnd: 30,
      heroFrame: 19,
      jumpTime: DOOR_DUR + 0.12,
    },
    {
      num: "02",
      title: "AI CAMPAIGN",
      fullName: "AI-Powered Campaign Platform",
      desc: "AI-POWERED CAMPAIGN PLATFORM — END-TO-END CONTEST SYSTEM WITH AI RECEIPT VERIFICATION. PROCESSED 4,000+ SUBMISSIONS, AUTOMATING 81% OF APPROVALS.",
      stack: ["LARAVEL", "PYTHON", "AI AUTOMATION", "MYSQL"],
      stageName: "INTERNAL GEARS & POWER",
      frameStart: 31,
      frameEnd: 60,
      heroFrame: 48,
      jumpTime: DOOR_DUR + 1.60,
    },
    {
      num: "03",
      title: "ATTENDANCE + WA",
      fullName: "Attendance + WhatsApp System",
      desc: "ATTENDANCE + WHATSAPP SYSTEM — MULTI-PLATFORM CHECK-IN TRACKER CONNECTING LARAVEL, FLUTTER, AND REACT WITH AUTOMATED TWILIO WHATSAPP ALERTS.",
      stack: ["LARAVEL", "FLUTTER", "REACT", "TWILIO"],
      stageName: "MOTHERBOARD & LOGIC PCBS",
      frameStart: 61,
      frameEnd: 90,
      heroFrame: 78,
      jumpTime: DOOR_DUR + 2.60,
    },
    {
      num: "04",
      title: "PALM OIL MILL",
      fullName: "Palm Oil Mill Management System",
      desc: "PALM OIL MILL MANAGEMENT SYSTEM — FULL-STACK WEB PLATFORM BUILT WITH LARAVEL, PHP, AND MYSQL TO MANAGE INTAKE RECORDS, PRODUCTION LOGS, AND MILL REPORTING.",
      stack: ["LARAVEL", "PHP", "MYSQL", "WEB APP"],
      stageName: "FLOPPY DRIVE & COOLING FAN",
      frameStart: 91,
      frameEnd: 120,
      heroFrame: 108,
      jumpTime: DOOR_DUR + 3.60,
    },
    {
      num: "05",
      title: "CV PROTOTYPE",
      fullName: "Photoshop-Style CV Prototype",
      desc: "PHOTOSHOP-STYLE CV PROTOTYPE — DESKTOP IMAGE-EDITING INTERFACE IN PYTHON AND PYQT6 COMBINING LAYERED CONTROLS WITH REAL-TIME COMPUTER VISION PIPELINES.",
      stack: ["PYTHON", "PYQT6", "COMPUTER VISION"],
      stageName: "CRT GLASS TUBE & OPTICS",
      frameStart: 121,
      frameEnd: 150,
      heroFrame: 138,
      jumpTime: DOOR_DUR + 4.60,
    },
    {
      num: "06",
      title: "AI DATA MODEL",
      fullName: "AI Data Analysis & Modelling",
      desc: "AI DATA ANALYSIS & MODELLING — STATISTICAL EXPLORATION, FEATURE ENGINEERING, AND PREDICTIVE MODELLING WORKFLOWS BUILT IN R AND RSTUDIO.",
      stack: ["RSTUDIO", "R", "DATA ANALYSIS"],
      stageName: "BLUE CASING PANELS",
      frameStart: 151,
      frameEnd: 180,
      heroFrame: 165,
      jumpTime: DOOR_DUR + 5.50,
    },
    {
      num: "07",
      title: "STEM LAB APP",
      fullName: "STEM Virtual Lab Application",
      desc: "STEM VIRTUAL LAB APPLICATION — INTERACTIVE FLUTTER SIMULATION ENVIRONMENT CRAFTED WITH HUMAN-COMPUTER INTERACTION PRINCIPLES FOR HANDS-ON LEARNING.",
      stack: ["FLUTTER", "DART", "SIMULATION", "HCI"],
      stageName: "BEZEL, TRIM & COILED CABLE",
      frameStart: 181,
      frameEnd: 210,
      heroFrame: 195,
      jumpTime: DOOR_DUR + 6.50,
    },
    {
      num: "08",
      title: "CUSTOM WEBSITES",
      fullName: "Custom WordPress Websites",
      desc: "CUSTOM WORDPRESS WEBSITES — BESPOKE RESPONSIVE BUSINESS SITES ENGINEERED WITH WORDPRESS, ELEMENTOR, CUSTOM PHP, AND CPANEL PRODUCTION DEPLOYMENT.",
      stack: ["WORDPRESS", "ELEMENTOR", "PHP", "CPANEL"],
      stageName: "COMPLETED & POWERED ON",
      frameStart: 211,
      frameEnd: 240,
      heroFrame: 240,
      jumpTime: TOTAL_TL_DUR,
    },
  ];

  async function initScrollPortfolio(opts) {
    const {
      trackEl,
      stageEl,
      heroLayerEl,
      heroScrollCueEl,
      portfolioLayerEl,
      rigEl,
      dossierEl,
      bottomTabEl,
      terminalSectionEl,
      canvas,
      shadowEl,
      bodyEl,
      indexEl,
      titleEl,
      descEl,
      tagsEl,
      stageMetaEl,
      frameReadoutEl,
      pipsEl,
      scrollCueBtn,
      scrollCueLabel,
      sound,
    } = opts || {};

    if (!trackEl || !stageEl || !canvas) return null;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return null;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 1. Load rendered WebP manifest (with built-in fallback for direct file:/// opening!)
    function buildDefaultFrames() {
      const set = new Set([1, 18, 48, 78, 108, 138, 165, 195, 240]);
      for (let f = 1; f <= 240; f += 3) set.add(f);
      return Array.from(set)
        .sort((a, b) => a - b)
        .map((frame) => ({
          frame,
          file: `frame_${String(frame).padStart(3, "0")}.webp`,
        }));
    }

    let manifest = {
      totalFrames: 240,
      width: 560,
      height: 560,
      basePath: "assets/scroll_bot/",
      frames: buildDefaultFrames(),
    };

    try {
      const resp = await fetch("assets/scroll_bot/manifest.json", { cache: "no-cache" });
      if (resp.ok) {
        const fetched = await resp.json();
        if (fetched && Array.isArray(fetched.frames) && fetched.frames.length > 0) {
          manifest = fetched;
        }
      }
    } catch {
      // Uses built-in 88-frame manifest fallback cleanly on file:///
    }

    const frameEntries = Array.isArray(manifest.frames) ? manifest.frames : [];
    const imagesByFrame = new Map();
    const totalLogicalFrames = manifest.totalFrames || 240;

    let currentLogicalFrame = 1;
    let lastDrawnFile = null;
    let activeStageIdx = 0;
    let swapTimer = 0;
    let activeScrollTrigger = null;

    function findNearestEntry(logicalFrame, requireLoaded = false) {
      if (frameEntries.length === 0) return null;
      let best = null;
      let bestDist = Infinity;
      for (let i = 0; i < frameEntries.length; i++) {
        const entry = frameEntries[i];
        if (requireLoaded) {
          const img = imagesByFrame.get(entry.frame);
          if (!img || !img.complete || img.naturalWidth === 0) continue;
        }
        const d = Math.abs(entry.frame - logicalFrame);
        if (d < bestDist) {
          bestDist = d;
          best = entry;
          if (d === 0) break;
        }
      }
      return best;
    }

    function resizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      lastDrawnFile = null;
      drawFrame(currentLogicalFrame, true);
    }

    function drawFrame(logicalFrame, force = false) {
      const clamped = Math.max(1, Math.min(totalLogicalFrames, Math.round(logicalFrame)));
      currentLogicalFrame = clamped;

      if (shadowEl) {
        const prog = (clamped - 1) / Math.max(1, totalLogicalFrames - 1);
        const sx = 0.62 + prog * 0.42;
        const op = 0.56 + prog * 0.42;
        shadowEl.style.transform = `translateX(-52%) scaleX(${sx.toFixed(3)})`;
        shadowEl.style.opacity = op.toFixed(3);
      }

      if (frameReadoutEl) {
        frameReadoutEl.textContent = `FRM ${String(clamped).padStart(3, "0")} / ${totalLogicalFrames}`;
      }

      const exactEntry = findNearestEntry(clamped, false);
      let entryToDraw = exactEntry;
      let img = exactEntry ? imagesByFrame.get(exactEntry.frame) : null;

      if (!img || !img.complete || img.naturalWidth === 0) {
        const fallbackEntry = findNearestEntry(clamped, true);
        if (!fallbackEntry) return;
        entryToDraw = fallbackEntry;
        img = imagesByFrame.get(fallbackEntry.frame);
      }

      if (!img || !entryToDraw) return;
      if (!force && lastDrawnFile === entryToDraw.file) return;
      lastDrawnFile = entryToDraw.file;

      const cw = canvas.width;
      const ch = canvas.height;
      ctx.clearRect(0, 0, cw, ch);

      const scale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (cw - dw) * 0.5;
      const dy = (ch - dh) * 0.5;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, dx, dy, dw, dh);
    }

    // Priority preloader: Stage anchors first -> coarse stride -> remaining frames
    function preloadSequence() {
      if (frameEntries.length === 0) return;

      const seen = new Set();
      const ordered = [];
      const priorityTargets = [16, 18, ...PROJECTS.map((p) => p.heroFrame), totalLogicalFrames];

      priorityTargets.forEach((f) => {
        const match = findNearestEntry(f, false);
        if (match && !seen.has(match.frame)) {
          seen.add(match.frame);
          ordered.push(match);
        }
      });

      for (let i = 0; i < frameEntries.length; i += 2) {
        const e = frameEntries[i];
        if (!seen.has(e.frame)) {
          seen.add(e.frame);
          ordered.push(e);
        }
      }
      for (let i = 1; i < frameEntries.length; i += 2) {
        const e = frameEntries[i];
        if (!seen.has(e.frame)) {
          seen.add(e.frame);
          ordered.push(e);
        }
      }

      let cursor = 0;
      const concurrency = 6;

      function loadNext() {
        if (cursor >= ordered.length) return;
        const entry = ordered[cursor++];
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          imagesByFrame.set(entry.frame, img);
          const nearest = findNearestEntry(currentLogicalFrame, false);
          if ((nearest && nearest.frame === entry.frame) || !lastDrawnFile) {
            drawFrame(currentLogicalFrame, true);
          }
          loadNext();
        };
        img.onerror = () => loadNext();
        img.src = `${manifest.basePath}${entry.file}`;
      }

      for (let w = 0; w < concurrency; w++) loadNext();
    }

    function applyProjectContent(idx) {
      const proj = PROJECTS[idx];
      if (!proj) return;

      if (indexEl) indexEl.textContent = proj.num;
      if (titleEl) titleEl.textContent = proj.title;
      if (descEl) descEl.textContent = proj.desc;
      if (stageMetaEl) stageMetaEl.textContent = `STAGE ${proj.num} · ${proj.stageName}`;

      if (tagsEl) {
        tagsEl.textContent = "";
        for (let i = 0; i < proj.stack.length; i++) {
          const li = document.createElement("li");
          li.className = "dossier-tag";
          li.textContent = proj.stack[i];
          tagsEl.appendChild(li);
        }
      }

      if (pipsEl) {
        pipsEl.querySelectorAll(".stage-pip").forEach((pip, pIdx) => {
          const filled = pIdx <= idx;
          const active = pIdx === idx;
          pip.classList.toggle("is-filled", filled);
          pip.classList.toggle("is-active", active);
          if (active) pip.setAttribute("aria-current", "step");
          else pip.removeAttribute("aria-current");
        });
      }

      if (scrollCueBtn && scrollCueLabel) {
        const isLast = idx === PROJECTS.length - 1;
        scrollCueBtn.classList.remove("is-complete");
        scrollCueLabel.textContent = isLast ? "NEXT SIGNAL" : "SCROLL DOWN";
        scrollCueBtn.setAttribute(
          "aria-label",
          isLast
            ? "Continue into Midnight Terminal interactive game trailer"
            : `Advance to stage ${String(idx + 2).padStart(2, "0")}`
        );
      }
    }

    function setActiveStage(nextIdx, { playAudio = true, immediate = false } = {}) {
      const clamped = Math.max(0, Math.min(PROJECTS.length - 1, nextIdx));
      if (clamped === activeStageIdx && !immediate) return;

      const direction = clamped >= activeStageIdx ? "next" : "prev";
      activeStageIdx = clamped;

      if (playAudio && sound) sound.playStageTick(clamped);

      if (immediate || reducedMotion || !bodyEl) {
        applyProjectContent(clamped);
        return;
      }

      clearTimeout(swapTimer);
      const swapClass = direction === "next" ? "is-swapping-next" : "is-swapping-prev";
      bodyEl.classList.remove("is-swapping-next", "is-swapping-prev");
      bodyEl.classList.add(swapClass);

      swapTimer = window.setTimeout(() => {
        applyProjectContent(clamped);
        bodyEl.classList.remove("is-swapping-next", "is-swapping-prev");
      }, 95);
    }

    function stageFromFrame(frameNum) {
      const f = Math.max(1, Math.min(totalLogicalFrames, frameNum));
      return Math.min(PROJECTS.length - 1, Math.floor((f - 1) / 30));
    }

    function scrollToTimelineTime(tlTime, { playClick = false } = {}) {
      if (playClick && sound) {
        sound.unlock();
        sound.playBtnClick();
      }
      if (!activeScrollTrigger) return;
      const progress = Math.max(0, Math.min(1, tlTime / TOTAL_TL_DUR));
      const targetY = activeScrollTrigger.start + progress * (activeScrollTrigger.end - activeScrollTrigger.start);
      window.scrollTo({
        top: Math.round(targetY),
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }

    function jumpToStage(stageIdx) {
      const clamped = Math.max(0, Math.min(PROJECTS.length - 1, stageIdx));
      const proj = PROJECTS[clamped];
      if (!proj) return;
      if (activeScrollTrigger) {
        scrollToTimelineTime(proj.jumpTime, { playClick: true });
      } else {
        drawFrame(proj.heroFrame, true);
        setActiveStage(clamped, { playAudio: false });
      }
    }

    function jumpToTerminal() {
      if (sound) {
        sound.unlock();
        sound.playBtnClick();
      }
      if (terminalSectionEl) {
        const top = Math.round(terminalSectionEl.getBoundingClientRect().top + window.scrollY);
        window.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
      }
    }

    function jumpHome() {
      if (sound) {
        sound.unlock();
        sound.playBtnClick();
      }
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    }

    // Wire 8 slanted progress pip buttons
    if (pipsEl) {
      pipsEl.querySelectorAll(".stage-pip").forEach((pip) => {
        pip.addEventListener("click", () => {
          const idx = Number(pip.getAttribute("data-stage"));
          if (!Number.isNaN(idx)) jumpToStage(idx);
        });
      });
    }

    // Wire dossier bottom-right SCROLL DOWN / NEXT SIGNAL button
    if (scrollCueBtn) {
      scrollCueBtn.addEventListener("click", () => {
        if (activeStageIdx >= PROJECTS.length - 1) {
          jumpToTerminal();
        } else {
          jumpToStage(activeStageIdx + 1);
        }
      });
    }

    // Initial state & preloading
    applyProjectContent(0);
    resizeCanvas();
    preloadSequence();

    if ("ResizeObserver" in global) {
      const ro = new ResizeObserver(() => resizeCanvas());
      ro.observe(canvas);
    } else {
      window.addEventListener("resize", resizeCanvas, { passive: true });
    }

    // Build Responsive GSAP Master Timeline (Desktop horizontal door vs Mobile vertical door)
    const gsap = global.gsap;
    const ScrollTrigger = global.ScrollTrigger;

    if (gsap && ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);

      const mm = gsap.matchMedia();

      function frameFromTimelineTime(t) {
        if (t <= DOOR_DUR) {
          // Sweep in at full-scale chassis (Frames 14 -> 19) so mid-door entrance looks bold & solid
          const p = Math.max(0, Math.min(1, t / DOOR_DUR));
          return Math.round(14 + p * 5);
        }
        if (t <= DOOR_DUR + STAGE_DUR) {
          // Stage 01 locks chassis straps cleanly (Frames 19 -> 30)
          const p = (t - DOOR_DUR) / STAGE_DUR;
          return Math.round(19 + p * 11);
        }
        // Stages 02..08 map linearly: exact 30 frames per 1.0 timeline unit (30 -> 240)
        const restDur = STAGE_DUR * (PROJECTS.length - 1);
        const p = Math.max(0, Math.min(1, (t - (DOOR_DUR + STAGE_DUR)) / restDur));
        return Math.round(30 + p * (totalLogicalFrames - 30));
      }

      function buildMasterTimeline(isMobile) {
        if (portfolioLayerEl) {
          portfolioLayerEl.classList.add("is-gsap-ready");
          portfolioLayerEl.classList.remove("is-active");
        }
        if (heroLayerEl) {
          heroLayerEl.classList.remove("is-dismissed");
          heroLayerEl.setAttribute("aria-hidden", "false");
        }

        // First clear any stale transforms from previous breakpoint BEFORE setting new poses
        gsap.set(
          [heroLayerEl, heroScrollCueEl, dossierEl, rigEl, bottomTabEl].filter(Boolean),
          { clearProps: "transform,opacity,filter,visibility" }
        );

        drawFrame(14, true);

        const tl = gsap.timeline({
          onUpdate: () => {
            const t = tl.time();
            const doorSettled = t >= DOOR_DUR * 0.42;
            const heroGone = t >= DOOR_DUR * 0.94;

            if (portfolioLayerEl) {
              portfolioLayerEl.classList.toggle("is-active", doorSettled);
            }
            if (heroLayerEl) {
              heroLayerEl.classList.toggle("is-dismissed", heroGone);
              heroLayerEl.setAttribute("aria-hidden", heroGone ? "true" : "false");
            }

            const f = frameFromTimelineTime(t);
            drawFrame(f);
            const nextStage = t < DOOR_DUR ? 0 : stageFromFrame(f);
            if (nextStage !== activeStageIdx) {
              setActiveStage(nextStage, { playAudio: doorSettled });
            }
          },
          scrollTrigger: {
            trigger: trackEl,
            pin: stageEl,
            start: "top top",
            end: () => `+=${Math.round(window.innerHeight * (isMobile ? 5.6 : 6.8))}`,
            scrub: reducedMotion ? true : 0.44,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // -----------------------------------------------------------------
        // PHASE A (0.00 -> 1.35): Sticky Home Blur + Left/Right Door Reveal
        // -----------------------------------------------------------------
        if (heroScrollCueEl) {
          tl.fromTo(
            heroScrollCueEl,
            { opacity: 1, y: 0 },
            { opacity: 0, y: 12, duration: 0.28, ease: "power2.out", immediateRender: true },
            0
          );
        }

        if (heroLayerEl) {
          tl.fromTo(
            heroLayerEl,
            { opacity: 1, scale: 1, filter: "blur(0px)" },
            {
              opacity: 0,
              scale: reducedMotion ? 1 : 0.92,
              filter: reducedMotion ? "blur(0px)" : "blur(18px)",
              duration: 1.15,
              ease: "power2.inOut",
              immediateRender: true,
            },
            0.04
          );
        }

        // Black chamfered door stays completely off-screen at scrollY=0, slides in cleanly from RIGHT (or UP on mobile)
        tl.fromTo(
          dossierEl,
          { xPercent: isMobile ? 0 : 116, yPercent: isMobile ? 116 : 0 },
          {
            xPercent: 0,
            yPercent: 0,
            duration: 1.24,
            ease: "power2.out",
            immediateRender: true,
          },
          0.06
        );

        // 3D scroll_bot stays hidden off-screen LEFT at scrollY=0, sweeps smoothly in as door enters
        tl.fromTo(
          rigEl,
          {
            xPercent: isMobile ? -68 : -96,
            yPercent: isMobile ? 0 : 6,
            rotation: isMobile ? -6 : -9,
            scale: 0.84,
            opacity: 0,
          },
          {
            xPercent: 0,
            yPercent: 0,
            rotation: 0,
            scale: 1,
            opacity: 1,
            duration: 1.22,
            ease: "power2.out",
            immediateRender: true,
          },
          0.10
        );

        if (!isMobile && bottomTabEl) {
          tl.fromTo(
            bottomTabEl,
            { xPercent: -50, yPercent: 140 },
            { xPercent: -50, yPercent: 0, duration: 0.65, ease: "power2.out", immediateRender: true },
            0.65
          );
        }

        // Hold exact Stage 01..08 duration (8.0s) — after Stage 08 completes, section unpins naturally into Midnight Terminal below!
        tl.to({}, { duration: PROJECTS.length * STAGE_DUR }, DOOR_DUR);

        activeScrollTrigger = tl.scrollTrigger;
        return () => {
          activeScrollTrigger = null;
        };
      }

      mm.add("(min-width: 981px)", () => buildMasterTimeline(false));
      mm.add("(max-width: 980px)", () => buildMasterTimeline(true));
    }

    return {
      projects: PROJECTS,
      jumpToStage,
      jumpToTerminal,
      jumpHome,
      getActiveStage: () => activeStageIdx,
      getCurrentFrame: () => currentLogicalFrame,
      getMidDoorScrollY: () => {
        if (!activeScrollTrigger) return 0;
        const p = (DOOR_DUR * 0.52) / TOTAL_TL_DUR;
        return Math.round(activeScrollTrigger.start + p * (activeScrollTrigger.end - activeScrollTrigger.start));
      },
      setPreviewFrame: (f) => {
        drawFrame(f, true);
        setActiveStage(stageFromFrame(f), { playAudio: false, immediate: true });
      },
    };
  }

  KaiSite.initScrollPortfolio = initScrollPortfolio;
})(window);
