import { useEffect, useRef, useState } from 'react';
import { profile, sections } from './data.js';
import HeroScene from './HeroScene.jsx';
import { useHeroFx } from './HeroFx.js';
import Monogram from './Monogram.jsx';
import ScriptTitle from './ScriptTitle.jsx';
import { Icon } from './icons.jsx';
import './styles/hero.css';

const NAV = sections.filter((s) => ['about', 'work', 'experience', 'contact'].includes(s.id));

// Ticks in the browser only; the pre-built page shows dashes so the first render matches it.
function Clock() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  let label = '--:--:--';
  if (now) {
    try {
      label = new Intl.DateTimeFormat('en-GB', { timeZone: profile.timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now);
    } catch { /* unknown time zone: keep the dashes */ }
  }
  return <time className="mono">{label}</time>;
}

export default function Hero() {
  const [open, setOpen] = useState(false);
  const heroRef = useRef(null);
  const stageRef = useRef(null);
  const off = useHeroFx(heroRef, stageRef);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={off ? 'hero is-off' : 'hero'} id="top" ref={heroRef}>
      <div className="hero-stage" ref={stageRef} aria-hidden="true">
        <div className="hs-layer hero-beam" />
        <HeroScene />
      </div>
      <nav className="topnav wrap" aria-label="Main">
        <ul className="topnav-links">
          {NAV.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>)}
        </ul>
        <a className="topnav-logo" href="#top" aria-label={`${profile.name}, back to top`}><Monogram /></a>
        <div className="topnav-end">
          <a className="btn btn-teal btn-sm" href={profile.resume.href} target="_blank" rel="noopener">
            <Icon name="file" size={16} />{profile.buttons.resume}
          </a>
          <button type="button" className="menu-btn" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen((o) => !o)}>
            <Icon name={open ? 'close' : 'menu'} /><span className="sr">Menu</span>
          </button>
        </div>
        <ul className="mobile-menu" id="mobile-menu" hidden={!open}>
          {NAV.map((s) => <li key={s.id}><a href={`#${s.id}`} onClick={() => setOpen(false)}>{s.label}</a></li>)}
        </ul>
      </nav>

      <div className="hero-body wrap">
        <div className="hero-head">
          <p className="hero-role mono">{profile.role}<span aria-hidden="true"> · </span>{profile.company}</p>
          <ScriptTitle as="h1" text={profile.name} className="hero-name" reveal={false} />
        </div>
        <div className="hero-foot">
          <div className="hero-intro">
            <p>{profile.tagline}</p>
            <div className="hero-ctas">
              <a className="btn btn-teal" href="#contact" data-magnetic>{profile.buttons.contact}</a>
              <a className="btn btn-white" href="#work" data-magnetic>{profile.buttons.work}</a>
            </div>
          </div>
          <aside className="hero-card-wrap" aria-label="Status">
            <div className="hero-card" data-tilt="6">
              <span className="hero-card-glare" aria-hidden="true" />
              {profile.photo ? <img src={profile.photo} alt={profile.name} width="520" height="320" /> : (
                <div className="status">
                  <div className="status-bar mono"><span /><span /><span /><b>{profile.first.toLowerCase()}@prod</b></div>
                  <p className="mono status-line"><span className="ok">●</span> {profile.available}</p>
                  <dl className="status-grid">
                    <div><dt>role</dt><dd>{profile.track}</dd></div>
                    <div><dt>based in</dt><dd>{profile.city}</dd></div>
                    <div><dt>cloud</dt><dd>Google Cloud</dd></div>
                    <div><dt>local time</dt><dd><Clock /></dd></div>
                  </dl>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
      <a className="scroll-cue" href="#about" aria-label="Scroll to About"><Icon name="down" size={18} /></a>
    </header>
  );
}
