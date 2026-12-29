/**
 * Zero-dependency Web Audio procedural sound engine for KERUL.KN / Kai CRT.
 * Tactile retro-hardware foley: soft mechanical latches, CRT phosphor chirps,
 * glitch static bursts, elastic 3-pin cable tension, and crystalline binary ticks.
 */
(function (global) {
  "use strict";
  const KaiSite = (global.KaiSite = global.KaiSite || {});

  function createSoundFX() {
    const AudioCtx = global.AudioContext || global.webkitAudioContext;
    const isTouchDevice =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(pointer: coarse)").matches;
    let ctx = null;
    let masterGain = null;
    let noiseBuf = null;
    let enabled = true;
    let unlocked = false;
    let primed = false;
    let lastBitTick = 0;
    let lastHoverTick = 0;

    function initNodes() {
      if (!ctx) return;
      if (!masterGain) {
        masterGain = ctx.createGain();
        // Slight boost on mobile speakers so tactile SFX stay crisp & audible
        masterGain.gain.value = isTouchDevice ? 1.55 : 1.0;
        masterGain.connect(ctx.destination);
      }
      if (!noiseBuf) {
        const len = Math.floor(ctx.sampleRate * 0.4);
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }
    }

    function unlock() {
      if (!AudioCtx) return;
      // iOS 17+ Safari: allow Web Audio playback even when the iPhone side Ring/Silent switch is on mute
      try {
        if (navigator.audioSession && navigator.audioSession.type !== "playback") {
          navigator.audioSession.type = "playback";
        }
      } catch {
        // Ignore on browsers without AudioSession API
      }

      if (!ctx) {
        try {
          ctx = new AudioCtx();
        } catch {
          return;
        }
      }

      initNodes();
      unlocked = true;

      if (ctx.state === "suspended" || ctx.state === "interrupted") {
        ctx.resume().catch(() => {});
      }

      // Prime iOS Safari Web Audio hardware channel with a silent 1-sample buffer inside user gesture
      if (!primed && ctx) {
        primed = true;
        try {
          const silent = ctx.createBuffer(1, 1, 22050);
          const src = ctx.createBufferSource();
          src.buffer = silent;
          src.connect(ctx.destination);
          src.start(0);
        } catch {
          // Safe ignore
        }
      }
    }

    function ensureContext() {
      if (!enabled || !AudioCtx || !unlocked) return null;
      if (!ctx) return null;
      initNodes();
      if (ctx.state === "suspended" || ctx.state === "interrupted") {
        ctx.resume().catch(() => {});
      }
      // Allow scheduling immediately once unlocked (iOS resumes async right inside the tap gesture)
      return ctx.state === "closed" ? null : ctx;
    }

    // Unlock in capture phase so AudioContext is already live BEFORE any button click handler plays SFX
    ["touchstart", "touchend", "pointerdown", "click", "keydown"].forEach((evt) => {
      window.addEventListener(evt, unlock, { capture: true, passive: true });
    });

    function tone(c, {
      type = "sine",
      freq = 440,
      freqEnd = null,
      dur = 0.08,
      gain = 0.06,
      delay = 0,
      filterHz = 3600,
    }) {
      const t0 = c.currentTime + delay;
      const osc = c.createOscillator();
      const flt = c.createBiquadFilter();
      const amp = c.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (freqEnd !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(24, freqEnd), t0 + dur);
      }

      flt.type = "lowpass";
      flt.frequency.setValueAtTime(filterHz, t0);

      amp.gain.setValueAtTime(0.0001, t0);
      amp.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.012, dur * 0.25));
      amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      osc.connect(flt);
      flt.connect(amp);
      amp.connect(masterGain || c.destination);

      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    }

    function noiseBurst(c, { dur = 0.06, gain = 0.04, bandpassHz = 2200, q = 1.4, delay = 0 }) {
      if (!noiseBuf) return;
      const t0 = c.currentTime + delay;
      const src = c.createBufferSource();
      src.buffer = noiseBuf;

      const flt = c.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.setValueAtTime(bandpassHz, t0);
      flt.Q.setValueAtTime(q, t0);

      const amp = c.createGain();
      amp.gain.setValueAtTime(0.0001, t0);
      amp.gain.linearRampToValueAtTime(gain, t0 + 0.008);
      amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      src.connect(flt);
      flt.connect(amp);
      amp.connect(masterGain || c.destination);

      src.start(t0, Math.random() * 0.15, dur + 0.02);
    }

    // --- 1. Fluid Hardware Menu Hover Open / Close ---
    function playMenuOpen() {
      const c = ensureContext();
      if (!c) return;
      // Airy mechanical latch + warm ascending dual harmonic glide
      noiseBurst(c, { dur: 0.09, gain: 0.022, bandpassHz: 1800, q: 0.9 });
      tone(c, { type: "triangle", freq: 240, freqEnd: 520, dur: 0.16, gain: 0.045, filterHz: 2200 });
      tone(c, { type: "sine", freq: 480, freqEnd: 740, dur: 0.15, gain: 0.028, delay: 0.035, filterHz: 3200 });
    }

    function playMenuClose() {
      const c = ensureContext();
      if (!c) return;
      noiseBurst(c, { dur: 0.07, gain: 0.016, bandpassHz: 1200, q: 1.0 });
      tone(c, { type: "triangle", freq: 460, freqEnd: 210, dur: 0.13, gain: 0.036, filterHz: 1800 });
    }

    function playMenuItemHover(index = 0) {
      const now = performance.now();
      if (now - lastHoverTick < 35) return;
      lastHoverTick = now;
      const c = ensureContext();
      if (!c) return;
      const notes = [587, 659, 740, 880, 988];
      const f = notes[index % notes.length];
      tone(c, { type: "triangle", freq: f, freqEnd: f * 1.04, dur: 0.038, gain: 0.028, filterHz: 2600 });
    }

    // --- 2. Pixel Button Hover & Mechanical Click ---
    function playBtnHover(index = 0) {
      const now = performance.now();
      if (now - lastHoverTick < 40) return;
      lastHoverTick = now;
      const c = ensureContext();
      if (!c) return;
      const pitches = [520, 587, 659];
      const f = pitches[index % pitches.length];
      tone(c, { type: "square", freq: f, freqEnd: f * 1.12, dur: 0.042, gain: 0.022, filterHz: 1900 });
    }

    function playBtnClick() {
      const c = ensureContext();
      if (!c) return;
      tone(c, { type: "triangle", freq: 180, freqEnd: 72, dur: 0.065, gain: 0.08, filterHz: 900 });
      tone(c, { type: "square", freq: 840, freqEnd: 420, dur: 0.032, gain: 0.026, filterHz: 2400 });
    }

    // --- 3. CRT Eye Glitch & Expression Transitions ---
    function playGlitch(mood = "deadpan") {
      const c = ensureContext();
      if (!c) return;

      if (mood === "error") {
        // Crunchy CRT static tear + low dissonant error buzz
        noiseBurst(c, { dur: 0.14, gain: 0.055, bandpassHz: 2800, q: 1.2 });
        noiseBurst(c, { dur: 0.09, gain: 0.042, bandpassHz: 900, q: 1.8, delay: 0.06 });
        tone(c, { type: "sawtooth", freq: 165, freqEnd: 118, dur: 0.18, gain: 0.045, filterHz: 1100 });
        tone(c, { type: "square", freq: 233, freqEnd: 148, dur: 0.15, gain: 0.028, delay: 0.02, filterHz: 1400 });
        return;
      }

      // Subtle CRT horizontal scan-switch static
      noiseBurst(c, { dur: 0.055, gain: 0.026, bandpassHz: 3200, q: 1.6 });

      if (mood === "happy") {
        // Warm friendly ascending retro 2-note phosphor chime
        tone(c, { type: "triangle", freq: 523, freqEnd: 540, dur: 0.075, gain: 0.045, delay: 0.015, filterHz: 2800 });
        tone(c, { type: "triangle", freq: 698, freqEnd: 730, dur: 0.11, gain: 0.048, delay: 0.075, filterHz: 3200 });
      } else if (mood === "judging") {
        // Sly judging downward eyebrow squint tone
        tone(c, { type: "triangle", freq: 415, freqEnd: 330, dur: 0.11, gain: 0.042, delay: 0.015, filterHz: 1800 });
      } else {
        // Deadpan dry flat hardware beep
        tone(c, { type: "sine", freq: 310, freqEnd: 290, dur: 0.075, gain: 0.038, delay: 0.01, filterHz: 1500 });
      }
    }

    // --- 4. Kai Magnetic Grab, 3-Pin Cable Strain & Spring Release ---
    function playGrab(isPlug = false) {
      const c = ensureContext();
      if (!c) return;
      if (isPlug) {
        // Metallic 3-pin plug clink + rubber grip thud
        tone(c, { type: "triangle", freq: 1180, freqEnd: 820, dur: 0.045, gain: 0.036, filterHz: 3400 });
        tone(c, { type: "sine", freq: 155, freqEnd: 95, dur: 0.075, gain: 0.065, filterHz: 700 });
      } else {
        tone(c, { type: "sine", freq: 195, freqEnd: 120, dur: 0.07, gain: 0.055, filterHz: 900 });
      }
    }

    function playPlugStrain() {
      const c = ensureContext();
      if (!c) return;
      // 60Hz electrical cord unplug buzz + tiny spark snap
      noiseBurst(c, { dur: 0.08, gain: 0.045, bandpassHz: 4200, q: 2.2 });
      tone(c, { type: "sawtooth", freq: 118, freqEnd: 96, dur: 0.14, gain: 0.038, filterHz: 680 });
    }

    function playSnapBack(intensity = 0.5, wasPlugPull = false) {
      const c = ensureContext();
      if (!c) return;
      const clamped = Math.max(0.15, Math.min(1, intensity));
      // Elastic spring boing / mechanical recoil sweep
      tone(c, {
        type: "triangle",
        freq: 145 + clamped * 55,
        freqEnd: 290 + clamped * 170,
        dur: 0.17 + clamped * 0.08,
        gain: 0.048 * (0.65 + clamped * 0.5),
        filterHz: 1800,
      });
      tone(c, {
        type: "sine",
        freq: 260 + clamped * 130,
        freqEnd: 170,
        dur: 0.18,
        gain: 0.032 * clamped,
        delay: 0.07,
        filterHz: 1400,
      });
      if (wasPlugPull) {
        // Authentic soft CRT power-reconnect / degauss chime
        tone(c, { type: "sine", freq: 110, freqEnd: 58, dur: 0.28, gain: 0.055, delay: 0.04, filterHz: 420 });
        tone(c, { type: "triangle", freq: 587, freqEnd: 659, dur: 0.14, gain: 0.034, delay: 0.11, filterHz: 2600 });
      }
    }

    // --- 4b. Rigid Floor Crash Thud, Vent Smoke Hiss & System Reboot Chime ---
    function playPowerDown() {
      const c = ensureContext();
      if (!c) return;
      // Classic CRT power-cut pitch dive + electrical snap
      noiseBurst(c, { dur: 0.11, gain: 0.052, bandpassHz: 2600, q: 1.3 });
      tone(c, { type: "sawtooth", freq: 380, freqEnd: 46, dur: 0.34, gain: 0.055, filterHz: 1400 });
      tone(c, { type: "square", freq: 190, freqEnd: 52, dur: 0.26, gain: 0.032, delay: 0.03, filterHz: 900 });
    }

    function playFloorImpact(strength = 1.0) {
      const c = ensureContext();
      if (!c) return;
      const s = Math.max(0.25, Math.min(1, strength));
      // Heavy rigid plastic/metal CRT chassis drop impact + chassis rattle
      tone(c, { type: "sine", freq: 118 * (0.85 + s * 0.2), freqEnd: 34, dur: 0.22 * s + 0.06, gain: 0.13 * s, filterHz: 420 });
      tone(c, { type: "triangle", freq: 240, freqEnd: 74, dur: 0.09, gain: 0.065 * s, filterHz: 950 });
      noiseBurst(c, { dur: 0.085, gain: 0.072 * s, bandpassHz: 720, q: 0.85 });
      if (s > 0.6) {
        // Short electrical crackle / vent hiss immediately after heavy hit
        noiseBurst(c, { dur: 0.32, gain: 0.030, bandpassHz: 2800, q: 0.7, delay: 0.05 });
      }
    }

    function playSmokeSpark() {
      const c = ensureContext();
      if (!c) return;
      noiseBurst(c, { dur: 0.045, gain: 0.028, bandpassHz: 4400, q: 2.0 });
      tone(c, { type: "sawtooth", freq: 132, freqEnd: 92, dur: 0.06, gain: 0.018, filterHz: 700 });
    }

    function playReboot() {
      const c = ensureContext();
      if (!c) return;
      // Warm CRT degauss swell + clean ascending 3-note system-restored chime
      tone(c, { type: "sine", freq: 64, freqEnd: 136, dur: 0.38, gain: 0.058, filterHz: 480 });
      noiseBurst(c, { dur: 0.12, gain: 0.020, bandpassHz: 1800, q: 1.0 });
      tone(c, { type: "triangle", freq: 392, freqEnd: 400, dur: 0.09, gain: 0.042, delay: 0.12, filterHz: 2600 });
      tone(c, { type: "triangle", freq: 523, freqEnd: 530, dur: 0.10, gain: 0.045, delay: 0.21, filterHz: 3000 });
      tone(c, { type: "triangle", freq: 659, freqEnd: 668, dur: 0.16, gain: 0.048, delay: 0.30, filterHz: 3400 });
    }

    // --- 5. Whisper-soft Cursor Binary Digit Flutter ---
    function playBitTick(speed = 0.5) {
      const now = performance.now();
      if (now - lastBitTick < 68) return;
      lastBitTick = now;
      const c = ensureContext();
      if (!c) return;
      const base = 1150 + Math.random() * 680;
      tone(c, {
        type: "sine",
        freq: base,
        freqEnd: base * 1.06,
        dur: 0.022,
        gain: 0.013 + Math.min(0.012, speed * 0.0004),
        filterHz: 3200,
      });
    }

    // --- 6. Subtle Mechanical Hardware Ratchet on Portfolio Assembly Stage Change ---
    let lastStageTick = 0;
    function playStageTick(stageIndex = 0) {
      const now = performance.now();
      if (now - lastStageTick < 140) return;
      lastStageTick = now;
      const c = ensureContext();
      if (!c) return;
      // Soft stepped mechanical click climbing gently across stages 01..08
      const baseFreq = 260 + (stageIndex % 8) * 34;
      noiseBurst(c, { dur: 0.028, gain: 0.016, bandpassHz: 2400, q: 1.8 });
      tone(c, {
        type: "triangle",
        freq: baseFreq,
        freqEnd: baseFreq * 1.18,
        dur: 0.048,
        gain: 0.026,
        filterHz: 2200,
      });
    }

    // --- 7. Subtle CRT Signal-Hijack Degauss Sweep (Stage 08 -> Midnight Terminal) ---
    let lastHijack = 0;
    function playSignalHijack() {
      const now = performance.now();
      if (now - lastHijack < 900) return;
      lastHijack = now;
      const c = ensureContext();
      if (!c) return;
      noiseBurst(c, { dur: 0.14, gain: 0.026, bandpassHz: 1900, q: 1.4 });
      tone(c, { type: "sine", freq: 112, freqEnd: 54, dur: 0.34, gain: 0.06, filterHz: 420 });
      tone(c, { type: "triangle", freq: 440, freqEnd: 312, dur: 0.16, gain: 0.024, delay: 0.05, filterHz: 1800 });
    }

    function setEnabled(val) {
      enabled = Boolean(val);
      return enabled;
    }

    return {
      unlock,
      isEnabled: () => enabled,
      setEnabled,
      toggle: () => setEnabled(!enabled),
      playMenuOpen,
      playMenuClose,
      playMenuItemHover,
      playBtnHover,
      playBtnClick,
      playGlitch,
      playGrab,
      playPlugStrain,
      playSnapBack,
      playPowerDown,
      playFloorImpact,
      playSmokeSpark,
      playReboot,
      playBitTick,
      playStageTick,
      playSignalHijack,
    };
  }

  KaiSite.sound = createSoundFX();
})(window);
