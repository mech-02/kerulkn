/**
 * Crisp inline brand SVG icons for the tech stack and creative tools carousel.
 */
export function TechIcon({ name }) {
  switch (name) {
    case 'Flutter':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#47C5FB" d="M14.3 2L4.5 11.8l3 3L20.3 2z" />
          <path fill="#00569E" d="M14.3 11.2L9.1 16.4l5.2 5.6h6l-5.2-5.6 5.2-5.2z" />
          <path fill="#00B5F8" d="M9.1 16.4l3-3 3 3-3 3z" />
        </svg>
      );
    case 'Laravel':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="none"
            stroke="#FF2D20"
            strokeWidth="1.7"
            strokeLinejoin="round"
            d="M3 6.5l4-2.3 4 2.3v5.4l4-2.3 4 2.3v4.6l-4 2.3v-4.6l-4 2.3-4-2.3-4 2.3zM7 4.2v5.4m8 2.3v5.4"
          />
        </svg>
      );
    case 'PHP':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <ellipse cx="12" cy="12" rx="10.5" ry="6.5" fill="#777BB4" />
          <text
            x="12"
            y="14.5"
            textAnchor="middle"
            fill="#FFF"
            fontSize="7.5"
            fontWeight="800"
            fontFamily="monospace"
          >
            php
          </text>
        </svg>
      );
    case 'Python':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#3776AB"
            d="M11.9 2C8.6 2 8.8 3.4 8.8 3.4v2.5h3.2v.8H6.5S4 6.4 4 9.9c0 3.5 2.2 3.4 2.2 3.4h1.3v-1.7s-.1-2.2 2.2-2.2h3.8s2.1 0 2.1-2V4.1S15.9 2 11.9 2zm-1.6 1.2a.7.7 0 1 1 0 1.4.7.7 0 0 1 0-1.4z"
          />
          <path
            fill="#FFD43B"
            d="M12.1 22c3.3 0 3.1-1.4 3.1-1.4v-2.5H12v-.8h5.5S20 17.6 20 14.1c0-3.5-2.2-3.4-2.2-3.4h-1.3v1.7s.1 2.2-2.2 2.2h-3.8s-2.1 0-2.1 2v3.3S8.1 22 12.1 22zm1.6-1.2a.7.7 0 1 1 0-1.4.7.7 0 0 1 0 1.4z"
          />
        </svg>
      );
    case 'Java':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#EA2D2E"
            d="M12.8 3c1.2 1.4-1.2 2.7-.2 4.1.6.8 1.8 1.2 1.3 2.5-.6-1-2.2-1.5-2.5-2.8-.3-1.4 1.4-2.3 1.4-3.8z"
          />
          <path
            fill="#007396"
            d="M7 11.5h8.5c1.5 0 2.5.8 2.5 2s-1 2-2.5 2H15c-.6 1.5-2 2.5-3.8 2.5-2.3 0-4.2-1.5-4.2-4v-2.5zm8.5 1.3v1.4h.2c.6 0 1-.3 1-.7s-.4-.7-1-.7h-.2zM6 19.5h10.5v1.5H6z"
          />
        </svg>
      );
    case 'Rust':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" fill="none" stroke="#1F1E1A" strokeWidth="2.4" strokeDasharray="3 1.8" />
          <circle cx="12" cy="12" r="6" fill="#1F1E1A" />
          <text
            x="12"
            y="15"
            textAnchor="middle"
            fill="#FFF8EA"
            fontSize="9.5"
            fontWeight="900"
            fontFamily="serif"
          >
            R
          </text>
        </svg>
      );
    case 'HTML':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#E34F26" d="M4 3h16l-1.5 16.2L12 21l-6.5-1.8z" />
          <path fill="#FFF" d="M7.5 7h9l-.3 2.2H9.9l.2 2.2h5.8l-.6 5.3-3.3 1-3.3-1-.2-2.3h2.1l.1 1 1.3.4 1.3-.4.2-2.2H8z" />
        </svg>
      );
    case 'React':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="2.1" fill="#087EA4" />
          <g fill="none" stroke="#087EA4" strokeWidth="1.4">
            <ellipse cx="12" cy="12" rx="9.5" ry="3.8" />
            <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" />
            <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" />
          </g>
        </svg>
      );
    case 'Figma':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#F24E1E" d="M8.5 3A2.5 2.5 0 0 0 8.5 8H12V3z" />
          <path fill="#FF7262" d="M12 3v5h3.5a2.5 2.5 0 0 0 0-5z" />
          <path fill="#A259FF" d="M8.5 8a2.5 2.5 0 0 0 0 5H12V8z" />
          <path fill="#1ABCFE" d="M14.5 8a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z" />
          <path fill="#0ACF83" d="M8.5 13a2.5 2.5 0 1 0 3.5 2.3V13z" />
        </svg>
      );
    case 'Procreate':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <defs>
            <linearGradient id="procreate-g" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#FF5F6D" />
              <stop offset="50%" stopColor="#FFC371" />
              <stop offset="100%" stopColor="#2454F4" />
            </linearGradient>
          </defs>
          <path
            fill="url(#procreate-g)"
            d="M4 19c2-6 6-11 15-14-3 6-7 11-15 14zm3.5-1.5c3.5-1.5 6.5-4.5 8.5-8.5-3 2-6 5-8.5 8.5z"
          />
        </svg>
      );
    case 'Canva':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <defs>
            <linearGradient id="canva-g" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#00C4CC" />
              <stop offset="100%" stopColor="#7D2AE8" />
            </linearGradient>
          </defs>
          <circle cx="12" cy="12" r="9.5" fill="url(#canva-g)" />
          <path
            fill="none"
            stroke="#FFF"
            strokeWidth="2.3"
            strokeLinecap="round"
            d="M15 9.2a4.3 4.3 0 1 0 0 5.6"
          />
        </svg>
      );
    case 'Adobe':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="2.5" y="3.5" width="19" height="17" rx="3" fill="#FA0F00" />
          <path fill="#FFF" d="M13.6 7h3.4v10l-3.4-10zM10.4 7H7v10l3.4-10zM12 10.7l2.2 6.3h-1.8l-.7-2h-1.6z" />
        </svg>
      );
    default:
      return null;
  }
}
