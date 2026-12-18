import { useRef, useState } from 'react';
import { education, jobs, profile, text } from './data.js';
import ScriptTitle from './ScriptTitle.jsx';
import { Icon } from './icons.jsx';
import { useInView, useMounted } from './fx.js';
import './styles/experience.css';

const two = (i) => String(i + 1).padStart(2, '0');

// The job and the schools as one timeline: a rail down the left with a dot per entry.
// The rail and dots are drawn in CSS and fill in from the top once the card scrolls into view
// (--s is each piece's place in that sequence).
function Timeline() {
  const total = jobs.length + education.length;
  let s = 0; // place in the fill sequence (rows and the heading between the two lists)
  let r = 0; // row number
  const row = ({ key, what, small, where, when, now }) => {
    const cls = ['xp-row', r === 0 && 'is-first', r === total - 1 && 'is-last', now && 'is-now'].filter(Boolean).join(' ');
    r += 1;
    return (
      <div key={key} className={cls} style={{ '--s': s++ }}>
        <dt><span className="xp-node" aria-hidden="true" /><span className="xp-what">{what}{small && <small>{small}</small>}</span></dt>
        <dd>{where}<span className="mono">{when}</span></dd>
      </div>
    );
  };
  const jobRows = jobs.map((j) => row({ key: j.key, what: j.role, small: j.note, where: j.company, when: j.when, now: /present|current|now/i.test(j.when) }));
  const mid = jobs.length > 0 && education.length > 0;
  const midS = mid ? s++ : 0;
  const eduRows = education.map((e) => row({ key: e.key, what: e.title, small: e.score, where: e.place, when: e.when }));
  return (
    <div className="xp-time">
      {jobs.length > 0 && (
        <>
          <h3>Experience</h3>
          <dl className="xp-rows">{jobRows}</dl>
        </>
      )}
      {education.length > 0 && (
        <>
          <h3 className={mid ? 'is-mid' : undefined} style={mid ? { '--s': midS } : undefined}>Education</h3>
          <dl className="xp-rows">{eduRows}</dl>
        </>
      )}
    </div>
  );
}

// A faint commit graph under the intro: decoration only.
function Graph() {
  return (
    <svg className="xp-graph" viewBox="0 0 200 300" fill="none" aria-hidden="true" focusable="false" data-parallax="-0.05">
      <path className="xp-g-line" pathLength="1" d="M6.5 8v342" />
      <path className="xp-g-line b" pathLength="1" d="M6.5 64c0 34 62 22 62 56v50c0 34-62 22-62 56" />
      <path className="xp-g-line c" pathLength="1" d="M68.5 142c0 30 58 20 58 50v30" />
      <g className="xp-g-nodes">
        <circle className="head" cx="6.5" cy="30" r="4.5" style={{ '--n': 0 }} />
        <circle cx="6.5" cy="64" r="4" style={{ '--n': 1 }} />
        <circle cx="68.5" cy="120" r="4" style={{ '--n': 2 }} />
        <circle cx="6.5" cy="146" r="4" style={{ '--n': 3 }} />
        <circle cx="68.5" cy="170" r="4" style={{ '--n': 4 }} />
        <circle cx="126.5" cy="222" r="4" style={{ '--n': 5 }} />
        <circle cx="6.5" cy="226" r="4" style={{ '--n': 6 }} />
        <circle cx="6.5" cy="282" r="4" style={{ '--n': 7 }} />
      </g>
    </svg>
  );
}

// The resume as a sheet of paper in a teal folder. It leans toward the pointer (data-tilt) with a glare.
function Resume() {
  const meta = [profile.resume.format, profile.resume.updated].filter(Boolean).join(' · ');
  return (
    <div className="resume-wrap" data-reveal>
      <a className="resume-card" href={profile.resume.href} target="_blank" rel="noopener" data-tilt="5">
        <span className="resume-desk">
          <span className="resume-sheet">
            {profile.resume.preview && <img src={profile.resume.preview} alt="" width="550" height="712" loading="lazy" decoding="async" />}
          </span>
        </span>
        <span className="resume-cap">
          <span className="resume-what"><b>Resume</b><small className="mono">{meta}</small></span>
          <span className="resume-go" aria-hidden="true"><Icon name="arrow" size={18} /></span>
        </span>
        <span className="resume-glare" aria-hidden="true" />
      </a>
    </div>
  );
}

// "What I shipped". The pre-built HTML has every group and every point, laid out as cards, and that is
// what a visitor without JavaScript sees. Once the page is running the same markup becomes a set of tabs:
// the headings down the left, one group at a time on the right.
function Shipped({ groups }) {
  const mounted = useMounted();
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(1);
  const tabs = useRef([]);
  const n = groups.length;

  const go = (to, way, focus) => {
    const next = ((to % n) + n) % n;
    if (next !== active) {
      setDir(way || (next > active ? 1 : -1));
      setActive(next);
    }
    if (focus) tabs.current[next]?.focus();
  };
  const onKey = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); go(active + 1, 1, true); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1, -1, true); }
    else if (e.key === 'Home') { e.preventDefault(); go(0, -1, true); }
    else if (e.key === 'End') { e.preventDefault(); go(n - 1, 1, true); }
  };
  const prev = groups[(active - 1 + n) % n];
  const next = groups[(active + 1) % n];

  return (
    <div className={`ship${mounted ? ' is-tabs' : ''}`} style={{ '--active': active, '--n': n, '--dir': dir }}>
      <div className="ship-side">
        <span className="ship-ind" aria-hidden="true" />
        <div
          className="ship-nav" data-reveal-stagger onKeyDown={mounted ? onKey : undefined}
          {...(mounted ? { role: 'tablist', 'aria-label': text.experience.shipped || 'What I shipped', 'aria-orientation': 'vertical' } : {})}
        >
          {groups.map((g, i) => (
            <button
              key={g.key} type="button" className={`ship-tab${i === active ? ' is-active' : ''}`}
              ref={(el) => { tabs.current[i] = el; }} onClick={() => go(i)}
              {...(mounted ? { role: 'tab', id: `ship-tab-${g.key}`, 'aria-selected': i === active, 'aria-controls': `ship-panel-${g.key}`, tabIndex: i === active ? 0 : -1 } : {})}
            >
              <span className="ship-num mono" aria-hidden="true">{two(i)}</span>
              <span className="ship-name">{g.heading}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="ship-frame" data-reveal data-spot>
        <span className="spot-glow" aria-hidden="true" />
        <span className="ship-ghost" aria-hidden="true" key={active}>{two(active)}</span>
        <div className="ship-panels">
          {groups.map((g, i) => (
            <article
              key={g.key} className={`ship-panel${i === active ? ' is-active' : ''}`}
              {...(mounted ? { role: 'tabpanel', id: `ship-panel-${g.key}`, 'aria-labelledby': `ship-tab-${g.key}`, tabIndex: i === active ? 0 : undefined } : {})}
            >
              <header>
                <span className="ship-num mono" aria-hidden="true">{two(i)}</span>
                {g.heading && <h4>{g.heading}</h4>}
              </header>
              <ul className="ship-points">{g.points.map((p, k) => <li key={p} style={{ '--i': k }}>{p}</li>)}</ul>
            </article>
          ))}
        </div>
        <div className="ship-foot">
          <span className="ship-bar" aria-hidden="true"><span /></span>
          <button type="button" className="ship-arrow" aria-label={`Previous: ${prev.heading}`} onClick={() => go(active - 1, -1)}><Icon name="up" size={18} /></button>
          <button type="button" className="ship-arrow" aria-label={`Next: ${next.heading}`} onClick={() => go(active + 1, 1)}><Icon name="down" size={18} /></button>
        </div>
      </div>
    </div>
  );
}

export default function Experience() {
  const t = text.experience;
  const shipped = jobs.flatMap((j) => j.groups.map((g) => ({ ...g, key: `${j.key}-${g.key}` })));
  const ref = useRef(null);
  const live = useInView(ref, { margin: '80px' }); // the one endless loop here (the pulse on the current job) only runs on screen
  return (
    <section className={`sec xp-sec${live ? ' is-live' : ''}`} id="experience" aria-labelledby="experience-title" ref={ref}>
      <div className="wrap">
        <ScriptTitle text={t.title || 'Experience & Education'} id="experience-title" className="center" />
        <div className="xp">
          <div className="xp-side" data-reveal>
            {t.intro && <p className="xp-intro">{t.intro}</p>}
            <Graph />
          </div>
          <div className="card xp-card" data-reveal data-spot>
            <span className="spot-glow" aria-hidden="true" />
            <Timeline />
          </div>
          <Resume />
        </div>

        {shipped.length > 0 && (
          <>
            <h3 className="shipped-title" data-reveal>{t.shipped || 'What I shipped'}</h3>
            <Shipped groups={shipped} />
          </>
        )}
      </div>
    </section>
  );
}
