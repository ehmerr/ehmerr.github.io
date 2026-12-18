import { useRef } from 'react';
import { jobs, profile, stack, text } from './data.js';
import ScriptTitle from './ScriptTitle.jsx';
import TechMarquee from './TechMarquee.jsx';
import { BrandIcon } from './icons.jsx';
import { CountUp, useInView, useMounted } from './fx.js';
import './styles/about.css';

// Tool names as they may be written in a sentence: "Kubernetes (GKE)" is known as both Kubernetes and GKE.
const TOOLS = [...stack.map((s) => s.name), ...(jobs[0]?.tags || [])]
  .flatMap((name) => { const m = name.match(/^(.*?)\s*\((.+)\)\s*$/); return m ? [m[1], m[2]] : [name]; })
  .filter((name) => name.length > 1);

// Splits a sentence into text and <mark>tool name</mark> pieces. Only whole names spelled exactly as in
// content.yaml count. Returns null when there is nothing to mark, so the caller can print the plain sentence.
function markTools(sentence, names) {
  const list = [...new Set(names)].sort((a, b) => b.length - a.length);
  if (!sentence || !list.length) return null;
  const re = new RegExp(list.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
  const inWord = (ch) => !!ch && /[A-Za-z0-9]/.test(ch);
  const out = [];
  let last = 0;
  let found = 0;
  for (let m = re.exec(sentence); m; m = re.exec(sentence)) {
    const end = m.index + m[0].length;
    if (inWord(sentence[m.index - 1]) || inWord(sentence[end])) continue; // part of a longer word
    if (m.index > last) out.push(sentence.slice(last, m.index));
    out.push(<mark key={m.index} style={{ '--m': found++ }}>{m[0]}</mark>);
    last = end;
  }
  if (!found) return null;
  if (last < sentence.length) out.push(sentence.slice(last));
  return out;
}

// A small drawing in the corner of each number card. They are shapes, not charts: only the ring (for a
// percentage) and the dots (for a count up to ten) take their size from the number beside them.
function Accent({ kind, value }) {
  const n = parseFloat(String(value).replace(/[^\d.]/g, '')) || 0;
  if (kind === 'ring') {
    const pct = String(value).includes('%') ? Math.max(4, Math.min(100, n)) : 72;
    return (
      <svg className="ab-ring" viewBox="0 0 56 56" width="56" height="56" focusable="false">
        <circle className="ab-ring-track" cx="28" cy="28" r="23" />
        <circle className="ab-ring-arc" cx="28" cy="28" r="23" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - pct} />
      </svg>
    );
  }
  if (kind === 'dots') {
    const lit = n >= 1 && n <= 10 ? Math.round(n) : 10;
    return (
      <svg className="ab-dots" viewBox="0 0 56 20" width="56" height="20" focusable="false">
        {Array.from({ length: 10 }, (_, k) => (
          <rect key={k} className={k < lit ? 'on' : undefined} x={(k % 5) * 12} y={k < 5 ? 0 : 12} width="8" height="8" rx="2.5" style={{ '--k': k }} />
        ))}
      </svg>
    );
  }
  if (kind === 'spark') {
    const line = 'M2 25 C9 25 10 16 17 16 S25 21 32 14 S41 5 48 9 S57 6 62 4';
    return (
      <svg className="ab-spark" viewBox="0 0 64 30" width="64" height="30" focusable="false">
        <path className="ab-spark-area" d={`${line} V30 H2 Z`} />
        <path className="ab-spark-line" d={line} pathLength="1" strokeDasharray="1" />
        <circle className="ab-spark-dot" cx="62" cy="4" r="2.6" />
      </svg>
    );
  }
  return <span className="ab-ping"><i /><i /><b /></span>;
}

export default function About() {
  const bento = useRef(null);
  const mounted = useMounted();
  const inView = useInView(bento, { margin: '120px' });

  const stats = (jobs[0]?.stats || []).slice(0, 4);
  // A percentage gets the ring; the others take turns with the remaining shapes.
  const spare = ['dots', 'spark', 'ping'];
  let turn = 0;
  const kinds = stats.map((s) => (s.value.includes('%') ? 'ring' : spare[turn++ % spare.length]));

  const whoami = [
    ['role', profile.role],
    ['company', profile.company],
    ['focus', profile.track],
    ['based in', profile.location || profile.city],
    ['open to', profile.openTo && `${profile.openTo} roles`],
    ['where', profile.openWhere],
  ].filter(([, v]) => v);
  const host = [profile.first, profile.company].map((v) => v.toLowerCase().replace(/[^a-z0-9]+/g, '')).filter(Boolean).join('@');
  const summary = markTools(profile.summary, TOOLS);

  return (
    <>
      <TechMarquee />
      <section className="sec" id="about" aria-labelledby="about-title">
        <div className="wrap">
          <ScriptTitle text={text.about.title || 'About Me'} id="about-title" className="center" />
          {/* "ab-rest" pauses the looping touches while the cards are off screen. */}
          <div className={`bento${mounted && !inView ? ' ab-rest' : ''}`} ref={bento}>
            <div className="card stack-card" data-reveal data-spot>
              <span className="spot-glow" aria-hidden="true" />
              <h3>{text.about.stackTitle || 'Skills & Tech Stack'}</h3>
              <ul className="stack-grid">
                {stack.map((s, i) => (
                  <li key={s.name} className="stack-tile" style={{ '--i': i }}>
                    <span className="stack-ico"><BrandIcon name={s.icon} label={s.name} size={32} /></span>
                    <span className="stack-name">{s.name}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card who-card" data-reveal data-spot>
              <span className="spot-glow" aria-hidden="true" />
              {profile.photo ? <img src={profile.photo} alt="" width="640" height="360" /> : (
                <div className="term">
                  <div className="term-bar mono" aria-hidden="true">
                    <span className="term-dots"><i /><i /><i /></span>
                    <b>{host}: ~</b>
                  </div>
                  <div className="term-body">
                    <p className="term-line mono"><span className="prompt" aria-hidden="true">$</span> <span className="term-cmd">whoami</span></p>
                    <dl>
                      {whoami.map(([k, v], i) => (
                        <div key={k} className="term-row" style={{ '--i': i }}>
                          <dt className="mono">{k}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="term-line term-end mono" style={{ '--i': whoami.length }} aria-hidden="true">
                      <span className="prompt">$</span> <span className="caret" />
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="card summary-card" data-reveal data-spot>
              <span className="spot-glow" aria-hidden="true" />
              <span className="summary-sheen" aria-hidden="true" />
              {summary ? (
                // The plain sentence is what screen readers and search engines get; the copy with highlights is decoration.
                <p><span className="sr">{profile.summary}</span><span aria-hidden="true">{summary}</span></p>
              ) : <p>{profile.summary}</p>}
            </div>

            <ul className="stat-list" data-reveal-stagger>
              {stats.map((s, i) => (
                <li key={s.label} className="stat-item">
                  <div className="card stat-card" data-spot>
                    <span className="spot-glow" aria-hidden="true" />
                    <span className="stat-value mono"><CountUp value={s.value} /></span>
                    <span className="stat-label">{s.label}</span>
                    <span className="stat-accent" aria-hidden="true"><Accent kind={kinds[i]} value={s.value} /></span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
