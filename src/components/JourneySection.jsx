import { useEffect, useRef, useState } from 'react';

const S_PATH =
  'M 105 115 L 490 115 L 490 230 L 110 230 L 110 355 L 495 355';

const CHECKPOINTS = [
  {
    year: '2002',
    place: 'Lahad Datu, Sabah',
    title: 'Where It Started',
    story:
      'Born in Lahad Datu—where I first fell in love with drawing cartoons and filling every sketchbook I could find.',
    building: '/assets/buildings/building-1.webp',
    pose: '/assets/poses/pose-3.webp',
    alt: 'Lahad Datu shophouse sketch',
    xPct: 105 / 600,
    yPct: 115 / 420,
    t: 0,
  },
  {
    year: '2018',
    place: 'High School · SPM',
    title: 'Science Stream',
    story:
      'Focused on the Science stream for SPM, building my analytical foundation while keeping my creative side active.',
    building: '/assets/buildings/building-2.webp',
    pose: '/assets/poses/pose-2.webp',
    alt: 'High school building sketch',
    xPct: 490 / 600,
    yPct: 175 / 420,
    t: 0.34,
  },
  {
    year: '2019',
    place: 'Asasi UMS',
    title: 'Foundation in Science',
    story:
      'Started my Foundation in Science at UMS—focusing on mathematics and sharpening my critical problem-solving skills.',
    building: '/assets/buildings/building-3.webp',
    pose: '/assets/poses/pose-5.webp',
    alt: 'Asasi UMS foundation building sketch',
    xPct: 110 / 600,
    yPct: 285 / 420,
    t: 0.68,
  },
  {
    year: '2025',
    place: 'UMS → Software Dev',
    title: 'Degree & Career',
    story:
      'Graduated with Honours in Mathematics Computer Graphics, funded my studies with part-time design work, and now work full-time as a Software Developer.',
    building: '/assets/buildings/building-4.webp',
    pose: '/assets/poses/pose-1.webp',
    alt: 'UMS university hall sketch',
    xPct: 495 / 600,
    yPct: 355 / 420,
    t: 1,
  },
];

/**
 * Maps linear scroll progress (0..1) into a stepped detent curve so the avatar
 * "clicks" and stays locked on each checkpoint before releasing on further scroll.
 */
function applyCheckpointDetents(p) {
  if (p <= 0.08) return 0;
  if (p <= 0.26) return ((p - 0.08) / 0.18) * 0.34;
  if (p <= 0.43) return 0.34;
  if (p <= 0.61) return 0.34 + ((p - 0.43) / 0.18) * 0.34;
  if (p <= 0.78) return 0.68;
  if (p <= 0.92) return 0.68 + ((p - 0.78) / 0.14) * 0.32;
  return 1;
}

/**
 * Sticky S-curve story timeline: Kai's face follows the S-path on scroll
 * with magnetic checkpoint detents, highlighting each building & story on the side.
 */
export function JourneySection({ sectionRef }) {
  const pinRef = useRef(null);
  const pathRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [pathLen, setPathLen] = useState(1200);
  const [avatarPos, setAvatarPos] = useState({ x: 105 / 600, y: 115 / 420 });

  useEffect(() => {
    const path = pathRef.current;
    if (path) setPathLen(path.getTotalLength());
  }, []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const pin = pinRef.current;
      if (!pin) return;
      const rect = pin.getBoundingClientRect();
      const total = Math.max(1, pin.offsetHeight - window.innerHeight);
      const scrolled = Math.max(0, Math.min(total, -rect.top));
      const p = applyCheckpointDetents(scrolled / total);
      setProgress(p);

      const path = pathRef.current;
      if (path) {
        const len = path.getTotalLength();
        const pt = path.getPointAtLength(p * len);
        setAvatarPos({ x: pt.x / 600, y: pt.y / 420 });
      }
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

  const activeIndex = CHECKPOINTS.reduce((best, cp, idx) => {
    return progress >= cp.t - 0.14 ? idx : best;
  }, 0);
  const active = CHECKPOINTS[activeIndex];

  const jumpToCheckpoint = (t) => {
    const pin = pinRef.current;
    if (!pin) return;
    const top = pin.getBoundingClientRect().top + window.scrollY;
    const total = Math.max(1, pin.offsetHeight - window.innerHeight);
    const scrollTarget = t === 0 ? 0.02 : t <= 0.35 ? 0.35 : t <= 0.7 ? 0.7 : 0.96;
    window.scrollTo({ top: top + total * scrollTarget, behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      className="journey-section"
      id="story"
      aria-labelledby="journey-heading"
    >
      <div ref={pinRef} className="journey-pin-outer">
        <div className="journey-pin-inner">
          <div className="journey-sprites" aria-hidden="true">
            <span className="sprite sprite-star" />
            <span className="sprite sprite-cursor" />
            <span className="sprite sprite-bubble" />
          </div>

          <div className="journey-container">
            <div className="journey-header">
              <div>
                <span className="journey-pill">MY STORY · 2002 → NOW</span>
                <h2 id="journey-heading">
                  The <span className="journey-accent">Journey</span>
                </h2>
              </div>
              <p className="journey-sub">
                Scroll—or click any checkpoint—to follow the path from Lahad
                Datu to software engineering.
              </p>
            </div>

            <div className="journey-split">
              <div className="journey-map">
                <svg
                  viewBox="0 0 600 420"
                  className="journey-svg"
                  aria-hidden="true"
                >
                  <path
                    d={S_PATH}
                    fill="none"
                    stroke="rgba(31,30,26,0.18)"
                    strokeWidth="6"
                    strokeDasharray="10 10"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                  />
                  <path
                    ref={pathRef}
                    d={S_PATH}
                    fill="none"
                    stroke="#2454F4"
                    strokeWidth="6"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                    strokeDasharray={pathLen}
                    strokeDashoffset={pathLen * (1 - progress)}
                  />
                </svg>

                {CHECKPOINTS.map((cp, idx) => {
                  const isActive = idx === activeIndex;
                  const isPassed = idx < activeIndex;
                  return (
                    <button
                      key={cp.year}
                      type="button"
                      className={`journey-node${isActive ? ' is-active' : ''}${
                        isPassed ? ' is-passed' : ''
                      }`}
                      style={{
                        left: `${(cp.xPct * 100).toFixed(2)}%`,
                        top: `${(cp.yPct * 100).toFixed(2)}%`,
                      }}
                      onClick={() => jumpToCheckpoint(cp.t)}
                      aria-label={`Jump to ${cp.year}: ${cp.title}`}
                    >
                      <span className="journey-node-ring" />
                      <img
                        src={cp.building}
                        alt={cp.alt}
                        className="journey-node-building"
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="journey-year">{cp.year}</span>
                    </button>
                  );
                })}

                <div
                  className="journey-avatar"
                  aria-hidden="true"
                  style={{
                    left: `${(avatarPos.x * 100).toFixed(2)}%`,
                    top: `${(avatarPos.y * 100).toFixed(2)}%`,
                  }}
                >
                  <img src={active.pose} alt="" decoding="async" />
                </div>
              </div>

              <aside className="journey-side" aria-live="polite">
                <div className="journey-story-card">
                  <div className="journey-story-meta">
                    <span className="journey-story-year">{active.year}</span>
                    <span className="journey-story-place">{active.place}</span>
                  </div>
                  <h3>{active.title}</h3>
                  <p>{active.story}</p>
                  <div className="journey-step-dots">
                    {CHECKPOINTS.map((cp, idx) => (
                      <button
                        key={cp.year}
                        type="button"
                        className={idx === activeIndex ? 'is-active' : ''}
                        onClick={() => jumpToCheckpoint(cp.t)}
                        aria-label={`Checkpoint ${cp.year}`}
                      >
                        {cp.year}
                      </button>
                    ))}
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </div>

      <div className="journey-finale">
        <div className="journey-finale-card">
          <div className="journey-finale-copy">
            <span className="journey-pill">READY TO COLLABORATE?</span>
            <h3>Let’s build something together.</h3>
            <p>
              Available for freelance website builds, mobile &amp; web apps, AI
              automation, and full-time software engineering across Kota
              Kinabalu (KK), Sandakan, and Sabah.
            </p>
          </div>
          <div className="journey-finale-actions">
            <a
              className="contact-button"
              href="https://wa.me/601160812294?text=Hi%20Kai%2C%20I%20saw%20your%20portfolio%20and%20would%20like%20to%20work%20with%20you!"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp Me{' '}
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
            <a
              className="finale-linkedin-btn"
              href="https://www.linkedin.com/in/mohdkahirul"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn{' '}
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
              className="scroll-top-btn"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Scroll back to top"
              title="Back to top"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 19V5m-6 6l6-6 6 6"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
