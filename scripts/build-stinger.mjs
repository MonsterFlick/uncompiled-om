/**
 * uncompiled.om — 60fps Alpha-Transparent VP9 OBS Stinger Exporter
 * Renders 72 transparent PNG frames via Puppeteer + encodes via ffmpeg (yuva420p).
 */

import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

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

const STINGER_HTML = path.join(ROOT, 'obs-overlays', 'stinger.html');
const OUT_WEBM = path.join(ROOT, 'obs-overlays', 'stinger-transition.webm');
const FRAMES_DIR = path.join(ROOT, 'obs-overlays', '.stinger-frames');

const FPS = 60;
const DURATION_SEC = 1.2;
const TOTAL_FRAMES = Math.round(FPS * DURATION_SEC);

async function main() {
  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  fs.mkdirSync(FRAMES_DIR, { recursive: true });

  console.log(`Rendering ${TOTAL_FRAMES} transparent stinger frames (1920x1080 @ ${FPS}fps)...`);

  const chromePath = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ].find((p) => fs.existsSync(p));
  const browser = await puppeteer.launch({
    headless: 'new',
    ...(chromePath ? { executablePath: chromePath } : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await page.goto('file:///' + STINGER_HTML.replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);

  for (let i = 0; i < TOTAL_FRAMES; i++) {
    const t = (i / (TOTAL_FRAMES - 1)) * DURATION_SEC;
    await page.evaluate((sec) => window.__seekStinger(sec), t);
    const framePath = path.join(FRAMES_DIR, `frame_${String(i).padStart(4, '0')}.png`);
    await page.screenshot({ path: framePath, type: 'png', omitBackground: true });
  }

  await browser.close();
  console.log('Encoding alpha-transparent VP9 WebM via ffmpeg...');

  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-framerate', String(FPS),
      '-i', path.join(FRAMES_DIR, 'frame_%04d.png'),
      '-c:v', 'libvpx-vp9',
      '-pix_fmt', 'yuva420p',
      '-b:v', '2M',
      '-auto-alt-ref', '0',
      OUT_WEBM,
    ],
    { stdio: 'inherit' }
  );

  fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
  console.log(`\n[DONE] ${OUT_WEBM} (Set Transition Point = 550 ms in OBS Studio)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
