# uncompiled.om — Brand Kit, Kick Assets & OBS Overlays

Self-contained brand identity, outlined vector logos, Kick live-streaming assets, and dual-mode (`dark` / `light`) animated `1920x1080` OBS Studio Browser Sources for **`uncompiled.om`**.

## Quick Start

1. Read [BRAND-GUIDELINES.md](./BRAND-GUIDELINES.md) for colors, typography, logo rules, and OBS query parameters.
2. Rebuild all logos, Kick PFPs, banners, and panels anytime:

```bash
npm install
npm run build:brand
```

## Folder Overview

- `tokens/` — CSS custom properties (`brand.tokens.css`), JSON tokens (`brand.tokens.json`), and GSAP motion presets (`motion.tokens.ts`).
- `logos/` — 100% outlined vector SVGs (0 `<text>` tags), 4K PNGs, and `uncompiled-favicon.ico`.
- `avatars/` — `2160x2160` Kick profile pictures (`light`, `dark`, `wordmark`) and `180x180` Apple touch icon.
- `banners/` — `2400x960` Kick channel banner, `1920x1080` offline screen, and 4 Kick `640x160` About panels.
- `obs-overlays/` — `1920x1080` 60fps GSAP-animated OBS Browser Sources (`gameplay-cam.html`, `just-chatting.html`, `stream-status.html`, `logo-reveal.html`).
