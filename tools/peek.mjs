// node tools/peek.mjs: a quick look at one part of the page while `npm run dev` is running.
// Saves a screenshot of what a visitor would see, so a change can be checked without opening a browser.
//
//   node tools/peek.mjs --id work                       the Work section on a desktop screen → shots/peek-work-desktop.png
//   node tools/peek.mjs --id top --view phone           views: desktop (1440×900), laptop (1280×720), phone (390×844)
//   node tools/peek.mjs --id about --hover ".stat-card" move the mouse onto the first match before the picture
//   node tools/peek.mjs --id work --click ".tile"       click the first match (e.g. open a project)
//   node tools/peek.mjs --id top --mouse 900,300        put the mouse at x,y in the window
//   node tools/peek.mjs --id services --dy 300          scroll a further 300px after reaching the section
//   node tools/peek.mjs --id top --frames 4 --every 350 several pictures in a row, to see something move
//   node tools/peek.mjs --id contact --reduced          as a visitor who asked for reduced motion
//   node tools/peek.mjs --full                          the whole page in one tall picture
//   --wait 1500   how long to let things settle (ms)     --out file.png   where to save
//   --url http://localhost:5173/   the address of the running site (default: $PEEK_URL or http://localhost:5199/)
// Prints any error the browser logged. Needs Playwright's Chromium: `npx playwright install chromium`.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const VIEWS = {
  desktop: { viewport: { width: 1440, height: 900 } },
  laptop: { viewport: { width: 1280, height: 720 } },
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
};

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const opt = (name, fallback) => { const i = argv.indexOf(`--${name}`); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : fallback; };

const id = opt('id', 'top');
const view = opt('view', 'desktop');
if (!VIEWS[view]) { console.error(`unknown --view ${view}; use desktop, laptop or phone`); process.exit(2); }
const url = opt('url', process.env.PEEK_URL || 'http://localhost:5199/');
const wait = Number(opt('wait', 1500));
const frames = Math.max(1, Number(opt('frames', 1)));
const every = Number(opt('every', 350));
const out = resolve(opt('out', resolve(root, 'shots', `peek-${flag('full') ? 'full' : id}-${view}.png`)));
mkdirSync(dirname(out), { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const problems = [];
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ ...VIEWS[view], ...(flag('reduced') ? { reducedMotion: 'reduce' } : {}) });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 15000 });
  } catch (e) {
    console.error(`could not open ${url}: is the dev server running? (${e.message.split('\n')[0]})`);
    process.exit(2);
  }
  await page.waitForSelector('#root > *', { timeout: 15000 });
  await sleep(500);

  if (flag('full')) {
    // Walk down the page first so everything that reveals on scroll has been seen.
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 600) { await page.evaluate((v) => window.scrollTo(0, v), y); await sleep(120); }
    await page.evaluate(() => window.scrollTo(0, 0));
    await sleep(wait);
    await page.screenshot({ path: out, fullPage: true });
    console.log(out);
  } else {
    const found = await page.evaluate((sid) => {
      const el = document.getElementById(sid);
      if (!el) return false;
      el.scrollIntoView({ block: 'start', behavior: 'instant' });
      return true;
    }, id);
    if (!found) { console.error(`no element with id="${id}" on the page`); process.exit(2); }
    const dy = Number(opt('dy', 0));
    if (dy) await page.evaluate((v) => window.scrollBy({ top: v, behavior: 'instant' }), dy);
    await sleep(300);
    const mouse = opt('mouse', '');
    if (mouse) { const [x, y] = mouse.split(',').map(Number); await page.mouse.move(x - 40, y - 40); await page.mouse.move(x, y, { steps: 6 }); }
    const hover = opt('hover', '');
    if (hover) await page.locator(hover).first().hover({ timeout: 5000 });
    const click = opt('click', '');
    if (click) await page.locator(click).first().click({ timeout: 5000 });
    if (frames === 1) {
      await sleep(wait);
      await page.screenshot({ path: out });
      console.log(out);
    } else {
      for (let i = 1; i <= frames; i++) {
        await sleep(i === 1 ? Math.min(wait, every) : every);
        const file = out.replace(/\.png$/, `-${i}.png`);
        await page.screenshot({ path: file });
        console.log(file);
      }
    }
  }
} finally {
  await browser.close();
}
console.log(problems.length ? `\nbrowser errors (${problems.length}):\n${[...new Set(problems)].join('\n')}` : '\nno browser errors');
process.exit(problems.length ? 1 : 0);
