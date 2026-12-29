# KERUL.KN

Personal portfolio hero for Kerul, a doodle artist and software developer from Sabah, Malaysia.

A responsive, single-screen scene with a cream grid background, animated blue/yellow pixel clusters, pixel-art icons, oversized typography, and a glossy acrylic flip card.

## Run locally

Requires Node.js 18 or later.

```sh
npm start
```

Open http://127.0.0.1:5173. No dependency installation or build step is required. The preview server binds to the local machine only; set `PORT` to use another port.

## Structure

- `index.html` — page content and accessible card markup
- `hero.css` — responsive layout, typography, textures and animation
- `app.js` — canvas pixels, pointer parallax and card interaction
- `assets/` — current card artwork, pixel icons and favicon
- `server.cjs` — local static preview server

The page can also be hosted as static files. Google Fonts supplies Archivo Black, DM Sans, Space Mono and Caveat, with local system fallbacks.

## Interaction

Hover the card to flip it; on touch devices, tap it. Keyboard focus reveals the back, Enter/Space toggles the card, and moving focus away restores the front. Continuous motion respects `prefers-reduced-motion` and pauses when the tab is hidden.

Navigation and Work with me controls are visual placeholders. No external destinations, form submission, analytics or deployment are configured.

The acrylic card mockups are AI-generated assets. Local scratch files, previous design versions and unused portrait photos are excluded from Git.
