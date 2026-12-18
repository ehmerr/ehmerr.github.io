// Smoke test: `npm run check`
// 1. Server-renders the app (exactly what tools/prerender.mjs puts in dist/index.html) and checks every section is there.
// 2. Loads that HTML into jsdom (a simulated browser), runs index.html's <head> script and src/main.jsx,
//    which takes the HTML over in place (hydration), like the live site. Any mismatch between the
//    pre-built HTML and the first browser render is reported by React and fails the test.
// 3. Uses the page like a visitor: filters the work, opens and closes a project, opens the menu, clicks the links.
// Pass --reduced to simulate prefers-reduced-motion.
import { JSDOM } from 'jsdom';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { viteServer, renderApp } from './render.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const REDUCED = process.argv.includes('--reduced');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = false;
const fail = (m) => { failed = true; console.log('✕ ' + m); };
const ok = (m) => console.log('✓ ' + m);
const check = (cond, good, bad) => (cond ? ok(good) : fail(bad));

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', { url: 'http://localhost/', pretendToBeVisual: true, runScripts: 'outside-only' });
const w = dom.window;
const errors = [];
w.addEventListener('error', (e) => errors.push('window error: ' + (e.error?.stack || e.message)));
const origErr = console.error;
console.error = (...a) => errors.push('console.error: ' + a.map(String).join(' ').slice(0, 500));

// IntersectionObserver that reports everything as visible right away.
// Like the real thing, it stops reporting after unobserve()/disconnect().
class FakeIO {
  constructor(cb) { this.cb = cb; this.els = new Set(); }
  observe(el) {
    this.els.add(el);
    setTimeout(() => { if (this.els.has(el)) this.cb([{ isIntersecting: true, target: el }], this); }, 0);
  }
  unobserve(el) { this.els.delete(el); }
  disconnect() { this.els.clear(); }
}
w.IntersectionObserver = FakeIO;
// Browser globals are installed only after the server render below, which (like tools/prerender.mjs) runs in plain Node.
const installBrowserGlobals = () => {
  for (const k of ['window', 'document', 'navigator', 'HTMLElement', 'Node', 'Element', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame', 'localStorage', 'sessionStorage', 'KeyboardEvent', 'MouseEvent', 'Event', 'MutationObserver']) {
    try { Object.defineProperty(globalThis, k, { value: w[k], configurable: true, writable: true }); } catch { /* read-only */ }
  }
  globalThis.IntersectionObserver = FakeIO;
};
// Simulate a desktop browser: precise pointer, optional reduced motion.
w.matchMedia = (q) => ({
  matches: /reduce/.test(q) ? REDUCED : /pointer: fine|hover: hover/.test(q),
  media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {},
});
w.HTMLElement.prototype.scrollIntoView = function () {};
w.scrollTo = () => {};

const server = await viteServer(root);
const $ = (s) => w.document.querySelector(s);
const $$ = (s) => [...w.document.querySelectorAll(s)];
const click = (el, what = '') => { if (!el) throw new Error('missing element to click: ' + what); el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true })); };
const key = (k) => w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
const waitFor = async (cond, ms = 6000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (cond()) return true; await sleep(50); } return cond(); };
const escHtml = (t) => String(t).replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

try {
  // ---------- 1. server render (plain Node, no window) ----------
  const html = await renderApp(server);
  // Re-evaluate every app module with the browser globals in place, as a real browser would.
  server.moduleGraph.invalidateAll();
  installBrowserGlobals();
  const content = (await server.ssrLoadModule('/src/data/content.js')).default;
  const SECTIONS = ['about', 'services', 'work', 'experience', 'contact'];
  const want = [
    content.site.name, content.site.tagline, content.site.summary,
    ...SECTIONS.map((s) => content.sections[s].title),
    ...content.services.map((s) => s.title),
    ...content.projects.map((p) => p.title),
    ...content.experience.flatMap((j) => j.groups.flatMap((g) => g.points)),
    ...content.education.map((e) => e.title),
  ];
  const missing = want.filter((t) => !html.includes(escHtml(t)));
  missing.length ? fail('server render is missing: ' + missing.join(' | ')) : ok(`server render has all ${want.length} headings and lines from content.yaml`);
  const ids = ['top', ...SECTIONS].filter((i) => !html.includes(`id="${i}"`));
  ids.length ? fail('missing section ids: ' + ids.join(', ')) : ok('all section ids present');
  check(html.includes('--:--:--'), 'clock is blank in the pre-built HTML', 'pre-built HTML has a real time in it (would mismatch in the browser)');
  for (const f of [content.resume.file, content.resume.preview, 'og.png', 'favicon.svg']) {
    check(existsSync(resolve(root, 'public', String(f))), `public/${f} exists`, `public/${f} is missing`);
  }

  // ---------- 2. take over the pre-built HTML, like the live site ----------
  $('#root').innerHTML = html;
  const head = readFileSync(resolve(root, 'index.html'), 'utf8').match(/<script>([\s\S]*?)<\/script>/);
  if (!head) throw new Error('index.html has no inline <head> script');
  w.eval(head[1]);
  const cls = w.document.documentElement.classList;
  check(REDUCED ? !cls.contains('js-motion') : cls.contains('js-motion'),
    `head script set ${REDUCED ? 'no motion class (reduced motion)' : 'js-motion'}`, 'head script classes wrong: ' + cls.value);
  // Stand-in for GoatCounter, to check which events the site reports.
  const counted = [];
  w.goatcounter = { count: (o) => counted.push(o.path) };
  // jsdom can't follow links; stop it trying (the site's own click listeners still run).
  w.addEventListener('click', (e) => { if (e.target.closest?.('a[href]')) e.preventDefault(); }, true);
  const prebuilt = $('#root').firstElementChild;
  await server.ssrLoadModule('/src/main.jsx'); // hydrateRoot under StrictMode (mounts every effect twice in dev)
  await waitFor(() => /\d\d:\d\d:\d\d/.test($('.hero time')?.textContent || ''));
  const hydErr = errors.filter((e) => /hydrat|did not match|server rendered|client rendering/i.test(e));
  hydErr.length || $('#root').firstElementChild !== prebuilt
    ? fail('hydration failed: React redrew the page instead of taking over the pre-built HTML')
    : ok('pre-built HTML taken over in place (no hydration mismatches)');
  check(/\d\d:\d\d:\d\d/.test($('.hero time')?.textContent || ''), 'clock started in the browser', 'clock never started: ' + $('.hero time')?.textContent);

  // ---------- 3. use it ----------
  const revealSel = '[data-reveal], [data-reveal-stagger]';
  await waitFor(() => $$(revealSel).every((n) => n.classList.contains('in')));
  const notIn = $$(revealSel).filter((n) => !n.classList.contains('in'));
  notIn.length ? fail(`${notIn.length} reveal elements never got .in`) : ok(`all ${$$(revealSel).length} reveal elements revealed`);

  const pill = $$('.pill a');
  check(pill.length === SECTIONS.length + 1 && $$('.pill a[aria-current]').length === 1,
    `section pill has ${pill.length} links, one marked current`, `section pill wrong: ${pill.length} links, ${$$('.pill a[aria-current]').length} current`);
  check(pill.every((a) => $(a.getAttribute('href'))), 'every pill link points at a section', 'a pill link points nowhere');
  const anchors = $$('a[href^="#"]').filter((a) => !$(a.getAttribute('href')));
  check(!anchors.length, 'every in-page link has a target', 'in-page links with no target: ' + anchors.map((a) => a.getAttribute('href')).join(', '));

  // Mobile menu
  const menuBtn = $('.menu-btn');
  click(menuBtn, 'menu button');
  await waitFor(() => !$('#mobile-menu').hidden);
  const opened = !$('#mobile-menu').hidden && menuBtn.getAttribute('aria-expanded') === 'true';
  key('Escape');
  await waitFor(() => $('#mobile-menu').hidden);
  check(opened && $('#mobile-menu').hidden, 'menu opens and Escape closes it', 'menu did not open/close');

  // Work filter
  const total = content.projects.length;
  check($$('.tile').length === total, `${total} projects shown`, `expected ${total} project tiles, found ${$$('.tile').length}`);
  const cat = content.projects[0].category;
  const inCat = content.projects.filter((p) => p.category === cat).length;
  click($$('.filters button').find((b) => b.textContent === cat), 'filter ' + cat);
  await waitFor(() => $$('.tile').length === inCat);
  const filtered = $$('.tile').length;
  click($$('.filters button')[0], 'filter all');
  await waitFor(() => $$('.tile').length === total);
  check(filtered === inCat && $$('.tile').length === total, `filter "${cat}" shows ${inCat}, "All" shows ${total}`, `filter wrong: ${filtered} for ${cat}, ${$$('.tile').length} for all`);

  // Project pop-up: opens, takes focus, closes three ways, gives focus back
  const tile = $$('.tile')[0];
  tile.focus();
  click(tile, 'first project');
  await waitFor(() => $('[role="dialog"]'));
  const dlg = $('[role="dialog"]');
  check(dlg && dlg.textContent.includes(content.projects[0].title) && content.projects[0].points.every((p) => dlg.textContent.includes(p)),
    'project pop-up shows its title and points', 'project pop-up missing or incomplete');
  check(w.document.activeElement === $('.modal-close') && cls.contains('modal-open'), 'pop-up takes focus and locks scrolling', 'pop-up did not take focus / lock scrolling');
  key('Escape');
  await waitFor(() => !$('[role="dialog"]'));
  check(!$('[role="dialog"]') && w.document.activeElement === tile && !cls.contains('modal-open'), 'Escape closes it and focus returns to the tile', 'Escape did not close the pop-up cleanly');
  click($$('.tile')[1], 'second project');
  await waitFor(() => $('[role="dialog"]'));
  click($('.modal-close'), 'close button');
  await waitFor(() => !$('[role="dialog"]'));
  click($$('.tile')[2], 'third project');
  await waitFor(() => $('.modal'));
  click($('.modal'), 'backdrop');
  await waitFor(() => !$('[role="dialog"]'));
  check(!$('[role="dialog"]'), 'close button and backdrop close it too', 'pop-up still open');

  // Links and visitor stats
  click($('a[href$=".pdf"]'), 'resume link');
  click($('a[href^="mailto:"]'), 'email link');
  if (content.contact.phone) click($('a[href^="tel:"]'), 'phone link');
  click($('a[href*="linkedin.com"]'), 'LinkedIn link');
  click($('a[href*="github.com"]'), 'GitHub link');
  const slug = (v) => String(v).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const wantEvents = ['click-resume', 'click-email', 'click-linkedin', 'click-github', ...content.projects.slice(0, 3).map((p) => `project-${slug(p.title)}`)];
  if (content.contact.phone) wantEvents.push('click-phone');
  const missingEv = wantEvents.filter((e) => !counted.includes(e));
  missingEv.length ? fail('analytics events missing: ' + missingEv.join(', ')) : ok(`analytics: ${counted.length} events reported (${wantEvents.join(', ')})`);
  check(counted.length === new Set(counted).size, 'each event reported once', 'duplicate analytics events: ' + counted.join(', '));

  if (REDUCED) check(!cls.contains('js-motion'), 'reduced motion: nothing starts hidden', 'motion still on under reduced motion');
} catch (e) {
  errors.push('TEST: ' + (e.stack || e));
} finally {
  console.error = origErr;
  if (errors.length) { failed = true; console.log(`\nERRORS (${errors.length}):\n` + [...new Set(errors)].slice(0, 12).join('\n')); }
  else console.log('\nno runtime errors' + (REDUCED ? ' (reduced motion)' : ''));
  await server.close();
  process.exit(failed ? 1 : 0);
}
