import { useRef, useState } from 'react';
import { TechIcon } from './TechIcons';

const STACK_ITEMS = [
  { name: 'Flutter', kind: 'Mobile Framework', group: 'dev', badge: 'FL', color: '#2454F4' },
  { name: 'Laravel', kind: 'PHP Framework', group: 'dev', badge: 'LV', color: '#1F1E1A' },
  { name: 'PHP', kind: 'Backend Language', group: 'dev', badge: 'PHP', color: '#2454F4' },
  { name: 'Python', kind: 'Language', group: 'dev', badge: 'PY', color: '#1F1E1A' },
  { name: 'Java', kind: 'Language', group: 'dev', badge: 'JV', color: '#2454F4' },
  { name: 'Rust', kind: 'Systems Language', group: 'dev', badge: 'RS', color: '#1F1E1A' },
  { name: 'HTML', kind: 'Web Markup', group: 'dev', badge: '<>', color: '#2454F4' },
  { name: 'React', kind: 'UI Library', group: 'dev', badge: 'RE', color: '#1F1E1A' },
  { name: 'Figma', kind: 'Hobby · UI/UX', group: 'hobby', badge: 'FG', color: '#2454F4' },
  { name: 'Procreate', kind: 'Hobby · Illustration', group: 'hobby', badge: 'PR', color: '#1F1E1A' },
  { name: 'Canva', kind: 'Hobby · Layout', group: 'hobby', badge: 'CN', color: '#2454F4' },
  { name: 'Adobe', kind: 'Hobby · Creative Suite', group: 'hobby', badge: 'AD', color: '#1F1E1A' },
];

/**
 * Interactive marquee + draggable carousel of dev languages, frameworks, and design hobby tools.
 */
export function TechCarousel() {
  const [filter, setFilter] = useState('all');
  const [paused, setPaused] = useState(false);
  const trackRef = useRef(null);

  const items =
    filter === 'all' ? STACK_ITEMS : STACK_ITEMS.filter((item) => item.group === filter);
  const loopItems = [...items, ...items];

  const nudge = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 240, behavior: 'smooth' });
  };

  return (
    <div className="tech-carousel-block">
      <div className="tech-carousel-head">
        <div>
          <span className="tech-kicker">STACK &amp; TOOLKIT</span>
          <h3>Languages, Frameworks &amp; Creative Tools</h3>
        </div>
        <div className="tech-controls">
          <div className="tech-filters" role="group" aria-label="Filter toolkit">
            {[
              ['all', 'All'],
              ['dev', 'Software Dev'],
              ['hobby', 'Design Hobby'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`tech-filter-btn${filter === key ? ' is-active' : ''}`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="tech-arrows">
            <button type="button" onClick={() => nudge(-1)} aria-label="Scroll left">
              ←
            </button>
            <button type="button" onClick={() => nudge(1)} aria-label="Scroll right">
              →
            </button>
          </div>
        </div>
      </div>

      <div
        ref={trackRef}
        className={`tech-marquee${paused ? ' is-paused' : ''}`}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="tech-track" key={filter}>
          {loopItems.map((item, idx) => (
            <div
              key={`${item.name}-${idx}`}
              className={`tech-card is-${item.group}`}
              aria-hidden={idx >= items.length}
            >
              <span className="tech-badge tech-icon-wrap">
                <TechIcon name={item.name} />
              </span>
              <div className="tech-meta">
                <strong>{item.name}</strong>
                <small>{item.kind}</small>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
