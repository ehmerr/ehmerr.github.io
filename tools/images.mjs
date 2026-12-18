// npm run images: regenerates the two pictures in public/ from content.yaml and the resume PDF.
//   og.png               the 1200×630 card shown when the site is shared (LinkedIn, WhatsApp, Slack…)
//   resume-preview.webp  page 1 of the resume, shown in the Resume section
// Run it after changing the resume PDF or your headline. Needs Playwright's Chromium and
// `sudo apt-get install -y poppler-utils webp` (for pdftoppm and cwebp).
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';
import { parse } from 'yaml';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const c = parse(readFileSync(resolve(root, 'content.yaml'), 'utf8'));
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const font = (pkg, file) => `data:font/woff2;base64,${readFileSync(resolve(root, 'node_modules', pkg, 'files', file)).toString('base64')}`;

// ---------- og.png ----------
function card() {
  const s = c.site;
  const url = new URL(c.seo?.url || 'https://ehmerr.github.io/').host;
  const tools = (c.about?.stack || []).map((t) => t.name).slice(0, 6); // one row
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: LB; font-weight: 400; src: url(${font('@fontsource/lobster', 'lobster-latin-400-normal.woff2')}) format('woff2'); }
@font-face { font-family: FT; font-weight: 300 900; src: url(${font('@fontsource-variable/figtree', 'figtree-latin-wght-normal.woff2')}) format('woff2'); }
@font-face { font-family: JB; font-weight: 100 800; src: url(${font('@fontsource-variable/jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2')}) format('woff2'); }
* { box-sizing: border-box; margin: 0; }
html, body { width: 1200px; height: 630px; }
body { position: relative; overflow: hidden; background: #020b0d; color: #f2f7f8; font-family: FT, sans-serif; padding: 64px 80px; }
/* the five-column grid lines and the beam of light from the site's hero */
body::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(90deg, transparent 0 239px, rgba(255,255,255,.07) 239px 240px); }
body::after { content: ''; position: absolute; top: -40px; right: 120px; width: 620px; height: 720px;
  background: linear-gradient(180deg, rgba(150,240,248,.5), rgba(47,211,223,.12) 50%, transparent 88%);
  clip-path: polygon(44% 0, 56% 0, 100% 100%, 0 100%); filter: blur(30px); }
.in { position: relative; z-index: 1; height: 100%; display: flex; flex-direction: column; }
.role { font: 500 22px JB, monospace; color: #2fd3df; letter-spacing: .14em; text-transform: uppercase; }
h1 { font: 400 132px/1.05 LB, cursive; margin-top: 18px; text-shadow: 0 14px 50px rgba(0,0,0,.6); }
.tag { margin-top: 20px; font-size: 31px; line-height: 1.35; color: #dce9eb; max-width: 880px; }
.foot { margin-top: auto; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
.tools { display: flex; flex-wrap: wrap; gap: 10px; max-width: 820px; }
.tools span { font: 500 17px JB, monospace; color: #dce9eb; border: 1px solid rgba(255,255,255,.14); background: rgba(4,23,26,.9); border-radius: 9px; padding: 7px 12px; }
.url { font: 700 20px FT, sans-serif; color: #031417; white-space: nowrap; padding: 10px 18px; border-radius: 9px;
  background: linear-gradient(180deg, #4fe3ee, #17b2be 55%, #0e909b); box-shadow: 0 10px 30px rgba(47,211,223,.3); }
</style></head><body><div class="in">
  <p class="role">${esc(s.role)} · ${esc(s.company)}</p>
  <h1>${esc(s.name)}</h1>
  <p class="tag">${esc(s.tagline)}</p>
  <div class="foot">
    <div class="tools">${tools.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
    <p class="url">${esc(url)}</p>
  </div>
</div></body></html>`;
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(card(), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(root, 'public/og.png') });
  console.log('✓ public/og.png');
} finally {
  await browser.close();
}

// ---------- resume-preview.webp ----------
const pdf = resolve(root, 'public', c.resume?.file || 'Ahmar-Rahmani-Resume.pdf');
const tmp = mkdtempSync(join(tmpdir(), 'resume-'));
try {
  execFileSync('pdftoppm', ['-png', '-f', '1', '-l', '1', '-singlefile', '-scale-to-x', '1100', '-scale-to-y', '-1', pdf, join(tmp, 'p1')]);
  execFileSync('cwebp', ['-quiet', '-q', '82', join(tmp, 'p1.png'), '-o', resolve(root, 'public', c.resume?.preview || 'resume-preview.webp')]);
  const png = readFileSync(join(tmp, 'p1.png'));
  const w = png.readUInt32BE(16);
  const h = png.readUInt32BE(20);
  console.log(`✓ public/${c.resume?.preview || 'resume-preview.webp'} (${w}×${h})`);
} catch (e) {
  console.log(`✕ resume preview: ${e.code === 'ENOENT' ? 'pdftoppm/cwebp not found; run: sudo apt-get install -y poppler-utils webp' : e.message}`);
  process.exitCode = 1;
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
