import { useEffect, useRef, useState } from 'react';
import { profile, sections, text } from './data.js';
import ScriptTitle from './ScriptTitle.jsx';
import { GithubIcon, Icon, LinkedinIcon } from './icons.jsx';
import Monogram from './Monogram.jsx';
import { motionOn, useInView, useMounted } from './fx.js';
import './styles/contact.css';

// Puts text on the clipboard. Tries the modern way first, then the old one (for http:// pages and older browsers).
async function copyText(value) {
  try {
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(value); return true; }
  } catch { /* not allowed here: try the old way */ }
  try {
    const back = document.activeElement;
    const ta = document.createElement('textarea');
    ta.value = value;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    back?.focus?.({ preventScroll: true });
    return ok;
  } catch { return false; }
}

// The small round button in the corner of the email and phone cards. It only exists once JavaScript is
// running (it can't work without it), so the pre-built HTML and the first browser render both leave it out.
function CopyButton({ value, what, say }) {
  const [state, setState] = useState('idle'); // idle, done or failed
  const timer = useRef(0);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; clearTimeout(timer.current); };
  }, []);
  const onClick = async () => {
    const ok = await copyText(value);
    if (!alive.current) return;
    setState(ok ? 'done' : 'failed');
    say(ok ? `${what} copied` : `Could not copy. ${what}: ${value}`);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 2200);
  };
  const tip = state === 'done' ? 'Copied' : state === 'failed' ? 'Copy failed' : 'Copy';
  return (
    <button type="button" className={`contact-copy is-${state}`} onClick={onClick} aria-label={`Copy ${what.toLowerCase()}`}>
      <span className="contact-copy-tip" aria-hidden="true">{tip}</span>
      <svg className="contact-copy-a" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <rect x="9" y="9" width="11" height="11" rx="2.5" />
        <path d="M5.5 15H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v.5" />
      </svg>
      <svg className="contact-copy-b" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path pathLength="1" d="m5 12.5 4.5 4.5L19 7.5" />
      </svg>
    </button>
  );
}

export function Contact() {
  const t = text.contact;
  const ref = useRef(null);
  // The slow loops only run while the section is on screen. This is a data attribute, not a class,
  // so React never rewrites the class list that the pointer helpers add to.
  const live = useInView(ref, { margin: '160px' });
  const mounted = useMounted();
  const [said, setSaid] = useState('');
  const sayTimer = useRef(0);
  useEffect(() => () => clearTimeout(sayTimer.current), []);
  // Screen readers hear this through the live region below. It is cleared afterwards so the same words are read out next time too.
  const say = (msg) => {
    setSaid(msg);
    clearTimeout(sayTimer.current);
    sayTimer.current = setTimeout(() => setSaid(''), 3000);
  };

  const cards = [
    profile.email && { key: 'email', icon: 'mail', label: 'Email', value: profile.email, href: `mailto:${profile.email}`, copy: 'Email address' },
    profile.phone && { key: 'phone', icon: 'phone', label: 'Phone', value: profile.phone, href: profile.phoneHref, copy: 'Phone number' },
    (profile.location || profile.city) && { key: 'place', icon: 'pin', label: 'Based in', value: profile.location || profile.city },
  ].filter(Boolean);

  const floor = <div className="contact-floor"><div className="contact-floor-plane"><div className="contact-floor-grid" /></div></div>;

  return (
    <section ref={ref} className="sec contact" id="contact" aria-labelledby="contact-title" data-spot data-live={live ? '' : undefined}>
      {/* Decoration only: a glow behind the title and a grid floor running off to the horizon.
          The second, brighter floor is only visible in a circle around the pointer. */}
      <div className="contact-backdrop" aria-hidden="true">
        <div className="contact-glow" data-parallax="0.06" />
        <div className="contact-horizon" />
        {floor}
        <div className="contact-lit">{floor}</div>
      </div>
      <div className="wrap">
        <ScriptTitle text={t.title || 'Get in Touch'} id="contact-title" />
        {t.intro && <p className="lede" data-reveal>{t.intro}</p>}
        <ul className="contact-cards" data-reveal-stagger>
          {cards.map((c) => (
            <li key={c.key}>
              <div className="contact-tilt" data-tilt="5">
                <div className="contact-card" data-spot>
                  <span className="contact-ring" aria-hidden="true" />
                  <span className="contact-face" aria-hidden="true" />
                  <span className="spot-glow" aria-hidden="true" />
                  <span className={`contact-icon is-${c.icon}`} aria-hidden="true"><Icon name={c.icon} size={22} /></span>
                  <span className="contact-text">
                    <span className="contact-label mono">{c.label}</span>
                    {c.href
                      ? <a className="contact-value" href={c.href}>{c.value}</a>
                      : <span className="contact-value">{c.value}</span>}
                  </span>
                  {c.copy && mounted && <CopyButton value={c.value} what={c.copy} say={say} />}
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="contact-ctas" data-reveal>
          {profile.email && (
            <a className="btn btn-teal contact-cta" href={`mailto:${profile.email}`} data-magnetic>
              Email me<Icon name="arrow" size={18} />
            </a>
          )}
          <a className="btn btn-white contact-cta is-down" href={profile.resume.href} target="_blank" rel="noopener" data-magnetic>
            <Icon name="down" size={18} />Download resume
          </a>
        </div>
        <p className="sr" role="status" aria-live="polite">{said}</p>
      </div>
    </section>
  );
}

export function Footer() {
  const ref = useRef(null);
  const live = useInView(ref);
  const [launching, setLaunching] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  // "Back to top": the arrow takes off as the page starts to scroll away.
  const launch = () => {
    if (!motionOn()) return;
    setLaunching(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLaunching(false), 900);
  };

  const links = [
    profile.linkedin && { label: 'LinkedIn', href: profile.linkedin, Icon: LinkedinIcon },
    profile.github && { label: 'GitHub', href: profile.github, Icon: GithubIcon },
  ].filter(Boolean);
  // A link that leaves the page: its little arrow shows on hover.
  const out = (label) => (
    <>
      <span className="footer-link-text">{label}</span>
      <span className="footer-link-out" aria-hidden="true"><Icon name="arrow" size={14} /></span>
    </>
  );

  return (
    <footer ref={ref} className="footer" data-live={live ? '' : undefined}>
      <div className="footer-line" aria-hidden="true" />
      <div className="wrap footer-cols" data-reveal-stagger>
        <div className="footer-brand">
          <a className="footer-logo" href="#top" aria-label="Back to top"><Monogram /></a>
          <p className="footer-role">{profile.role} at {profile.company}.</p>
          {profile.available && (
            <p className="footer-status mono"><span className="footer-dot" aria-hidden="true" />{profile.available}</p>
          )}
          <ul className="footer-socials">
            {links.map(({ label, href, Icon: I }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noopener me" aria-label={label}>
                  <I size={18} /><span className="footer-social-fill" aria-hidden="true"><I size={18} /></span>
                </a>
              </li>
            ))}
            {profile.email && (
              <li>
                <a href={`mailto:${profile.email}`} aria-label="Email">
                  <Icon name="mail" size={18} /><span className="footer-social-fill" aria-hidden="true"><Icon name="mail" size={18} /></span>
                </a>
              </li>
            )}
          </ul>
        </div>
        <nav aria-labelledby="footer-nav-label">
          <p className="footer-label mono" id="footer-nav-label">Explore</p>
          <ul>
            {sections.map((s) => (
              <li key={s.id}>
                <a className="footer-link" href={`#${s.id}`}>
                  <span className="footer-num mono" aria-hidden="true">{s.num}</span>
                  <span className="footer-link-text">{s.id === 'top' ? 'Home' : s.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="footer-label mono" id="footer-out-label">Elsewhere</p>
          <ul aria-labelledby="footer-out-label">
            <li><a className="footer-link" href={profile.resume.href} target="_blank" rel="noopener">{out('Resume (PDF)')}</a></li>
            {links.map((l) => <li key={l.label}><a className="footer-link" href={l.href} target="_blank" rel="noopener">{out(l.label)}</a></li>)}
            {profile.email && <li><a className="footer-link" href={`mailto:${profile.email}`}>{out('Email')}</a></li>}
          </ul>
        </div>
        <div className="footer-end">
          <a className={`footer-top${launching ? ' is-launching' : ''}`} href="#top" onClick={launch}>
            <span>Back to top</span>
            <span className="footer-top-orb" aria-hidden="true">
              <span className="footer-top-arrow"><Icon name="up" size={18} /></span>
              <span className="footer-top-fill"><span className="footer-top-arrow"><Icon name="up" size={18} /></span></span>
            </span>
          </a>
          {text.footer?.line && <p className="footer-note mono">{text.footer.line}<span className="footer-caret" aria-hidden="true" /></p>}
        </div>
      </div>
    </footer>
  );
}
