/**
 * uncompiled.om — Self-Contained Brand, Logo, Kick & Panel Generator
 *
 * Generates:
 *  - 100% pure outlined vector SVG <path> logos & monograms (0 <text> tags)
 *  - 4K lossless PNG logos, multi-size favicon.ico
 *  - Kick 4K PFPs, 2400x960 Channel Banner, 1920x1080 Offline Screen, 4 About Panels
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import opentype from 'opentype.js';

const require = createRequire(import.meta.url);
const GLOBAL_NPM = process.env.APPDATA
  ? path.join(process.env.APPDATA, 'npm', 'node_modules')
  : 'C:\\Users\\om\\AppData\\Roaming\\npm\\node_modules';
let puppeteer;
try {
  puppeteer = require('puppeteer');
} catch {
  puppeteer = require(path.join(GLOBAL_NPM, 'puppeteer'));
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const LOGOS_DIR = path.join(ROOT, 'logos');
const AVATARS_DIR = path.join(ROOT, 'avatars');
const BANNERS_DIR = path.join(ROOT, 'banners');
const SANS_FONT_PATH = path.join(__dirname, 'fonts', 'PlusJakartaSans-ExtraBold.ttf');
const SERIF_FONT_PATH = path.join(__dirname, 'fonts', 'InstrumentSerif-Italic.ttf');

[LOGOS_DIR, AVATARS_DIR, BANNERS_DIR].forEach((d) => fs.mkdirSync(d, { recursive: true }));

const sansFont = opentype.loadSync(SANS_FONT_PATH);
const serifFont = opentype.loadSync(SERIF_FONT_PATH);

/* ============================================================================
   1. OUTLINED TYPOGRAPHIC PATH HELPERS (ZERO <text> NODES)
   ============================================================================ */

function buildGlyphRun(font, text, fontSize, trackingEm = 0) {
  const glyphs = font.stringToGlyphs(text);
  const scale = fontSize / font.unitsPerEm;
  const trackingPx = fontSize * trackingEm;

  let cursorX = 0;
  const combined = new opentype.Path();

  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i];
    if (i > 0) {
      const kerning = font.getKerningValue(glyphs[i - 1], g);
      cursorX += kerning * scale + trackingPx;
    }
    const gPath = g.getPath(cursorX, 0, fontSize);
    combined.extend(gPath);
    cursorX += (g.advanceWidth || 0) * scale;
  }

  return {
    d: combined.toPathData(2),
    advanceWidth: cursorX,
    bbox: combined.getBoundingBox(),
  };
}

/**
 * Generates inner <g> for the "Calm Broadcast Pulse" Emblem on a 64x64 optical grid.
 * Three sober architectural rounded bars + live signal dot.
 * @param {'light'|'dark'|'mono-ink'|'mono-white'} mode
 */
function monogramParts(mode = 'light') {
  let primaryFill = '#140E24';
  let accentFill = '#7C3AED';
  let accentOpacity = '1';

  if (mode === 'dark') {
    primaryFill = '#FAF8F5';
    accentFill = '#A78BFA';
  } else if (mode === 'mono-ink') {
    primaryFill = '#140E24';
    accentFill = '#140E24';
    accentOpacity = '0.68';
  } else if (mode === 'mono-white') {
    primaryFill = '#FAF8F5';
    accentFill = '#FAF8F5';
    accentOpacity = '0.68';
  }

  return `
    <rect x="13" y="24" width="7.5" height="22" rx="3.75" fill="${primaryFill}" />
    <rect x="25" y="13" width="7.5" height="38" rx="3.75" fill="${primaryFill}" />
    <rect x="37" y="21" width="7.5" height="26" rx="3.75" fill="${accentFill}" opacity="${accentOpacity}" />
    <circle cx="51" cy="16" r="4.5" fill="${accentFill}" opacity="${accentOpacity}" />
  `;
}

/**
 * Builds horizontal wordmark SVG:
 * Calm Broadcast Pulse emblem + "uncompiled" (Plus Jakarta Sans ExtraBold) + "." (Royal Violet) + "om" (Instrument Serif Italic)
 * @param {'light'|'dark'} mode
 */
function buildHorizontalWordmarkSvg(mode = 'light') {
  const sansSize = 68;
  const serifSize = 78; // Optically balanced italic height
  const baselineY = 82;

  const prefix = buildGlyphRun(sansFont, 'uncompiled', sansSize, -0.038);
  const suffix = buildGlyphRun(serifFont, 'om', serifSize, -0.01);

  const prefixFill = mode === 'dark' ? '#FAF8F5' : '#140E24';
  const accentFill = mode === 'dark' ? '#A78BFA' : '#7C3AED';

  const padX = 14;
  const emblemSize = 64;
  const emblemGap = 20;
  const emblemY = 24;

  const dotR = 5.4;
  const gapBeforeDot = 5.5;
  const gapAfterDot = 6.0;

  const prefixOffsetX = padX + emblemSize + emblemGap - prefix.bbox.x1;
  const prefixRight = prefixOffsetX + prefix.bbox.x2;

  const dotCx = prefixRight + gapBeforeDot + dotR;
  const dotCy = baselineY - dotR;

  const suffixOffsetX = dotCx + dotR + gapAfterDot - suffix.bbox.x1;
  const totalWidth = Math.ceil(suffixOffsetX + suffix.bbox.x2 + padX);
  const totalHeight = 112;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${totalHeight}" width="${totalWidth}" height="${totalHeight}" fill="none" role="img" aria-label="uncompiled.om">
  <g transform="translate(${padX}, ${emblemY})">
    ${monogramParts(mode)}
  </g>
  <g transform="translate(${prefixOffsetX.toFixed(2)}, ${baselineY})">
    <path d="${prefix.d}" fill="${prefixFill}" />
  </g>
  <circle cx="${dotCx.toFixed(2)}" cy="${dotCy.toFixed(2)}" r="${dotR}" fill="${accentFill}" />
  <g transform="translate(${suffixOffsetX.toFixed(2)}, ${baselineY})">
    <path d="${suffix.d}" fill="${accentFill}" />
  </g>
</svg>`;
}

/**
 * Builds stacked editorial lockup: "u." monogram above "uncompiled.om"
 * @param {'light'|'dark'} mode
 */
function buildStackedLockupSvg(mode = 'light') {
  const sansSize = 44;
  const serifSize = 51;
  const baselineY = 148;

  const prefix = buildGlyphRun(sansFont, 'uncompiled', sansSize, -0.038);
  const suffix = buildGlyphRun(serifFont, 'om', serifSize, -0.01);

  const prefixFill = mode === 'dark' ? '#FAF8F5' : '#140E24';
  const accentFill = mode === 'dark' ? '#A78BFA' : '#7C3AED';
  const boxFill = mode === 'dark' ? '#1F1736' : '#FFFFFF';
  const boxStroke = mode === 'dark' ? '#2F244D' : '#E6DDF5';

  const dotR = 3.6;
  const gapBeforeDot = 3.8;
  const gapAfterDot = 4.2;

  const prefixW = prefix.bbox.x2 - prefix.bbox.x1;
  const suffixW = suffix.bbox.x2 - suffix.bbox.x1;
  const wordmarkW = prefixW + gapBeforeDot + dotR * 2 + gapAfterDot + suffixW;

  const width = Math.max(360, Math.ceil(wordmarkW + 48));
  const height = 180;

  const prefixOffsetX = (width - wordmarkW) / 2 - prefix.bbox.x1;
  const dotCx = prefixOffsetX + prefix.bbox.x2 + gapBeforeDot + dotR;
  const dotCy = baselineY - dotR;
  const suffixOffsetX = dotCx + dotR + gapAfterDot - suffix.bbox.x1;

  const badgeSize = 68;
  const badgeX = (width - badgeSize) / 2;
  const badgeY = 18;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" fill="none" role="img" aria-label="uncompiled.om">
  <rect x="${badgeX}" y="${badgeY}" width="${badgeSize}" height="${badgeSize}" rx="18" fill="${boxFill}" stroke="${boxStroke}" stroke-width="1.5" />
  <g transform="translate(${badgeX + 2}, ${badgeY + 2}) scale(1)">
    ${monogramParts(mode)}
  </g>
  <g transform="translate(${prefixOffsetX.toFixed(2)}, ${baselineY})">
    <path d="${prefix.d}" fill="${prefixFill}" />
  </g>
  <circle cx="${dotCx.toFixed(2)}" cy="${dotCy.toFixed(2)}" r="${dotR}" fill="${accentFill}" />
  <g transform="translate(${suffixOffsetX.toFixed(2)}, ${baselineY})">
    <path d="${suffix.d}" fill="${accentFill}" />
  </g>
</svg>`;
}

function buildMonogramSvg(mode = 'light') {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="uncompiled.om monogram">
  ${monogramParts(mode)}
</svg>`;
}

function buildBadgeSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128" fill="none" role="img" aria-label="uncompiled.om badge">
  <rect width="128" height="128" rx="32" fill="#140E24" />
  <rect x="1.5" y="1.5" width="125" height="125" rx="30.5" stroke="#2F244D" stroke-width="1.5" />
  <g transform="translate(18, 18) scale(1.4375)">
    ${monogramParts('dark')}
  </g>
</svg>`;
}

function buildIconSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none" role="img" aria-label="uncompiled.om icon">
  <rect width="64" height="64" rx="16" fill="#FAF8F5" />
  <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="15.25" stroke="#E6DDF5" stroke-width="1.5" />
  <g transform="translate(6.4, 6.4) scale(0.8)">
    ${monogramParts('light')}
  </g>
</svg>`;
}

/* ============================================================================
   2. MULTI-SIZE ICO ENCODER
   ============================================================================ */

function buildIcoBuffer(pngBuffers) {
  const count = pngBuffers.length;
  const headerSize = 6;
  const dirSize = count * 16;
  let offset = headerSize + dirSize;

  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);

  const dirs = [];
  for (const { size, buf } of pngBuffers) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(buf.length, 8);
    entry.writeUInt32LE(offset, 12);
    dirs.push(entry);
    offset += buf.length;
  }

  return Buffer.concat([header, ...dirs, ...pngBuffers.map((p) => p.buf)]);
}

/* ============================================================================
   3. HTML TEMPLATES FOR 4K PNGS, KICK AVATARS, BANNERS & PANELS
   ============================================================================ */

const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');`;

function wrapSvgHtml(svgMarkup, width, height) {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: ${width}px; height: ${height}px; background: transparent; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    svg { width: 92%; height: 92%; display: block; }
  </style></head><body>${svgMarkup}</body></html>`;
}

function pfpHtml(variant, monogramLightSvg, monogramDarkSvg, stackedLightSvg) {
  if (variant === 'light') {
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { width: 1080px; height: 1080px; background: #FAF8F5; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; }
      .aura { position: absolute; width: 920px; height: 920px; border-radius: 50%; background: radial-gradient(circle, rgba(124, 58, 237, 0.08) 0%, transparent 66%); }
      .ring { position: absolute; width: 880px; height: 880px; border-radius: 50%; border: 2px solid #E6DDF5; }
      .mark { position: relative; z-index: 2; width: 540px; height: 540px; }
      .mark svg { width: 100%; height: 100%; }
    </style></head><body><div class="aura"></div><div class="ring"></div><div class="mark">${monogramLightSvg}</div></body></html>`;
  }
  if (variant === 'dark') {
    return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { width: 1080px; height: 1080px; background: #140E24; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; }
      .aura { position: absolute; width: 920px; height: 920px; border-radius: 50%; background: radial-gradient(circle, rgba(167, 139, 250, 0.16) 0%, rgba(124, 58, 237, 0.05) 45%, transparent 70%); }
      .ring { position: absolute; width: 880px; height: 880px; border-radius: 50%; border: 2px solid #2F244D; }
      .mark { position: relative; z-index: 2; width: 540px; height: 540px; }
      .mark svg { width: 100%; height: 100%; }
    </style></head><body><div class="aura"></div><div class="ring"></div><div class="mark">${monogramDarkSvg}</div></body></html>`;
  }
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { width: 1080px; height: 1080px; background: #FAF8F5; display: flex; align-items: center; justify-content: center; position: relative; overflow: hidden; }
    .aura { position: absolute; width: 960px; height: 960px; border-radius: 50%; background: radial-gradient(circle, rgba(124, 58, 237, 0.07) 0%, transparent 65%); }
    .lockup { position: relative; z-index: 2; width: 780px; }
    .lockup svg { width: 100%; height: auto; }
  </style></head><body><div class="aura"></div><div class="lockup">${stackedLightSvg}</div></body></html>`;
}

function kickBannerHtml(wordmarkDarkSvg) {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
    ${FONT_IMPORT}
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      width: 2400px; height: 960px; background: #140E24; color: #FAF8F5;
      font-family: 'Plus Jakarta Sans', sans-serif; position: relative; overflow: hidden;
      display: flex; align-items: center; justify-content: center;
    }
    .grid {
      position: absolute; inset: 0;
      background-image:
        linear-gradient(to right, rgba(167, 139, 250, 0.045) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(167, 139, 250, 0.045) 1px, transparent 1px);
      background-size: 96px 96px;
    }
    .aura-tr {
      position: absolute; top: -260px; right: -140px; width: 1100px; height: 1100px; border-radius: 50%;
      background: radial-gradient(circle, rgba(124, 58, 237, 0.24) 0%, rgba(147, 51, 234, 0.06) 48%, transparent 72%);
    }
    .aura-bl {
      position: absolute; bottom: -320px; left: -140px; width: 900px; height: 900px; border-radius: 50%;
      background: radial-gradient(circle, rgba(167, 139, 250, 0.14) 0%, transparent 68%);
    }
    .frame {
      position: relative; z-index: 2; width: 2220px; height: 800px;
      border: 1.5px solid #2F244D; border-radius: 36px;
      background: rgba(31, 23, 54, 0.42);
      display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 38px;
    }
    .pill {
      display: inline-flex; align-items: center; gap: 14px;
      background: rgba(167, 139, 250, 0.10); border: 1.5px solid #2F244D;
      border-radius: 9999px; padding: 14px 30px;
      font-family: 'JetBrains Mono', monospace; font-size: 20px; font-weight: 700;
      letter-spacing: 0.14em; text-transform: uppercase; color: #CEB5FD;
    }
    .dot { width: 12px; height: 12px; border-radius: 50%; background: #10B981; }
    .wordmark { width: 1080px; }
    .wordmark svg { width: 100%; height: auto; display: block; }
    .sub {
      font-family: 'Instrument Serif', serif; font-style: italic;
      font-size: 46px; color: #A78BFA; letter-spacing: -0.01em;
    }
    .footer-meta {
      position: absolute; bottom: 44px; left: 72px; right: 72px;
      display: flex; justify-content: space-between; align-items: center;
      font-family: 'JetBrains Mono', monospace; font-size: 20px; font-weight: 600;
      letter-spacing: 0.08em; color: #8A7FA0;
    }
  </style></head><body>
    <div class="grid"></div>
    <div class="aura-tr"></div>
    <div class="aura-bl"></div>
    <div class="frame">
      <div class="pill"><span class="dot"></span>KICK LIVE STREAMING</div>
      <div class="wordmark">${wordmarkDarkSvg}</div>
      <div class="sub">Live. Unedited. Real time.</div>
      <div class="footer-meta">
        <span>KICK.COM/UNCOMPILED-OM</span>
        <span>@UNCOMPILED.OM</span>
      </div>
    </div>
  </body></html>`;
}

function kickOfflineHtml(wordmarkDarkSvg) {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
    ${FONT_IMPORT}
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      width: 1920px; height: 1080px; background: #140E24; color: #FAF8F5;
      font-family: 'Plus Jakarta Sans', sans-serif; position: relative; overflow: hidden;
      display: flex; align-items: center; justify-content: center;
    }
    .grid {
      position: absolute; inset: 0;
      background-image:
        linear-gradient(to right, rgba(167, 139, 250, 0.04) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(167, 139, 250, 0.04) 1px, transparent 1px);
      background-size: 80px 80px;
    }
    .aura {
      position: absolute; top: -180px; right: -120px; width: 920px; height: 920px; border-radius: 50%;
      background: radial-gradient(circle, rgba(124, 58, 237, 0.22) 0%, transparent 68%);
    }
    .card {
      position: relative; z-index: 2; width: 1640px; height: 840px;
      border: 1.5px solid #2F244D; border-radius: 32px;
      background: rgba(31, 23, 54, 0.56);
      padding: 88px 104px;
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .top { display: flex; justify-content: space-between; align-items: center; }
    .wordmark { width: 320px; }
    .wordmark svg { width: 100%; height: auto; display: block; }
    .status-pill {
      display: inline-flex; align-items: center; gap: 10px;
      padding: 10px 22px; border-radius: 9999px;
      background: rgba(167, 139, 250, 0.08); border: 1px solid #2F244D;
      font-family: 'JetBrains Mono', monospace; font-size: 14px; font-weight: 700;
      letter-spacing: 0.14em; color: #8A7FA0; text-transform: uppercase;
    }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: #8A7FA0; }
    .center { max-width: 1080px; }
    .h1-line1 {
      font-size: 86px; font-weight: 800; letter-spacing: -0.04em; line-height: 1.04; color: #FAF8F5;
    }
    .h1-line2 {
      font-family: 'Instrument Serif', serif; font-style: italic; font-weight: 400;
      font-size: 96px; letter-spacing: -0.02em; line-height: 1.02; color: #A78BFA;
    }
    .desc {
      margin-top: 28px; font-size: 24px; line-height: 1.5; color: #8A7FA0; max-width: 720px;
    }
    .bottom {
      display: flex; justify-content: space-between; align-items: center;
      padding-top: 26px; border-top: 1px solid #2F244D;
      font-family: 'JetBrains Mono', monospace; font-size: 16px; font-weight: 600;
      letter-spacing: 0.08em; color: #CEB5FD;
    }
    .sponsors-wrap { display: flex; flex-direction: column; gap: 12px; }
    .sponsors-lbl {
      font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700;
      letter-spacing: 0.16em; text-transform: uppercase; color: #8A7FA0;
    }
    .sponsors-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
    .sp-card {
      background: #1F1736; border: 1px solid #2F244D; border-radius: 16px;
      padding: 18px 22px; display: flex; flex-direction: column; gap: 6px;
    }
    .sp-top { display: flex; justify-content: space-between; align-items: center; }
    .sp-name { font-size: 19px; font-weight: 800; letter-spacing: -0.02em; color: #FAF8F5; }
    .sp-handle {
      font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700;
      color: #A78BFA; background: rgba(167, 139, 250, 0.10); padding: 4px 10px; border-radius: 9999px;
    }
    .sp-desc { font-size: 14px; color: #8A7FA0; line-height: 1.4; }
  </style></head><body>
    <div class="grid"></div>
    <div class="aura"></div>
    <div class="card">
      <div class="top">
        <div class="wordmark">${wordmarkDarkSvg}</div>
        <div class="status-pill"><span class="dot"></span>STREAM OFFLINE</div>
      </div>
      <div class="center">
        <div class="h1-line1">Currently offline.</div>
        <div class="h1-line2">See you on the next live session.</div>
        <p class="desc">Follow the channel on Kick for notifications whenever a calm build, deep dive, or stream goes live.</p>
      </div>
      <div class="sponsors-wrap">
        <div class="sponsors-lbl">SUPPORTED BY</div>
        <div class="sponsors-row">
          <div class="sp-card">
            <div class="sp-top"><span class="sp-name">SoWeBuild.in</span><span class="sp-handle">store.sowebuild.in</span></div>
            <div class="sp-desc">Web, Apps &amp; Custom Software · The Job Search Book</div>
          </div>
          <div class="sp-card">
            <div class="sp-top"><span class="sp-name">Progency</span><span class="sp-handle">IG @progency.in</span></div>
            <div class="sp-desc">Digital Marketing Agency</div>
          </div>
          <div class="sp-card">
            <div class="sp-top"><span class="sp-name">TheIndoCult</span><span class="sp-handle">IG @theindocult</span></div>
            <div class="sp-desc">New Channel · Follow on Instagram</div>
          </div>
        </div>
      </div>
      <div class="bottom">
        <span>KICK.COM/UNCOMPILED-OM</span>
        <span>@UNCOMPILED.OM</span>
      </div>
    </div>
  </body></html>`;
}

function kickPanelHtml(eyebrow, title, subtitle, monogramDarkSvg) {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
    ${FONT_IMPORT}
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      width: 640px; height: 160px; background: #140E24; color: #FAF8F5;
      font-family: 'Plus Jakarta Sans', sans-serif; overflow: hidden;
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 36px; position: relative;
      border: 1.5px solid #2F244D; border-radius: 20px;
    }
    .aura {
      position: absolute; top: -60px; right: -40px; width: 260px; height: 260px; border-radius: 50%;
      background: radial-gradient(circle, rgba(124, 58, 237, 0.24) 0%, transparent 70%);
    }
    .left { position: relative; z-index: 2; display: flex; flex-direction: column; gap: 6px; }
    .eyebrow {
      font-family: 'JetBrains Mono', monospace; font-size: 11px; font-weight: 700;
      letter-spacing: 0.14em; text-transform: uppercase; color: #A78BFA;
    }
    .title { font-size: 32px; font-weight: 800; letter-spacing: -0.03em; line-height: 1.05; color: #FAF8F5; }
    .sub {
      font-family: 'Instrument Serif', serif; font-style: italic; font-size: 22px; color: #CEB5FD;
    }
    .badge {
      position: relative; z-index: 2; width: 64px; height: 64px; border-radius: 16px;
      background: #1F1736; border: 1px solid #2F244D; padding: 10px;
      display: flex; align-items: center; justify-content: center;
    }
    .badge svg { width: 100%; height: 100%; }
  </style></head><body>
    <div class="aura"></div>
    <div class="left">
      <div class="eyebrow">${eyebrow}</div>
      <div class="title">${title}</div>
      <div class="sub">${subtitle}</div>
    </div>
    <div class="badge">${monogramDarkSvg}</div>
  </body></html>`;
}

/* ============================================================================
   4. MAIN BUILD PIPELINE
   ============================================================================ */

async function main() {
  console.log('Building uncompiled.om Brand Kit & Kick Assets...\n');

  const logoLightSvg = buildHorizontalWordmarkSvg('light');
  const logoDarkSvg = buildHorizontalWordmarkSvg('dark');
  const stackedLightSvg = buildStackedLockupSvg('light');
  const stackedDarkSvg = buildStackedLockupSvg('dark');
  const monogramLightSvg = buildMonogramSvg('light');
  const monogramDarkSvg = buildMonogramSvg('dark');
  const monogramBadgeSvg = buildBadgeSvg();
  const monogramMonoInkSvg = buildMonogramSvg('mono-ink');
  const monogramMonoWhiteSvg = buildMonogramSvg('mono-white');
  const iconSvg = buildIconSvg();

  const svgFiles = [
    ['uncompiled-logo-light.svg', logoLightSvg],
    ['uncompiled-logo-dark.svg', logoDarkSvg],
    ['uncompiled-logo-stacked.svg', stackedLightSvg],
    ['uncompiled-logo-stacked-dark.svg', stackedDarkSvg],
    ['uncompiled-monogram.svg', monogramLightSvg],
    ['uncompiled-monogram-dark.svg', monogramDarkSvg],
    ['uncompiled-monogram-badge.svg', monogramBadgeSvg],
    ['uncompiled-monogram-mono-ink.svg', monogramMonoInkSvg],
    ['uncompiled-monogram-mono-white.svg', monogramMonoWhiteSvg],
    ['uncompiled-icon.svg', iconSvg],
  ];

  for (const [name, content] of svgFiles) {
    fs.writeFileSync(path.join(LOGOS_DIR, name), content, 'utf8');
    console.log(`[SVG] logos/${name}`);
  }

  const chromePath = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ].find((p) => fs.existsSync(p));
  const browser = await puppeteer.launch({
    headless: 'new',
    ...(chromePath ? { executablePath: chromePath } : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--font-render-hinting=max'],
  });

  async function renderHtml(html, outPath, width, height, deviceScaleFactor = 1, omitBackground = false) {
    const page = await browser.newPage();
    await page.setViewport({ width, height, deviceScaleFactor });
    await page.setContent(html, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: outPath, type: 'png', omitBackground });
    await page.close();
    console.log(`[PNG] ${path.relative(ROOT, outPath).replace(/\\/g, '/')} (${width * deviceScaleFactor}x${height * deviceScaleFactor})`);
  }

  // Logos 4K transparent PNGs
  await renderHtml(wrapSvgHtml(logoLightSvg, 1920, 540), path.join(LOGOS_DIR, 'uncompiled-logo-light.png'), 1920, 540, 2, true);
  await renderHtml(wrapSvgHtml(logoDarkSvg, 1920, 540), path.join(LOGOS_DIR, 'uncompiled-logo-dark.png'), 1920, 540, 2, true);
  await renderHtml(wrapSvgHtml(monogramLightSvg, 1080, 1080), path.join(LOGOS_DIR, 'uncompiled-monogram.png'), 1080, 1080, 2, true);
  await renderHtml(wrapSvgHtml(iconSvg, 512, 512), path.join(LOGOS_DIR, 'uncompiled-icon.png'), 512, 512, 1, true);

  // Multi-size ICO (16, 32, 48)
  const icoPngs = [];
  for (const size of [16, 32, 48]) {
    const page = await browser.newPage();
    await page.setViewport({ width: size, height: size, deviceScaleFactor: 1 });
    await page.setContent(wrapSvgHtml(iconSvg, size, size), { waitUntil: 'load' });
    const buf = await page.screenshot({ type: 'png', omitBackground: true });
    await page.close();
    icoPngs.push({ size, buf });
  }
  fs.writeFileSync(path.join(LOGOS_DIR, 'uncompiled-favicon.ico'), buildIcoBuffer(icoPngs));
  console.log('[ICO] logos/uncompiled-favicon.ico (16/32/48px)');

  // Kick Avatars (2160x2160 4K + 180x180 Apple Touch Icon)
  await renderHtml(pfpHtml('light', monogramLightSvg, monogramDarkSvg, stackedLightSvg), path.join(AVATARS_DIR, 'kick-pfp-light.png'), 1080, 1080, 2, false);
  await renderHtml(pfpHtml('dark', monogramLightSvg, monogramDarkSvg, stackedLightSvg), path.join(AVATARS_DIR, 'kick-pfp-dark.png'), 1080, 1080, 2, false);
  await renderHtml(pfpHtml('wordmark', monogramLightSvg, monogramDarkSvg, stackedLightSvg), path.join(AVATARS_DIR, 'kick-pfp-wordmark.png'), 1080, 1080, 2, false);
  await renderHtml(wrapSvgHtml(iconSvg, 180, 180), path.join(AVATARS_DIR, 'apple-touch-icon.png'), 180, 180, 1, true);

  // Kick Channel Banner (2400x960) & Offline Screen (1920x1080)
  await renderHtml(kickBannerHtml(logoDarkSvg), path.join(BANNERS_DIR, 'kick-channel-banner.png'), 2400, 960, 1, false);
  await renderHtml(kickOfflineHtml(logoDarkSvg), path.join(BANNERS_DIR, 'kick-offline-1080p.png'), 1920, 1080, 1, false);

  // Kick About Panels (640x160)
  const panels = [
    ['kick-panel-about.png', 'CHANNEL', 'About uncompiled.om', 'Calm builds, games & live code.'],
    ['kick-panel-schedule.png', 'STREAMING', 'Schedule', 'Evening sessions · IST live.'],
    ['kick-panel-setup.png', 'WORKSPACE', 'Desk & Setup', 'Minimal tools, clean audio.'],
    ['kick-panel-links.png', 'CONNECT', 'Links & Socials', 'Follow @uncompiled.om'],
    ['kick-panel-sowebuild.png', 'PARTNER · STORE.SOWEBUILD.IN', 'SoWeBuild.in', 'Web, Apps & The Job Search Book'],
    ['kick-panel-progency.png', 'PARTNER · @PROGENCY.IN', 'Progency', 'Digital Marketing Agency'],
    ['kick-panel-theindocult.png', 'NEW CHANNEL · @THEINDOCULT', 'TheIndoCult', 'Follow the new channel on IG'],
  ];
  for (const [file, eyebrow, title, sub] of panels) {
    await renderHtml(kickPanelHtml(eyebrow, title, sub, monogramDarkSvg), path.join(BANNERS_DIR, file), 640, 160, 1, true);
  }

  await browser.close();
  console.log('\nuncompiled.om brand kit & Kick assets built successfully.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
