// A band of tools that drifts between the hero and About: two rows moving in opposite directions.
// Row one is the About stack plus the tags of the current job; row two is every other tool named in a
// project. Nothing here is typed by hand: it all comes from content.yaml, with duplicates removed.
// The motion is CSS only. Without JavaScript (or with reduced motion) both rows wrap and sit still.
import { useRef } from 'react';
import { jobs, projects, stack, text } from './data.js';
import { BrandIcon } from './icons.jsx';
import { useInView, useMounted } from './fx.js';
import './styles/TechMarquee.css';

const norm = (v) => String(v).toLowerCase().replace(/[^a-z0-9]+/g, '');
// "Kubernetes (GKE)" counts as both Kubernetes and GKE when looking for duplicates.
const aliases = (name) => {
  const m = String(name).match(/^(.*?)\s*\((.+)\)\s*$/);
  return (m ? [m[1], m[2]] : [name]).map(norm).filter(Boolean);
};
// True when icons.jsx has a logo under this name (it draws initials otherwise).
const hasLogo = (name) => {
  try { return BrandIcon({ name, size: 1 })?.type === 'svg'; } catch { return false; }
};

function build() {
  const seen = new Set();
  const take = (list) => list.filter((item) => {
    const keys = aliases(item.name);
    const fresh = keys.length > 0 && !keys.some((k) => seen.has(k));
    keys.forEach((k) => seen.add(k));
    return fresh;
  });
  const core = take([...stack, ...(jobs[0]?.tags || []).map((name) => ({ name }))])
    .map((item) => ({ name: item.name, icon: [item.icon, norm(item.name)].find((n) => n && hasLogo(n)) || '' }));
  const more = take(projects.flatMap((p) => p.stack).map((name) => ({ name })));
  // Too few project tools for a row of their own: share the main list between the two rows instead.
  if (more.length < 6) {
    const half = Math.ceil(core.length / 2);
    return [{ items: core.slice(0, half) }, { items: core.slice(half) }];
  }
  return [{ items: core }, { items: more, plain: true }];
}

const ROWS = build();
// Each row is written twice so the loop has no seam; only the first copy is read out.
const COPIES = [0, 1];

function Row({ items, plain, back, label }) {
  if (!items.length) return null;
  return (
    <div className={`tm-row ${plain ? 'tm-plain' : 'tm-chips'}${back ? ' tm-back' : ''}`}>
      <div className="tm-track">
        {COPIES.map((copy) => (
          <ul className="tm-set" key={copy} aria-label={copy ? undefined : label} aria-hidden={copy ? 'true' : undefined}>
            {items.map((t) => (plain ? (
              <li key={t.name} className="tm-word">{t.name}</li>
            ) : (
              <li key={t.name} className="tm-chip">
                {t.icon ? <BrandIcon name={t.icon} label={t.name} size={20} /> : <span className="tm-gem" aria-hidden="true" />}
                <span>{t.name}</span>
              </li>
            )))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export default function TechMarquee() {
  const ref = useRef(null);
  const mounted = useMounted();
  const inView = useInView(ref, { margin: '160px' });
  if (!ROWS[0].items.length) return null;
  // useReveal adds its class to the outer element, so React must never rewrite that className:
  // the "resting" class (pauses the loop while the band is off screen) goes on the inner one.
  return (
    <div className="tm" data-reveal data-scroll-progress>
      <div className={`tm-rows${mounted && !inView ? ' tm-rest' : ''}`} ref={ref}>
        <Row {...ROWS[0]} label={text.about.stackTitle || 'Tech stack'} />
        <Row {...ROWS[1]} back />
      </div>
    </div>
  );
}
