/**
 * Act IV: Client Websites — Inline Desktop/Mobile Walkthrough Players + Fullscreen Lightbox.
 * Supports OSTC5 (16:9 desktop), Bilbo (9:16 mobile), and Raja Sehari (9:16 mobile).
 */
(function (global) {
  "use strict";
  const KaiSite = (global.KaiSite = global.KaiSite || {});

  const CLIENTS = {
    ostc5: {
      title: "OSTC5 — Hospitality Training & Consultancy",
      urlLabel: "ostc5.com · Desktop Walkthrough",
      poster: "assets/clients/ostc5-poster.jpg",
      video: "assets/clients/ostc5.mp4",
      format: "desktop",
    },
    bilbo: {
      title: "Bilbo — Travel & Tour Agency",
      urlLabel: "bilbotravel.com · Mobile Walkthrough",
      poster: "assets/clients/bilbo-poster.jpg",
      video: "assets/clients/bilbo.mp4",
      format: "mobile",
    },
    "raja-sehari": {
      title: "Raja Sehari — Digital Wedding Invitations",
      urlLabel: "Raja Sehari · Mobile Walkthrough",
      poster: "assets/clients/raja-poster.jpg",
      video: "assets/clients/raja.mp4",
      format: "mobile",
    },
  };

  function initClientWebsites(opts) {
    const {
      sectionEl,
      lightboxEl,
      lightboxVideoEl,
      lightboxTitleEl,
      lightboxMetaEl,
      lightboxCloseBtn,
      sound,
    } = opts || {};

    if (!sectionEl) return null;

    const inlineVideos = new Map();

    function pauseAllInlineExcept(keepId = null) {
      inlineVideos.forEach((vid, id) => {
        if (id !== keepId && !vid.paused) {
          vid.pause();
        }
      });
    }

    function playInline(clientId) {
      const data = CLIENTS[clientId];
      if (!data) return;

      const card = sectionEl.querySelector(`[data-client-id="${clientId}"]`);
      if (!card) return;
      const frame = card.querySelector(".client-media-frame");
      const cover = card.querySelector(".client-media-cover");
      const playBtn = card.querySelector('[data-action="play-inline"]');
      const fsBtn = card.querySelector('[data-action="open-fullscreen"]');

      if (!frame) return;

      if (sound) {
        sound.unlock();
        sound.playBtnClick();
      }

      pauseAllInlineExcept(clientId);

      let vid = inlineVideos.get(clientId);
      if (!vid) {
        vid = document.createElement("video");
        vid.className = "client-inline-video";
        vid.src = data.video;
        vid.poster = data.poster;
        vid.controls = true;
        vid.autoplay = true;
        vid.loop = true;
        vid.playsInline = true;
        vid.preload = "auto";
        vid.setAttribute("aria-label", `${data.title} walkthrough video`);

        if (cover) cover.hidden = true;
        frame.appendChild(vid);
        inlineVideos.set(clientId, vid);
      } else {
        if (cover) cover.hidden = true;
        vid.hidden = false;
      }

      card.classList.add("is-playing-inline");
      if (playBtn) playBtn.hidden = true;
      if (fsBtn) fsBtn.classList.add("client-btn--primary");

      const p = vid.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {});
      }
    }

    function openLightbox(clientId) {
      const data = CLIENTS[clientId];
      if (!data || !lightboxEl || !lightboxVideoEl) return;

      if (sound) {
        sound.unlock();
        sound.playBtnClick();
      }

      pauseAllInlineExcept(null);

      lightboxEl.dataset.format = data.format;
      lightboxVideoEl.src = data.video;
      lightboxVideoEl.poster = data.poster;
      if (lightboxTitleEl) lightboxTitleEl.textContent = data.title;
      if (lightboxMetaEl) lightboxMetaEl.textContent = data.urlLabel;

      lightboxEl.hidden = false;
      // Trigger smooth opacity/scale entrance on next frame
      requestAnimationFrame(() => {
        lightboxEl.classList.add("is-open");
      });
      document.body.style.overflow = "hidden";

      const p = lightboxVideoEl.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {});
      }

      if (lightboxCloseBtn) {
        window.setTimeout(() => lightboxCloseBtn.focus(), 60);
      }
    }

    function closeLightbox() {
      if (!lightboxEl || lightboxEl.hidden) return;
      if (sound) sound.playMenuClose();

      lightboxEl.classList.remove("is-open");
      document.body.style.overflow = "";

      if (lightboxVideoEl) {
        lightboxVideoEl.pause();
        lightboxVideoEl.removeAttribute("src");
        lightboxVideoEl.load();
      }

      window.setTimeout(() => {
        if (!lightboxEl.classList.contains("is-open")) {
          lightboxEl.hidden = true;
        }
      }, 200);
    }

    // Wire covers and action buttons across all client cards
    sectionEl.querySelectorAll("[data-client-id]").forEach((card) => {
      const clientId = card.getAttribute("data-client-id");
      const cover = card.querySelector(".client-media-cover");
      const playBtn = card.querySelector('[data-action="play-inline"]');
      const fsBtn = card.querySelector('[data-action="open-fullscreen"]');

      if (cover) {
        cover.addEventListener("click", () => playInline(clientId));
      }
      if (playBtn) {
        playBtn.addEventListener("click", () => playInline(clientId));
      }
      if (fsBtn) {
        fsBtn.addEventListener("click", () => openLightbox(clientId));
      }
    });

    if (lightboxCloseBtn) {
      lightboxCloseBtn.addEventListener("click", closeLightbox);
    }

    if (lightboxEl) {
      lightboxEl.addEventListener("click", (e) => {
        if (e.target === lightboxEl) closeLightbox();
      });
    }

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightboxEl && !lightboxEl.hidden) {
        closeLightbox();
      }
    });

    return {
      playInline,
      openLightbox,
      closeLightbox,
      pauseAll: () => pauseAllInlineExcept(null),
    };
  }

  KaiSite.initClientWebsites = initClientWebsites;
})(window);
