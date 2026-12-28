import { useEffect, useState } from 'react';

const DESKTOP_SITE = {
  id: 'ostc5',
  role: 'CLIENT WEBSITE · HOSPITALITY',
  badge: 'DESKTOP',
  urlLabel: 'ostc5.com · Desktop Walkthrough',
  title: 'OSTC5 — Hospitality Training & Consultancy',
  summary:
    'Business website built for hospitality consultant Senthil Ilangovan—highlighting 23 years of hotel, resort, and F&B training, partner trust logos, upcoming workshops, and direct WhatsApp enquiries.',
  video: '/assets/clients/ostc5.mp4',
  poster: '/assets/clients/ostc5-poster.jpg',
  tags: ['Web Design', 'Responsive', 'WhatsApp CTA', 'Client Build'],
};

const MOBILE_SITES = [
  {
    id: 'bilbo',
    role: 'CLIENT WEBSITE · TRAVEL & TOURS',
    badge: 'MOBILE',
    urlLabel: 'bilbotravel.com · Mobile Walkthrough',
    title: 'Bilbo — Travel & Tour Agency',
    summary:
      'Mobile-first travel website built for browsing inbound Malaysia trips and outbound international tour packages with destination cards and WhatsApp booking.',
    video: '/assets/clients/bilbo.mp4',
    poster: '/assets/clients/bilbo-poster.jpg',
    tags: ['Mobile-First', 'Travel Website', 'UI/UX', 'WhatsApp Booking'],
  },
  {
    id: 'raja-sehari',
    role: 'CLIENT WEBSITE · DIGITAL INVITATIONS',
    badge: 'MOBILE',
    urlLabel: 'Raja Sehari · Mobile Walkthrough',
    title: 'Raja Sehari — Digital Wedding Invitations',
    summary:
      'Mobile-first digital wedding invitation platform featuring exclusive floral theme collections, live animated demos, Arabic prayer scripts, and RSVP forms.',
    video: '/assets/clients/raja.mp4',
    poster: '/assets/clients/raja-poster.jpg',
    tags: ['Mobile-First', 'Motion UI', 'Live Demo', 'RSVP System'],
  },
];

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="client-btn-play-icon" aria-hidden="true">
      <path fill="currentColor" d="M8 5v14l11-7z" />
    </svg>
  );
}

function ArrowUpRight() {
  return (
    <svg viewBox="0 0 24 24" className="arrow-icon" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 17L17 7M9 7h8v8"
      />
    </svg>
  );
}

/**
 * Client Websites showcase matching the reference layout:
 * featured 16:9 desktop walkthrough on top, 2-column 9:16 mobile demos below.
 */
export function ClientWebsitesSection({ sectionRef }) {
  const [playing, setPlaying] = useState({});
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event) => {
      if (event.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const startPlaying = (id) => {
    setPlaying((prev) => ({ ...prev, [id]: true }));
  };

  const openFullscreen = (site) => {
    setLightbox({
      src: site.video,
      poster: site.poster,
      title: site.title,
      meta: site.urlLabel,
    });
  };

  const desktopPlaying = Boolean(playing[DESKTOP_SITE.id]);

  return (
    <section
      ref={sectionRef}
      className="clients-section"
      id="clients"
      aria-labelledby="clients-heading"
    >
      <div className="clients-container">
        <div className="clients-header">
          <div>
            <span className="clients-pill">CLIENT WEBSITES · REAL-WORLD BUILDS</span>
            <h2 id="clients-heading">
              Client <span className="clients-accent">Websites</span>
            </h2>
          </div>
          <p className="clients-sub">
            Custom websites built for real businesses—click any preview to play
            the full desktop or mobile walkthrough.
          </p>
        </div>

        {/* Featured Desktop Showcase (OSTC5) */}
        <article className="client-featured-row">
          <div className="client-desktop-frame">
            {desktopPlaying ? (
              <video
                src={DESKTOP_SITE.video}
                poster={DESKTOP_SITE.poster}
                controls
                autoPlay
                loop
                playsInline
              />
            ) : (
              <button
                type="button"
                className="client-media-cover"
                onClick={() => startPlaying(DESKTOP_SITE.id)}
                aria-label={`Play ${DESKTOP_SITE.title} walkthrough`}
              >
                <img
                  src={DESKTOP_SITE.poster}
                  alt={`${DESKTOP_SITE.title} desktop preview`}
                  loading="lazy"
                  decoding="async"
                />
                <span className="client-play-overlay">
                  <span className="client-play-circle is-yellow" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path fill="currentColor" d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                  <span className="client-play-label">CLICK TO PLAY WALKTHROUGH</span>
                </span>
              </button>
            )}
          </div>

          <div className="client-details">
            <div className="client-meta-row">
              <span className="client-role-tag">{DESKTOP_SITE.role}</span>
              <span className="client-type-pill">{DESKTOP_SITE.badge}</span>
            </div>
            <h3>{DESKTOP_SITE.title}</h3>
            <p>{DESKTOP_SITE.summary}</p>
            <div className="client-chip-row">
              {DESKTOP_SITE.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </div>
            <div className="client-actions">
              {!desktopPlaying && (
                <button
                  type="button"
                  className="client-btn client-btn-blue"
                  onClick={() => startPlaying(DESKTOP_SITE.id)}
                >
                  <PlayIcon />
                  Play Walkthrough
                </button>
              )}
              <button
                type="button"
                className={
                  desktopPlaying ? 'client-btn client-btn-blue' : 'client-btn'
                }
                onClick={() => openFullscreen(DESKTOP_SITE)}
              >
                Open Fullscreen
                <ArrowUpRight />
              </button>
            </div>
          </div>
        </article>

        {/* Two-Column Mobile Showcase (Bilbo + Raja Sehari) */}
        <div className="client-mobile-grid">
          {MOBILE_SITES.map((site) => {
            const isPlaying = Boolean(playing[site.id]);
            return (
              <article key={site.id} className="client-mobile-card">
                <div className="client-mobile-media">
                  {isPlaying ? (
                    <video
                      src={site.video}
                      poster={site.poster}
                      controls
                      autoPlay
                      loop
                      playsInline
                    />
                  ) : (
                    <button
                      type="button"
                      className="client-media-cover"
                      onClick={() => startPlaying(site.id)}
                      aria-label={`Play ${site.title} demo`}
                    >
                      <img
                        src={site.poster}
                        alt={`${site.title} mobile preview`}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="client-play-overlay">
                        <span className="client-play-circle is-blue" aria-hidden="true">
                          <svg viewBox="0 0 24 24">
                            <path fill="currentColor" d="M8 5v14l11-7z" />
                          </svg>
                        </span>
                        <span className="client-play-label is-dark">PLAY DEMO</span>
                      </span>
                    </button>
                  )}
                </div>

                <div className="client-details">
                  <div className="client-meta-row">
                    <span className="client-role-tag">{site.role}</span>
                    <span className="client-type-pill">{site.badge}</span>
                  </div>
                  <h3>{site.title}</h3>
                  <p>{site.summary}</p>
                  <div className="client-chip-row">
                    {site.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                  <div className="client-actions">
                    {!isPlaying && (
                      <button
                        type="button"
                        className="client-btn client-btn-blue"
                        onClick={() => startPlaying(site.id)}
                      >
                        <PlayIcon />
                        Play Walkthrough
                      </button>
                    )}
                    <button
                      type="button"
                      className={
                        isPlaying ? 'client-btn client-btn-blue' : 'client-btn'
                      }
                      onClick={() => openFullscreen(site)}
                    >
                      Open Fullscreen
                      <ArrowUpRight />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {lightbox && (
        <div
          className="drift-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
        >
          <div
            className="drift-lightbox-inner"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="drift-lightbox-close"
              onClick={() => setLightbox(null)}
              aria-label="Close preview"
            >
              ×
            </button>
            <video
              src={lightbox.src}
              poster={lightbox.poster}
              controls
              autoPlay
              loop
              playsInline
            />
            <div className="drift-lightbox-meta">
              <span>{lightbox.title}</span>
              <small>{lightbox.meta}</small>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
