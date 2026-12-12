import { useEffect, useState } from 'react';

const ARTWORKS = [
  { id: 'art-1', src: '/assets/art-only/art-1.png', label: 'Negeri Sembilan Heritage' },
  { id: 'art-2', src: '/assets/art-only/art-2.png', label: 'Gempak Raya 2K26' },
  { id: 'art-3', src: '/assets/art-only/art-3.png', label: 'Straw Hat Crew' },
  { id: 'art-4', src: '/assets/art-only/art-4.png', label: 'ASEAN Culture Collage' },
  { id: 'art-5', src: '/assets/art-only/art-5.png', label: 'Malaysia Pride' },
  { id: 'art-6', src: '/assets/art-only/art-6.png', label: 'FSSK UKM Campus' },
];

/**
 * Artwork showcase featuring a dedicated MASkargo Money Packet (2025) spotlight
 * and a single-row horizontal showcase of transparent doodle PNGs.
 */
export function DriftWallSection({ sectionRef }) {
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (event) => {
      if (event.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const loop = [...ARTWORKS, ...ARTWORKS];

  return (
    <section
      ref={sectionRef}
      className="drift-section"
      id="artwork"
      aria-labelledby="artwork-heading"
    >
      <div className="drift-header">
        <div>
          <span className="drift-pill">SELECTED ARCHIVE</span>
          <h2 id="artwork-heading">
            Art<span className="drift-accent">work</span>
          </h2>
        </div>
        <p className="drift-sub">
          Original doodle illustrations, character pieces, and commercial
          commissions. Hover to pause, click any piece to inspect.
        </p>
      </div>

      <div className="drift-wall">
        <div className="drift-lane is-left">
          <div className="drift-track" style={{ '--drift-duration': '36s' }}>
            {loop.map((art, i) => (
              <button
                key={`${art.id}-${i}`}
                type="button"
                className="drift-card"
                aria-label={`Inspect ${art.label}`}
                aria-hidden={i >= ARTWORKS.length}
                tabIndex={i >= ARTWORKS.length ? -1 : 0}
                onClick={() => setSelected(art)}
              >
                <img
                  src={art.src}
                  alt={art.label}
                  loading="lazy"
                  decoding="async"
                />
                <span className="drift-label">{art.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {selected && (
        <div
          className="drift-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={selected.label}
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
            <img src={selected.src} alt={selected.label} />
            <div className="drift-lightbox-meta">
              <span>{selected.label}</span>
              <small>{selected.meta || 'Original Artwork · Kai'}</small>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
