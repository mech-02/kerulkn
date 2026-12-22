import { useEffect, useRef, useState } from 'react';
import { PhysicsDropBox } from './PhysicsDropBox';

const TERMINAL_URL = 'https://mech-02.github.io/terminal/';

const TERMINAL_SHOTS = [
  {
    src: '/assets/projects/terminal-2.webp',
    label: 'Command Prompt',
    alt: 'Midnight Terminal interactive CRT command prompt screen',
  },
  {
    src: '/assets/projects/terminal-3.webp',
    label: 'Put The Disk In',
    alt: 'Midnight Terminal CRT warning message with blue storm glow outside',
  },
  {
    src: '/assets/projects/terminal-1.webp',
    label: 'Modem Signal',
    alt: 'Midnight Terminal CRT screen with modem signal and subtitle',
  },
];

const PROJECTS = [
  {
    num: '01',
    title: 'Logistics & Transport App',
    role: 'UI/UX & Mobile Development',
    summary:
      'Cross-platform Flutter workflows covering delivery receipts, billing, and transport operations—digitising paper & spreadsheet processes.',
    tags: ['Flutter', 'Dart', 'UI/UX', 'REST API'],
  },
  {
    num: '02',
    title: 'AI-Powered Campaign Platform',
    role: 'Full-Stack & AI Automation',
    summary:
      'End-to-end contest submission platform with AI receipt verification. Processed 4,000+ submissions from 2,000 participants, automating 81% of approvals.',
    tags: ['Laravel', 'Python', 'AI Automation', 'MySQL'],
  },
  {
    num: '03',
    title: 'Attendance + WhatsApp System',
    role: 'Full-Stack & Messaging Integration',
    summary:
      'Automated attendance tracking integrated with WhatsApp notifications and real-time status updates across web and mobile.',
    tags: ['Laravel', 'Flutter', 'React', 'Twilio'],
  },
  {
    num: '04',
    title: 'Palm Oil Mill Management System',
    role: 'Full-Stack Web System',
    summary:
      'Centralised workforce management system for attendance, task assignments, work progress, payslips, and commission tracking.',
    tags: ['Laravel', 'PHP', 'MySQL', 'Web App'],
  },
  {
    num: '05',
    title: 'Photoshop-Style CV Prototype',
    role: 'Computer Vision · Python',
    summary:
      'Desktop image-editing prototype built with PyQt6 and computer vision pipelines for interactive filters, masking, and pixel processing.',
    tags: ['Python', 'PyQt6', 'Computer Vision'],
  },
  {
    num: '06',
    title: 'AI Data Analysis & Modelling',
    role: 'Data Science · RStudio',
    summary:
      'Exploratory data analysis, statistical modelling, and visualisation workflows built in RStudio for artificial intelligence coursework.',
    tags: ['RStudio', 'R', 'Data Analysis', 'AI'],
  },
  {
    num: '07',
    title: 'FPS Monster Shooter Game',
    role: 'Browser Game Development',
    summary:
      'First-person monster shooter built from scratch in the browser with custom enemy waves, hit detection, and HUD mechanics.',
    tags: ['HTML', 'CSS', 'JavaScript', 'Game Dev'],
  },
  {
    num: '08',
    title: 'STEM Virtual Lab Application',
    role: 'Mobile App · University Project',
    summary:
      'Interactive Flutter app with virtual science laboratory simulations so students can explore experiments without physical lab equipment.',
    tags: ['Flutter', 'Dart', 'Simulation', 'HCI'],
  },
  {
    num: '09',
    title: 'Custom WordPress Websites',
    role: 'Web Design & Deployment',
    summary:
      'Delivered multiple responsive business and portfolio websites—handling custom layouts, plugins, cPanel hosting, and maintenance.',
    tags: ['WordPress', 'Elementor', 'PHP', 'cPanel'],
  },
];

/**
 * Sticky horizontal-scroll engineering showcase: pins the viewport while
 * vertical scroll glides horizontally through all 4 projects, followed by
 * the interactive 2D gravity PhysicsDropBox.
 */
export function ExperienceSection({ sectionRef }) {
  const pinRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const [translateX, setTranslateX] = useState(0);
  const [progress, setProgress] = useState(0);
  const [terminalFrame, setTerminalFrame] = useState(0);
  const [blenderPlaying, setBlenderPlaying] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (event) => {
      if (event.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const pin = pinRef.current;
      const viewport = viewportRef.current;
      const track = trackRef.current;
      if (!pin || !viewport || !track) return;

      const rect = pin.getBoundingClientRect();
      const totalScroll = Math.max(1, pin.offsetHeight - window.innerHeight);
      const scrolled = Math.max(0, Math.min(totalScroll, -rect.top));
      const p = scrolled / totalScroll;
      const maxShift = Math.max(0, track.scrollWidth - viewport.clientWidth);

      setProgress(p);
      setTranslateX(-p * maxShift);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="exp-section"
      id="work"
      aria-labelledby="exp-heading"
    >
      <div ref={pinRef} className="exp-pin-outer">
        <div className="exp-pin-inner">
          <div
            className="exp-watermark"
            aria-hidden="true"
            style={{
              transform: `translate3d(${(-progress * 18).toFixed(2)}%, -50%, 0)`,
            }}
          >
            SYSTEMS // APPS // AI
          </div>
          <img
            src="/assets/pixels/star.svg"
            alt=""
            aria-hidden="true"
            className="exp-bg-sprite is-star"
            style={{
              transform: `translate3d(${(progress * 42).toFixed(1)}px, ${(progress * -18).toFixed(1)}px, 0) rotate(${(progress * 18).toFixed(1)}deg)`,
            }}
          />
          <img
            src="/assets/pixels/chat.svg"
            alt=""
            aria-hidden="true"
            className="exp-bg-sprite is-chat"
            style={{
              transform: `translate3d(${(-progress * 36).toFixed(1)}px, ${(progress * 20).toFixed(1)}px, 0) rotate(${(-progress * 12).toFixed(1)}deg)`,
            }}
          />
          <img
            src="/assets/pixels/heart.svg"
            alt=""
            aria-hidden="true"
            className="exp-bg-sprite is-heart"
            style={{
              transform: `translate3d(${(progress * 28).toFixed(1)}px, ${(progress * 22).toFixed(1)}px, 0)`,
            }}
          />
          <div className="exp-container">
            <div className="exp-header">
              <div>
                <span className="exp-pill">SOFTWARE ENGINEERING · WHAT I BUILD</span>
                <h2 id="exp-heading">
                  Systems &amp; <span className="exp-accent">Experience</span>
                </h2>
              </div>
              <div className="exp-header-right">
                <p className="exp-sub">
                  Scroll to glide horizontally through shipped web platforms,
                  Flutter apps, and AI-powered automation.
                </p>
                <div className="exp-progress-bar" aria-hidden="true">
                  <span style={{ transform: `scaleX(${progress})` }} />
                  <img
                    src="/assets/pixels/cursor.svg"
                    alt=""
                    className="exp-progress-cursor"
                    style={{ left: `${(progress * 100).toFixed(2)}%` }}
                  />
                </div>
              </div>
            </div>

            <div ref={viewportRef} className="exp-scroll-viewport">
              <div
                ref={trackRef}
                className="exp-scroll-track"
                style={{ transform: `translate3d(${translateX.toFixed(1)}px, 0, 0)` }}
              >
                {PROJECTS.map((proj) => (
                  <article key={proj.title} className="exp-card">
                    <div className="exp-card-top">
                      <span className="exp-role">{proj.role}</span>
                      <span className="exp-num">{proj.num}</span>
                    </div>
                    <h3>{proj.title}</h3>
                    <p>{proj.summary}</p>
                    <div className="exp-tags">
                      {proj.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="exp-container exp-featured-container">
        <div className="exp-featured-header">
          <div>
            <span className="exp-pill">PERSONAL LAB · INTERACTIVE &amp; AI BUILDS</span>
            <h3 className="exp-featured-heading">
              Personal <span className="exp-accent">Projects</span>
            </h3>
          </div>
          <p className="exp-sub">
            Solo engineering experiments—from browser-based interactive
            terminals to AI-driven headless 3D pipelines.
          </p>
        </div>

        {/* Project 1: Midnight Terminal (Steam-style gallery + right details panel) */}
        <article className="exp-showcase-block exp-steam-block">
          <div className="exp-steam-gallery">
            <div className="exp-steam-main">
              <img
                src={TERMINAL_SHOTS[terminalFrame].src}
                alt={TERMINAL_SHOTS[terminalFrame].alt}
                loading="lazy"
                decoding="async"
                onClick={() =>
                  setLightbox({
                    type: 'image',
                    src: TERMINAL_SHOTS[terminalFrame].src,
                    title: 'Midnight Terminal · Larkspur Hollow',
                    meta: TERMINAL_SHOTS[terminalFrame].label,
                  })
                }
              />
              <button
                type="button"
                className="exp-steam-arrow is-prev"
                aria-label="Previous screenshot"
                onClick={() =>
                  setTerminalFrame(
                    (i) => (i - 1 + TERMINAL_SHOTS.length) % TERMINAL_SHOTS.length
                  )
                }
              >
                ‹
              </button>
              <button
                type="button"
                className="exp-steam-arrow is-next"
                aria-label="Next screenshot"
                onClick={() =>
                  setTerminalFrame((i) => (i + 1) % TERMINAL_SHOTS.length)
                }
              >
                ›
              </button>
              <span className="exp-steam-caption">
                {terminalFrame + 1} / {TERMINAL_SHOTS.length} ·{' '}
                {TERMINAL_SHOTS[terminalFrame].label}
              </span>
            </div>

            <div
              className="exp-steam-thumbs"
              role="tablist"
              aria-label="Midnight Terminal screenshots"
            >
              {TERMINAL_SHOTS.map((shot, idx) => (
                <button
                  key={shot.label}
                  type="button"
                  role="tab"
                  aria-selected={terminalFrame === idx}
                  className={`exp-steam-thumb${
                    terminalFrame === idx ? ' is-active' : ''
                  }`}
                  onClick={() => setTerminalFrame(idx)}
                >
                  <img
                    src={shot.src}
                    alt={shot.alt}
                    loading="lazy"
                    decoding="async"
                  />
                  <span>{shot.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="exp-steam-info">
            <div className="exp-card-top">
              <span className="exp-role">INTERACTIVE WEB · PERSONAL WEBSITE</span>
              <span className="exp-badge">LIVE</span>
            </div>
            <h3>Midnight Terminal · Larkspur Hollow</h3>
            <p>
              An atmospheric retro CRT terminal mystery made by me—inspired by{' '}
              <em>Gravity Falls</em>’{' '}
              <a
                href="https://thisisnotawebsitedotcom.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="exp-inline-link"
              >
                thisisnotawebsitedotcom.com
              </a>
              . Step into Eli’s bedroom at midnight, interact with props on the
              desk, and uncover the story through a working command-line display.
            </p>
            <p className="exp-detail-note">
              <strong>How I built it:</strong> Modeled and lit the 3D room
              scene in Blender, then brought it into the browser with HTML, CSS,
              JavaScript, WebGL effects, and custom sound assets for ambient
              audio and modem cues.
            </p>
            <div className="exp-tags">
              <span>Blender</span>
              <span>HTML</span>
              <span>CSS</span>
              <span>JavaScript</span>
              <span>WebGL</span>
              <span>Sound Assets</span>
            </div>
            <div className="exp-featured-actions">
              <a
                className="exp-btn exp-btn-primary"
                href={TERMINAL_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Live Site
                <svg className="arrow-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7 17L17 7M9 7h8v8"
                  />
                </svg>
              </a>
              <button
                type="button"
                className="exp-btn"
                onClick={() =>
                  setLightbox({
                    type: 'image',
                    src: TERMINAL_SHOTS[terminalFrame].src,
                    title: 'Midnight Terminal · Larkspur Hollow',
                    meta: TERMINAL_SHOTS[terminalFrame].label,
                  })
                }
              >
                Inspect Screen
              </button>
            </div>
          </div>
        </article>

        {/* Project 2: Standalone Full-Width Blender 3D Video Showcase */}
        <article className="exp-showcase-block exp-video-block">
          <div className="exp-video-stage">
            {blenderPlaying ? (
              <video
                src="/assets/projects/blender-3d-recreation.mp4"
                poster="/assets/projects/blender-3d-poster.webp"
                controls
                autoPlay
                loop
                playsInline
              />
            ) : (
              <button
                type="button"
                className="exp-video-cover"
                onClick={() => setBlenderPlaying(true)}
                aria-label="Play Headless Blender 3D animation"
              >
                <img
                  src="/assets/projects/blender-3d-poster.webp"
                  alt="3D Blender recreation of Kerul's isometric building artwork"
                  loading="lazy"
                  decoding="async"
                />
                <span className="exp-play-overlay">
                  <span className="exp-play-circle" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path fill="currentColor" d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                  <span className="exp-play-label">CLICK TO PLAY 3D ANIMATION</span>
                </span>
              </button>
            )}
          </div>

          <div className="exp-video-body">
            <div className="exp-video-copy">
              <div className="exp-card-top">
                <span className="exp-role">HEADLESS BLENDER · AI CODEX</span>
                <span className="exp-badge">3D ANIMATION</span>
              </div>
              <h3>2D Artwork → 3D Animation</h3>
              <p>
                A 3D animated recreation of my own isometric 2D building
                illustration—built by connecting AI Codex directly to Blender in
                headless mode. Instead of modeling manually in the GUI, the
                architecture, green roof tiles, glowing lanterns, falling
                petals, lighting, and camera motion were generated and rendered
                through Python scripts.
              </p>
              <div className="exp-tags">
                <span>Blender Headless</span>
                <span>AI Codex</span>
                <span>Python</span>
                <span>3D Animation</span>
              </div>
              <div className="exp-featured-actions">
                {!blenderPlaying && (
                  <button
                    type="button"
                    className="exp-btn exp-btn-primary"
                    onClick={() => setBlenderPlaying(true)}
                  >
                    Play Video
                  </button>
                )}
                <button
                  type="button"
                  className={blenderPlaying ? 'exp-btn exp-btn-primary' : 'exp-btn'}
                  onClick={() =>
                    setLightbox({
                      type: 'video',
                      src: '/assets/projects/blender-3d-recreation.mp4',
                      poster: '/assets/projects/blender-3d-poster.webp',
                      title: 'Headless Blender × AI Codex 3D Recreation',
                      meta: '720p Compressed · Automated via Headless Blender + AI Codex',
                    })
                  }
                >
                  Open Fullscreen
                </button>
              </div>
            </div>

            <button
              type="button"
              className="exp-ref-card"
              onClick={() =>
                setLightbox({
                  type: 'image',
                  src: '/assets/projects/blender-2d-reference.webp',
                  title: 'Original 2D Artwork Reference',
                  meta: 'Source Illustration by Kerul · Recreated in 3D via Headless Blender',
                })
              }
              aria-label="Inspect original 2D reference artwork"
            >
              <img
                src="/assets/projects/blender-2d-reference.webp"
                alt="Original 2D isometric building artwork by Kerul"
                loading="lazy"
                decoding="async"
              />
              <span className="exp-ref-caption">
                <strong>Original 2D Artwork</strong>
                <small>Click to inspect reference</small>
              </span>
            </button>
          </div>
        </article>
      </div>

      <div className="exp-container exp-physics-container">
        <PhysicsDropBox />
      </div>

      {lightbox && (
        <div
          className="drift-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
        >
          <div className="drift-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="drift-lightbox-close"
              onClick={() => setLightbox(null)}
              aria-label="Close preview"
            >
              ×
            </button>
            {lightbox.type === 'video' ? (
              <video
                src={lightbox.src}
                poster={lightbox.poster}
                controls
                autoPlay
                loop
                playsInline
              />
            ) : (
              <img src={lightbox.src} alt={lightbox.title} draggable={false} />
            )}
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
