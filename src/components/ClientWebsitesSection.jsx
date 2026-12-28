import { useEffect, useState } from 'react';

const CLIENT_SITES = [
  {
    id: 'ostc5',
    type: 'desktop',
    role: 'CLIENT WEBSITE · HOSPITALITY',
    badge: 'DESKTOP',
    urlLabel: 'ostc5.com · Desktop Walkthrough',
    title: 'OSTC5 — Hospitality Training & Consultancy',
    summary:
      'Business website built for hospitality consultant Senthil Ilangovan—highlighting 23 years of hotel, resort, and F&B training, partner trust logos, upcoming workshops, and direct WhatsApp enquiries.',
    video: '/assets/clients/ostc5.mp4',
    poster: '/assets/clients/ostc5-poster.webp',
    tags: ['Web Design', 'Responsive', 'WhatsApp CTA', 'Client Build'],
  },
  {
    id: 'bilbo',
    type: 'mobile',
    role: 'CLIENT WEBSITE · TRAVEL & TOURS',
    badge: 'MOBILE',
    urlLabel: 'Mobile Experience · 9:19.5',
    title: 'Bilbo — Travel & Tour Agency',
    summary:
      'Mobile-first travel website built for browsing inbound Malaysia trips and outbound international tour packages—designed with clean destination cards, smooth scrolling, and one-tap WhatsApp enquiries.',
    video: '/assets/clients/bilbo20.mp4',
    poster: '/assets/clients/bilbo20-poster.webp',
    tags: ['Mobile-First', 'Travel Website', 'UI/UX', 'WhatsApp Booking'],
  },
  {
    id: 'raja-sehari',
    type: 'desktop',
    role: 'CLIENT WEBSITE · DIGITAL INVITATIONS',
    badge: 'DESKTOP',
    urlLabel: 'Raja Sehari · Jemputan Digital',
    title: 'Raja Sehari — Digital Wedding Invitations',
    summary:
      'Interactive digital wedding invitation platform featuring exclusive floral theme collections, live screen demos with opening motion animations, Arabic prayer scripts, package selection, and RSVP forms.',
    video: '/assets/clients/raja-motion.mp4',
    poster: '/assets/clients/raja-motion-poster.webp',
    tags: ['Web Platform', 'Motion UI', 'Live Demo', 'RSVP System'],
  },
];

/**
 * Client Websites showcase displaying real-world desktop and mobile client
 * website walkthrough videos with click-to-play and fullscreen lightbox.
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

        <div className="clients-list">
          {CLIENT_SITES.map((site) => {
            const isPlaying = Boolean(playing[site.id]);
            const isMobile = site.type === 'mobile';

            return (
              <article
                key={site.id}
                className={`client-card${isMobile ? ' is-mobile-showcase' : ''}`}
              >
                <div
                  className={`client-media-pane${
                    isMobile ? ' is-mobile-pane' : ''
                  }`}
                >
                  {isMobile ? (
                    <div className="client-phone-shell">
                      <div className="client-phone-screen">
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
                            className="exp-video-cover"
                            onClick={() => startPlaying(site.id)}
                            aria-label={`Play ${site.title} walkthrough`}
                          >
                            <img
                              src={site.poster}
                              alt={`${site.title} mobile website preview`}
                              loading="lazy"
                              decoding="async"
                            />
                            <span className="exp-play-overlay">
                              <span className="exp-play-circle" aria-hidden="true">
                                <svg viewBox="0 0 24 24">
                                  <path fill="currentColor" d="M8 5v14l11-7z" />
                                </svg>
                              </span>
                              <span className="exp-play-label">PLAY DEMO</span>
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="client-browser-shell">
                      <div className="client-browser-bar" aria-hidden="true">
                        <span className="client-dots">
                          <i />
                          <i />
                          <i />
                        </span>
                        <span className="client-url">{site.urlLabel}</span>
                      </div>
                      <div className="client-browser-screen">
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
                            className="exp-video-cover"
                            onClick={() => startPlaying(site.id)}
                            aria-label={`Play ${site.title} walkthrough`}
                          >
                            <img
                              src={site.poster}
                              alt={`${site.title} desktop website preview`}
                              loading="lazy"
                              decoding="async"
                            />
                            <span className="exp-play-overlay">
                              <span className="exp-play-circle" aria-hidden="true">
                                <svg viewBox="0 0 24 24">
                                  <path fill="currentColor" d="M8 5v14l11-7z" />
                                </svg>
                              </span>
                              <span className="exp-play-label">
                                CLICK TO PLAY WALKTHROUGH
                              </span>
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="client-info">
                  <div className="exp-card-top">
                    <span className="exp-role">{site.role}</span>
                    <span className="exp-badge">{site.badge}</span>
                  </div>
                  <h3>{site.title}</h3>
                  <p>{site.summary}</p>
                  <div className="exp-tags">
                    {site.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                  <div className="exp-featured-actions">
                    {!isPlaying && (
                      <button
                        type="button"
                        className="exp-btn exp-btn-primary"
                        onClick={() => startPlaying(site.id)}
                      >
                        Play Walkthrough
                      </button>
                    )}
                    <button
                      type="button"
                      className={
                        isPlaying ? 'exp-btn exp-btn-primary' : 'exp-btn'
                      }
                      onClick={() =>
                        setLightbox({
                          src: site.video,
                          poster: site.poster,
                          title: site.title,
                          meta: site.urlLabel,
                        })
                      }
                    >
                      Open Fullscreen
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
