import { useEffect, useState } from 'react';

const SCREENS = [
  { id: 'onb', src: '/assets/uiux/ONB-01.webp', title: 'Onboarding', tag: 'ONB-01' },
  { id: 'auth', src: '/assets/uiux/AUTH-01.webp', title: 'Auth & Sign In', tag: 'AUTH-01' },
  { id: 'home', src: '/assets/uiux/HOME-01.webp', title: 'Home Dashboard', tag: 'HOME-01' },
  { id: 'track', src: '/assets/uiux/TRACK-08.webp', title: 'Live Tracking', tag: 'TRACK-08' },
  { id: 'menu', src: '/assets/uiux/DARK-MENU-01.webp', title: 'Dark Menu', tag: 'DARK-MENU-01' },
  { id: 'profile', src: '/assets/uiux/PROFILE-01.webp', title: 'User Profile', tag: 'PROFILE-01' },
];

/**
 * Mobile Apps & UI/UX showcase displaying phone screens with interactive
 * focus/lightbox inspection.
 */
export function MobileAppsSection({ sectionRef }) {
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (event) => {
      if (event.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  return (
    <section
      ref={sectionRef}
      className="apps-section"
      id="apps"
      aria-labelledby="apps-heading"
    >
      <div className="apps-container">
        <div className="apps-header">
          <div>
            <span className="apps-pill">MOBILE APPS · UI / UX CONCEPT</span>
            <h2 id="apps-heading">
              Mobile <span className="apps-accent">Apps</span>
            </h2>
            <span className="apps-disclaimer">
              Unofficial · Portfolio Purpose Only
            </span>
          </div>
          <p className="apps-sub">
            Unofficial KFC mobile app UI/UX concept—onboarding, authentication,
            home dashboard, live tracking, and dark mode. Click any screen to
            inspect.
          </p>
        </div>

        <div className="apps-grid">
          {SCREENS.map((screen) => (
            <button
              key={screen.id}
              type="button"
              className="app-screen-card"
              onClick={() => setSelected(screen)}
              aria-label={`Inspect ${screen.title} screen`}
            >
              <div className="app-phone-frame">
                <img
                  src={screen.src}
                  alt={`${screen.title} mobile UI screen`}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="app-screen-meta">
                <strong>{screen.title}</strong>
                <small>{screen.tag}</small>
              </div>
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <div
          className="drift-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onClick={() => setSelected(null)}
        >
          <div className="drift-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="drift-lightbox-close"
              onClick={() => setSelected(null)}
              aria-label="Close preview"
            >
              ×
            </button>
            <img src={selected.src} alt={selected.title} />
            <div className="drift-lightbox-meta">
              <span>{selected.title}</span>
              <small>{selected.tag} · Unofficial Concept · Portfolio Purpose Only</small>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
