import { useEffect, useRef, useState } from 'react';
import { services, text } from './data.js';
import { CountUp } from './fx.js';
import ScriptTitle from './ScriptTitle.jsx';
import ServicesIcon from './ServicesIcon.jsx';
import './styles/services.css';

// Bezier length by sampling: good enough to know where along the line each node sits.
function cubicLength(p0, c1, c2, p1) {
  let len = 0;
  let [px, py] = p0;
  for (let k = 1; k <= 24; k += 1) {
    const t = k / 24;
    const u = 1 - t;
    const x = u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p1[0];
    const y = u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p1[1];
    len += Math.hypot(x - px, y - py);
    px = x; py = y;
  }
  return len;
}

// Where an element's centre sits inside `root`, from layout offsets (ignores reveal, tilt and hover transforms).
function centreIn(el, root) {
  let x = el.offsetWidth / 2;
  let y = el.offsetHeight / 2;
  let n = el;
  while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  return n === root ? [x, y] : null;
}

// Staggered teal cards, each with its description in the next column (alternating sides),
// linked by a teal line that draws itself as the list scrolls through the screen.
export default function Services() {
  const wrapRef = useRef(null);
  const [geo, setGeo] = useState(null); // measured after mount, so the server HTML and first render match

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;
    let raf = 0;
    const measure = () => {
      raf = 0;
      const pts = [...wrap.querySelectorAll('.svc-node')].map((n) => centreIn(n, wrap));
      if (pts.length < 2 || pts.some((p) => !p)) return;
      let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      const lens = [0];
      for (let i = 1; i < pts.length; i += 1) {
        const a = pts[i - 1];
        const b = pts[i];
        if (Math.abs(b[0] - a[0]) < 2) {
          d += `L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
          lens.push(lens[i - 1] + Math.abs(b[1] - a[1]));
        } else {
          // A soft S between two cards: leaves and arrives level, so it meets each card edge square on.
          const mx = (a[0] + b[0]) / 2;
          const c1 = [mx, a[1]];
          const c2 = [mx, b[1]];
          d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
          lens.push(lens[i - 1] + cubicLength(a, c1, c2, b));
        }
      }
      const total = lens[lens.length - 1] || 1;
      const w = wrap.offsetWidth;
      const h = wrap.offsetHeight;
      // fx.js gives --p = (vh - top) / (h + vh / 2). Each node should light as it passes ~62% down the screen.
      const vh = window.innerHeight || 800;
      const pAt = (y) => (vh * 0.38 + y) / (h + vh * 0.5);
      const p0 = pAt(pts[0][1]);
      const span = Math.max(0.05, pAt(pts[pts.length - 1][1]) - p0);
      setGeo({ w, h, d, at: lens.map((l) => +(l / total).toFixed(4)), p0: +p0.toFixed(4), span: +span.toFixed(4) });
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(measure); };
    schedule();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    ro?.observe(wrap);
    window.addEventListener('resize', schedule, { passive: true });
    document.fonts?.ready?.then(schedule);
    return () => { cancelAnimationFrame(raf); ro?.disconnect(); window.removeEventListener('resize', schedule); };
  }, []);

  const last = Math.max(1, services.length - 1);
  return (
    <section className="sec" id="services" aria-labelledby="services-title">
      <div className="wrap">
        <ScriptTitle text={text.services.title || 'What I Do'} id="services-title" className="center" />
        <div
          ref={wrapRef}
          className={`svc-wrap${geo ? ' is-ready' : ''}`}
          data-scroll-progress
          style={geo ? { '--p0': geo.p0, '--pspan': geo.span } : undefined}
        >
          <svg
            className="svc-line"
            aria-hidden="true"
            focusable="false"
            width={geo ? geo.w : 0}
            height={geo ? geo.h : 0}
            viewBox={geo ? `0 0 ${geo.w} ${geo.h}` : '0 0 1 1'}
          >
            {geo && (
              <>
                <path className="svc-line-track" d={geo.d} />
                <path className="svc-line-glow" d={geo.d} pathLength="1" />
                <path className="svc-line-draw" d={geo.d} pathLength="1" />
              </>
            )}
          </svg>
          <ol className="services">
            {services.map((s, i) => (
              <li key={s.num} className={`service ${i % 2 ? 'right' : 'left'}`} data-reveal>
                <div className="svc-slot">
                  <span className="svc-ghost" data-parallax="0.08" aria-hidden="true">{s.num}</span>
                  <span className="svc-node" aria-hidden="true" style={{ '--at': geo ? geo.at[i] : +(i / last).toFixed(4) }}>
                    <span className="svc-node-lit" />
                  </span>
                  <div className="service-card" data-tilt="5" data-spot>
                    <span className="spot-glow" aria-hidden="true" />
                    <span className="svc-glare" aria-hidden="true" />
                    <ServicesIcon index={i} />
                    <div className="service-top">
                      <span className="service-num mono">{s.num}</span>
                      <h3>{s.title}</h3>
                    </div>
                    <p className="service-stat"><b><CountUp value={s.value} /></b><span>{s.label}</span></p>
                  </div>
                </div>
                <p className="service-text">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
