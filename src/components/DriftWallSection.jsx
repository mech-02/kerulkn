import { useEffect, useRef, useState } from 'react';

const ARTWORKS = [
  { id: 'art-1', src: '/assets/art-only/art-1.webp', label: 'Negeri Sembilan Heritage' },
  { id: 'art-2', src: '/assets/art-only/art-2.webp', label: 'Gempak Raya 2K26' },
  { id: 'art-3', src: '/assets/art-only/art-3.webp', label: 'Straw Hat Crew' },
  { id: 'art-4', src: '/assets/art-only/art-4.webp', label: 'ASEAN Culture Collage' },
  { id: 'art-5', src: '/assets/art-only/art-5.webp', label: 'Malaysia Pride' },
  { id: 'art-6', src: '/assets/art-only/art-6.webp', label: 'FSSK UKM Campus' },
];

/**
 * Single-row horizontal Artwork showcase with continuous smooth auto-sliding,
 * manual mouse drag & touch swipe, and click-to-inspect lightbox.
 */
export function DriftWallSection({ sectionRef }) {
  const [selected, setSelected] = useState(null);
  const laneRef = useRef(null);
  const pausedRef = useRef(false);
  const draggingRef = useRef(false);
  const draggedDistRef = useRef(0);
  const startXRef = useRef(0);
  const startScrollRef = useRef(0);

  useEffect(() => {
    if (!selected) return;
    const onKey = (event) => {
      if (event.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  // Continuous smooth horizontal auto-slide + seamless infinite loop
  useEffect(() => {
    const lane = laneRef.current;
    if (!lane) return;
    let raf = 0;
    let last = performance.now();

    const step = (now) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!pausedRef.current && !draggingRef.current && !document.hidden) {
        const half = lane.scrollWidth / 2;
        if (half > 0) {
          lane.scrollLeft += 58 * dt;
          if (lane.scrollLeft >= half) {
            lane.scrollLeft -= half;
          }
        }
      }
      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onPointerDown = (event) => {
    const lane = laneRef.current;
    if (!lane || event.pointerType === 'touch') return;
    draggingRef.current = true;
    draggedDistRef.current = 0;
    startXRef.current = event.clientX;
    startScrollRef.current = lane.scrollLeft;
    lane.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event) => {
    if (!draggingRef.current || !laneRef.current) return;
    const dx = event.clientX - startXRef.current;
    draggedDistRef.current = Math.max(draggedDistRef.current, Math.abs(dx));
    laneRef.current.scrollLeft = startScrollRef.current - dx;
  };

  const onPointerUp = (event) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    laneRef.current?.releasePointerCapture?.(event.pointerId);
  };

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
          Original doodle illustrations &amp; character pieces. Drag or swipe to
          slide, or click any piece to inspect.
        </p>
      </div>

      <div className="drift-wall">
        <div
          ref={laneRef}
          className="drift-lane"
          onMouseEnter={() => {
            pausedRef.current = true;
          }}
          onMouseLeave={() => {
            pausedRef.current = false;
            draggingRef.current = false;
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="drift-track-interactive">
            {loop.map((art, i) => (
              <button
                key={`${art.id}-${i}`}
                type="button"
                className="drift-card"
                aria-label={`Inspect ${art.label}`}
                aria-hidden={i >= ARTWORKS.length}
                tabIndex={i >= ARTWORKS.length ? -1 : 0}
                onClick={() => {
                  if (draggedDistRef.current < 8) setSelected(art);
                }}
              >
                <img
                  src={art.src}
                  alt={art.label}
                  draggable={false}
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
            <img src={selected.src} alt={selected.label} draggable={false} />
            <div className="drift-lightbox-meta">
              <span>{selected.label}</span>
              <small>Original Artwork · Kai</small>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
