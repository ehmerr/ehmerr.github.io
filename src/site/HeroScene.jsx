import { useId } from 'react';

// The hero background: a wall of monitors on a desk under a beam of light, split into layers that sit at
// different depths (far wall, near monitors, desk and floor, dust in the beam). Hero.jsx eases --hx/--hy on the
// stage as the mouse moves and hero.css shifts each layer by its own --depth, so the scene has parallax.
// Everything that moves loops in CSS (hero.css, "Living monitor wall") and pauses while the hero is off screen.
// All positions and timings come from an index, so the page as built and the first browser render match.

const f1 = (n) => n.toFixed(1);

// One monitor: frame, screen, a chart that scrolls sideways (drawn two periods wide so it loops seamlessly),
// bars that breathe, two status lights on the bezel and a faint flicker over the glass.
function Monitor({ uid, m, x, y, w, h, tilt = 0, seed }) {
  const P = w - 28; // one period of the chart = the width of the chart area
  const N = 10; // points per period
  const pts = Array.from({ length: N * 2 + 1 }, (_, i) => {
    const a = (i / N) * Math.PI * 2;
    const v = 0.5 + Math.sin(a * 2 + seed) * 0.26 + Math.sin(a * 3 + seed * 2.1) * 0.14;
    return `${f1(x + 14 + (i * P) / N)},${f1(y + h * 0.36 + v * h * 0.4)}`;
  });
  const line = pts.join(' ');
  const base = f1(y + h - 6);
  const area = `${line} ${f1(x + 14 + 2 * P)},${base} ${f1(x + 14)},${base}`;
  const clip = `${uid}c${m}`;
  return (
    <g className="hs-mon" style={{ '--m': m }}>
      <g transform={tilt ? `rotate(${tilt} ${x + w / 2} ${y + h / 2})` : undefined}>
        <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx="10" fill="#021013" stroke="#2fd3df" strokeOpacity=".18" />
        <rect x={x} y={y} width={w} height={h} rx="5" fill={`url(#${uid}scr)`} />
        <clipPath id={clip}><rect x={x + 8} y={y + 4} width={w - 16} height={h - 8} /></clipPath>
        {[0.25, 0.5, 0.75].map((g) => <path key={g} d={`M${x + 10} ${f1(y + h * g + 8)}H${x + w - 10}`} stroke="#2fd3df" strokeOpacity=".08" />)}
        <g clipPath={`url(#${clip})`}>
          <g className="hs-chart" style={{ '--k': `${11 + ((m * 3) % 7)}s` }}>
            <polygon points={area} fill="#2fd3df" fillOpacity=".07" />
            <polyline points={line} fill="none" stroke="#2fd3df" strokeWidth="2" strokeOpacity=".85" strokeLinejoin="round" />
          </g>
        </g>
        <rect x={x + 12} y={y + 12} width={f1(w * 0.3)} height="8" rx="3" fill="#2fd3df" fillOpacity=".35" />
        <rect x={f1(x + 12 + w * 0.34)} y={y + 12} width={f1(w * 0.16)} height="8" rx="3" fill="#e6f6f7" fillOpacity=".15" />
        {[0, 1, 2, 3].map((i) => {
          const bh = 12 + ((i * 7 + seed * 3) % 5) * 5;
          return (
            <rect key={i} className="hs-bar" x={x + w - 18 - i * 12} y={y + h - 10 - bh} width="7" height={bh} fill="#4ade80" fillOpacity=".45"
              style={{ '--k': `${2.6 + ((i + m) % 4) * 0.7}s`, '--d': `${-((i * 1.3 + m * 0.7) % 3).toFixed(2)}s` }} />
          );
        })}
        <rect className="hs-flick" x={x} y={y} width={w} height={h} rx="5" fill="#c8fbff" opacity="0"
          style={{ '--k': `${7 + ((m * 2.3) % 5).toFixed(1)}s`, '--d': `${-((m * 1.9) % 6).toFixed(1)}s` }} />
        {[0, 1].map((j) => (
          <circle key={j} className="hs-led" cx={x + w - 2 - j * 8} cy={y + h + 3} r="1.6" fill={j ? '#2fd3df' : '#4ade80'}
            style={{ '--k': `${2.2 + ((m * 5 + j * 3) % 7) * 0.45}s`, '--d': `${-((m * 1.7 + j * 0.9) % 4).toFixed(2)}s` }} />
        ))}
      </g>
    </g>
  );
}

// A few motes of dust drifting up through the beam. The cone is narrow at the top and wide at the bottom,
// so each mote's sideways position is scaled by how far down the beam it starts.
const MOTES = Array.from({ length: 14 }, (_, i) => {
  const t = 0.16 + ((i * 0.381966 + 0.13) % 1) * 0.62; // how far down the beam (0 top, 1 bottom)
  const s = ((i * 0.618034 + 0.2) % 1) * 2 - 1; // -1 left edge .. 1 right edge
  const half = 6 + 44 * t; // half-width of the cone at that height, in % of the box
  return {
    '--x': `${(50 + s * half * 0.78).toFixed(2)}%`,
    '--y': `${(t * 100).toFixed(2)}%`,
    '--s': `${(1.4 + (i % 3) * 0.6).toFixed(1)}px`,
    '--o': (0.35 + ((i * 0.27) % 0.5)).toFixed(2),
    '--dx': `${(((i * 7) % 11) - 5) * 3}px`,
    '--k': `${(11 + ((i * 2.7) % 8)).toFixed(1)}s`,
    '--d': `${-((i * 1.9) % 12).toFixed(1)}s`,
  };
});

export default function HeroScene() {
  const uid = `h${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const svg = (cls, children) => (
    <svg className={`hs-layer ${cls}`} viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" focusable="false">{children}</svg>
  );
  return (
    <>
      <div className="hero-scene">
        {svg('hs-far', (
          <>
            <defs>
              <linearGradient id={`${uid}scr`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#0a3b40" />
                <stop offset="1" stopColor="#04191c" />
              </linearGradient>
              <radialGradient id={`${uid}floor`} cx=".5" cy=".5" r=".5">
                <stop offset="0" stopColor="#2fd3df" stopOpacity=".22" />
                <stop offset="1" stopColor="#2fd3df" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g className="hs-far-side">
              <Monitor uid={uid} m={1} x={352} y={214} w={128} h={76} tilt={-3} seed={5} />
              <Monitor uid={uid} m={2} x={720} y={214} w={128} h={76} tilt={3} seed={6} />
            </g>
            <Monitor uid={uid} m={0} x={500} y={196} w={200} h={120} seed={2} />
          </>
        ))}
        {svg('hs-near', (
          <>
            <Monitor uid={uid} m={3} x={380} y={300} w={200} h={120} tilt={-4} seed={1} />
            <Monitor uid={uid} m={4} x={620} y={300} w={200} h={120} tilt={4} seed={3} />
            <Monitor uid={uid} m={5} x={282} y={330} w={92} h={120} tilt={-8} seed={4} />
            <Monitor uid={uid} m={6} x={826} y={330} w={92} h={120} tilt={8} seed={7} />
          </>
        ))}
        {svg('hs-desk', (
          <>
            <ellipse className="hs-floor" cx="600" cy="560" rx="420" ry="80" fill={`url(#${uid}floor)`} />
            <path d="M300 470h600l-22 14H322Z" fill="#031417" stroke="#2fd3df" strokeOpacity=".15" />
            <path className="hs-desk-glow" d="M470 471h260" stroke="#bff8fc" strokeOpacity=".35" strokeWidth="1.2" strokeLinecap="round" />
          </>
        ))}
      </div>
      <div className="hs-layer hs-dust">
        {MOTES.map((style, i) => <span key={i} style={style} />)}
      </div>
    </>
  );
}
