# uncompiled.om — Master Brand & Kick Streaming Guidelines (v1.0)

> **100% Self-Contained Design & Streaming System** for **`uncompiled.om`** (`https://kick.com/uncompiled-om`).  
> Everything needed to design graphics, web pages, thumbnails, and live OBS scenes for `uncompiled.om` lives right inside this folder.

---

## 1. Brand Identity & Editorial Positioning

| Element | Specification | Usage Rule |
| :--- | :--- | :--- |
| **Brand Name** | **uncompiled.om** | Strictly lowercase, zero spaces. |
| **Wordmark Lockup** | **Calm Broadcast Pulse + uncompiled**`.`**om** | 3-bar pulse emblem + `uncompiled` (Plus Jakarta Sans ExtraBold) + Royal Violet `.` + `om` (Instrument Serif Italic). |
| **Standalone Emblem** | **Calm Broadcast Pulse (`64×64`)** | Three rounded architectural voice/stream bars (`#140E24`/`#FAF8F5` + `#7C3AED`/`#A78BFA`) + floating live signal dot. |
| **Voice & Tone** | **Sober, Calm, Editorial, Real** | Unhurried live streams, zero loud neon gaming clichés, zero fake hype. |
| **Primary Platform** | **Kick Live Streaming** | `https://kick.com/uncompiled-om` · Handle: `@uncompiled.om` |

### Brand Rules
- **Zero Pure Black (`#000000`):** Always use **Deep Aubergine Ink (`#140E24`)** for dark canvases, stream overlays, and light-mode typography.
- **Zero Pictorial Emojis:** Never place Unicode emojis in logos, panels, overlays, or stream badges. Use crisp geometric dots or minimal vector strokes.
- **Sober Restraint:** Keep stream overlays quiet and architectural — generous margins, `1px` hairline borders, subtle violet ambient glow, zero clutter over gameplay or camera feeds.

---

## 2. Color System: Electric Royal Violet on Warm Alabaster & Deep Aubergine

All tokens are defined once in [`tokens/brand.tokens.json`](tokens/brand.tokens.json) and [`tokens/brand.tokens.css`](tokens/brand.tokens.css).

### Core Surface & Ink Tokens

| Token Name | CSS Variable | Hex | Role |
| :--- | :--- | :--- | :--- |
| **Warm Alabaster** | `--uom-alabaster` | `#FAF8F5` | Primary off-white editorial canvas (avatars, light overlays, banners) |
| **Warm Paper** | `--uom-paper` | `#F4F1EA` | Secondary warm band & subtle paper texture |
| **Pure Surface** | `--uom-white` | `#FFFFFF` | Elevated cards, Kick panels, light-mode pills |
| **Soft Lilac** | `--uom-lilac` | `#F3EEFF` | Badge backgrounds & soft callouts |
| **Deep Aubergine Ink** | `--uom-ink` | `#140E24` | Primary dark stream surface, light-mode wordmark, headings |
| **Ink Elevated** | `--uom-ink-elevated` | `#1F1736` | Dark OBS cards, topic pills, and Kick dark panels |
| **Charcoal Violet** | `--uom-charcoal` | `#554B66` | Body copy on light backgrounds |
| **Muted Violet** | `--uom-muted` | `#8A7FA0` | Subtitles, timestamps, stream metadata |
| **Hairline Violet** | `--uom-hairline` | `#E6DDF5` | Light-mode `1px` borders & corner guides |
| **Dark Hairline** | `--uom-hairline-dark` | `#2F244D` | Dark-mode / OBS `1px` borders & camera mats |

### Accent & Live Status Tokens

| Token Name | CSS Variable | Hex | Role |
| :--- | :--- | :--- | :--- |
| **Royal Violet** | `--uom-royal-violet` | `#7C3AED` | Signature `.` dot, `om` serif accent on light, active highlights |
| **Deep Violet** | `--uom-deep-violet` | `#6D28D9` | Accessible small violet text & hover states on Alabaster |
| **Soft Violet** | `--uom-purple-400` | `#A78BFA` | `om` italic accent & borders on Deep Aubergine `#140E24` dark surfaces |
| **Electric Flare** | `--uom-electric-flare` | `#9333EA` | Subtle ambient corner aura |
| **Live Emerald** | `--uom-live` | `#10B981` | `LIVE` status indicator dot in OBS overlays |

---

## 3. Typography System

| Family | Role | Weights / Styles |
| :--- | :--- | :--- |
| **Plus Jakarta Sans** | Primary Display (`uncompiled`), UI Labels, Body | `400`, `500`, `600`, `700`, `800` |
| **Instrument Serif** | Editorial Suffix (`om`), Stream Titles, Pull-Quotes | `400 Italic` ONLY |
| **JetBrains Mono** | Live Tags, Timers, Stream Metadata, URLs | `500`, `600`, `700` |

### Wordmark Contrast Rule
- **Light Surfaces (`#FAF8F5` / `#FFFFFF`):** `uncompiled` in `#140E24`, `.` in `#7C3AED`, `om` in `#7C3AED` (Instrument Serif Italic).
- **Dark Surfaces (`#140E24` / `#1F1736`):** `uncompiled` in `#FAF8F5`, `.` in `#A78BFA`, `om` in `#A78BFA` (Instrument Serif Italic).

---

## 4. Logo Asset Matrix (`/logos`)

All `.svg` wordmarks and monograms in `logos/` are **100% pure outlined vector `<path>` files** (zero `<text>` nodes), so they render identically everywhere without font installation.

| File | Variant | Surface | Format |
| :--- | :--- | :--- | :--- |
| `logos/uncompiled-logo-light.svg` & `.png` | Primary Horizontal `uncompiled.om` | Light / Alabaster | Outlined SVG + `3840×1080` PNG |
| `logos/uncompiled-logo-dark.svg` & `.png` | Primary Dark Horizontal `uncompiled.om` | Deep Aubergine (`#140E24`) | Outlined SVG + `3840×1080` PNG |
| `logos/uncompiled-logo-stacked.svg` | Stacked Editorial Lockup | Light / Alabaster | Outlined SVG |
| `logos/uncompiled-logo-stacked-dark.svg` | Stacked Dark Lockup | Deep Aubergine (`#140E24`) | Outlined SVG |
| `logos/uncompiled-monogram.svg` & `.png` | **Calm Broadcast Pulse** Emblem | Light / Alabaster | Outlined SVG (`64×64`) + `2160×2160` PNG |
| `logos/uncompiled-monogram-dark.svg` | **Calm Broadcast Pulse** Dark Emblem | Deep Aubergine (`#140E24`) | Outlined SVG (`64×64`) |
| `logos/uncompiled-monogram-badge.svg` | Squircle Badge Tile | Any | Outlined SVG (`128×128`) |
| `logos/uncompiled-monogram-mono-ink.svg` | 1-Color Monochrome Ink | Light / Print | Outlined SVG (`64×64`) |
| `logos/uncompiled-monogram-mono-white.svg` | 1-Color Monochrome White | Dark / Video Watermark | Outlined SVG (`64×64`) |
| `logos/uncompiled-icon.svg` & `.png` | App & Browser Icon | Universal | SVG + `512×512` PNG |
| `logos/uncompiled-favicon.ico` | Multi-Size Favicon | Browser Tabs | ICO (`16/32/48px`) |

---

## 5. Kick Channel & OBS Studio Setup

### Kick Channel Assets (`avatars/` & `banners/`)
- **Profile Picture:** `avatars/kick-pfp-dark.png` (recommended for Kick's dark UI) or `avatars/kick-pfp-light.png` (`2160×2160`).
- **Channel Banner:** `banners/kick-channel-banner.png` (`2400×960`).
- **Offline Screen:** `banners/kick-offline-1080p.png` (`1920×1080`).
- **About Panels:** `banners/kick-panel-about.png`, `kick-panel-schedule.png`, `kick-panel-setup.png`, `kick-panel-links.png`, plus sponsor panels (`kick-panel-sowebuild.png`, `kick-panel-progency.png`, `kick-panel-theindocult.png`) at `640×160`.

### OBS Studio Browser Sources (`obs-overlays/`)
Add as **Browser Source** in OBS (`Width: 1920`, `Height: 1080`, `60 FPS`, **Local File** checked):

1. **`obs-overlays/manager.html`** — **Stream Control Manager** (dock in OBS via `View -> Docks -> Custom Browser Docks` or open in browser). Edit current game, session title, tagline, dark/light theme, webcam corner, countdown timer, and sponsors live with zero refresh.
2. **`obs-overlays/gameplay-cam.html`** — Transparent full-screen `16:9` gameplay framing with animated `16:9` webcam mat, subtle corner aura, `LIVE` pill, game/session bar, and non-clickable rotating sponsor card.
   - URL query options: `?theme=dark` (default) or `?theme=light`, `?cam=bl|br|tr`, `?game=Hollow%20Knight`, `?title=...`, `?handle=@uncompiled.om`
3. **`obs-overlays/just-chatting.html`** — Full-frame desk/camera mat (`16:9` center-left) + animated header pill + dedicated transparent right-hand Chat Safe Zone + inline rotating sponsor badge.
4. **`obs-overlays/stream-status.html`** — Full-screen animated Starting Soon, Be Right Back, or Stream Ending scene with a 3-column **Supported By** sponsor row.
   - URL query options: `?mode=starting|brb|ending`, `?theme=dark|light`, `?mins=5` (live countdown timer), `?game=...`
5. **`obs-overlays/logo-reveal.html`** — Clean GSAP editorial stinger/intro reveal.
6. **`obs-overlays/shared/stream-state.js`** — Central live state & non-clickable sponsor registry (`SoWeBuild.in`, `Progency`, `TheIndoCult`) shared across all OBS scenes via `localStorage` + `BroadcastChannel`.

---

## 6. Next.js Live Stream Studio, Stinger & Social Generator

### A. 1-Click OBS Import & Windows Launcher
- **`start-studio.bat`:** Double-click to launch the Next.js Stream Studio (`http://0.0.0.0:3456`) and open `/dashboard`.
- **`npm run build:obs`:** Generates `obs-overlays/uncompiled-om-obs-collection.json` and installs `uncompiled_om_Studio.json` directly into OBS Studio (`%APPDATA%\obs-studio\basic\scenes\`) with all 3 scenes (`01 · Starting / BRB / Ending`, `02 · Gameplay + Cam`, `03 · Just Chatting`), exact `1920×1080` coordinates, and the `550 ms` `uncompiled · Pulse Wipe` stinger.

### B. Next.js Stream Studio (`studio/`, Port `3456`)
Run `npm run studio:dev` (or `npm run studio:build && npm run studio:start`) to launch the LAN-accessible Stream Studio on `http://0.0.0.0:3456`:
- **Phone / PC Remote (`/dashboard`):** Displays your local Wi-Fi URL so you can control OBS scenes (`obs-websocket-js` v5), mic mute, game/title, countdown timer, uptime clock, 1-click lower-third shoutouts, live Kick chat, test alerts, and sponsors from your phone while gaming.
- **Live SSE Browser Sources:** `/overlay/gameplay`, `/overlay/chatting`, `/overlay/status`, `/overlay/chat` (`504×702`), `/overlay/alerts`, plus webhook receiver `POST /api/kick/webhook`.

### B. Alpha-Transparent OBS Stinger (`obs-overlays/stinger-transition.webm`)
- `npm run build:stinger` renders `obs-overlays/stinger.html` into a `1920×1080` `60fps` VP9 alpha-transparent WebM (`yuva420p`).
- In OBS Studio -> **Scene Transitions -> + Stinger**: select `obs-overlays/stinger-transition.webm` and set **Transition Point** to **`550 ms`**.

### C. VOD Thumbnail & Going Live Story (`social/`)
- `npm run build:social -- --game "Hollow Knight" --title "Part 1"` exports `social/output/vod-thumbnail-1280x720.png` and `social/output/going-live-story-1080x1920.png`.

---

## 7. Build Commands

```bash
npm install
npm run build:brand    # Rebuilds all outlined SVGs, 4K PNGs, ICO, Kick avatars, banners & panels
npm run build:stinger  # Exports 60fps alpha-transparent stinger-transition.webm
npm run build:social   # Exports 1280x720 VOD thumbnail & 1080x1920 Going Live story
npm run studio:build   # Builds Next.js Stream Studio
npm run studio:start   # Starts Stream Studio on http://0.0.0.0:3456
```
