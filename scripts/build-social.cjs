const fs = require('fs');
const path = require('path');

const GLOBAL_NPM = process.env.APPDATA
  ? path.join(process.env.APPDATA, 'npm', 'node_modules')
  : 'C:\\Users\\om\\AppData\\Roaming\\npm\\node_modules';
if (!module.paths.includes(GLOBAL_NPM)) module.paths.push(GLOBAL_NPM);
const puppeteer = require('puppeteer');

function parseArgs() {
  const args = process.argv.slice(2);
  const out = { game: 'Hollow Knight', title: 'Late Night Session.' };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--game' && args[i + 1]) out.game = args[++i];
    else if (args[i] === '--title' && args[i + 1]) out.title = args[++i];
  }
  return out;
}

async function main() {
  const { game, title } = parseArgs();
  const outDir = path.resolve(__dirname, '../social/output');
  fs.mkdirSync(outDir, { recursive: true });

  const q = new URLSearchParams({ game, title }).toString();
  const targets = [
    {
      html: path.resolve(__dirname, '../social/vod-thumbnail.html'),
      png: path.join(outDir, 'vod-thumbnail-1280x720.png'),
      width: 1280,
      height: 720,
    },
    {
      html: path.resolve(__dirname, '../social/going-live-story.html'),
      png: path.join(outDir, 'going-live-story-1080x1920.png'),
      width: 1080,
      height: 1920,
    },
  ];

  const chromePath = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  ].find((p) => fs.existsSync(p));
  const browser = await puppeteer.launch({
    headless: 'new',
    ...(chromePath ? { executablePath: chromePath } : {}),
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  for (const t of targets) {
    const page = await browser.newPage();
    await page.setViewport({ width: t.width, height: t.height, deviceScaleFactor: 1 });
    await page.goto(`file:///${t.html.replace(/\\/g, '/')}?${q}`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: t.png, type: 'png' });
    await page.close();
    console.log(`[SOCIAL] ${path.basename(t.png)} (${t.width}x${t.height})`);
  }

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
