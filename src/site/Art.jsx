// Pictures drawn in SVG for each project (content.yaml › projects › art).
// No photos: everything here is shapes, so it stays sharp and tiny.
//
// What the labels say: plain names (LCP, Dataform, vLLM…) and figures that are written in content.yaml
// (79%, 49 → 10 vCPU, 13 dashboards, 50+ alerts, 15-minute links, about 3 GiB, about 150 docs).
// Nothing here is a made-up measurement; where a picture needs "data", it uses bars, rings and lines with no numbers.
//
// Motion is CSS only (styles/work.css › "Project pictures"). Classes used here:
//   art-far / art-near   layers that shift a little against each other when the tile leans toward the pointer
//   art-flow             dashes that travel along a line          art-pulse   a spark that runs along a path (needs pathLength="100")
//   art-draw / art-ring  a line or a ring that draws itself once  art-rise    a bar that grows once
//   art-breathe, art-bob, art-ping, art-load, art-done, art-sweep, art-type   small loops
// The loops run only while the picture is on screen. With JavaScript off or reduced motion, every picture is complete and still.
import { useId } from 'react';

const PALETTE = {
  ota: ['#2fd3df', '#7c6cff'],
  metrics: ['#2fd3df', '#4ade80'],
  vitals: ['#fbbf24', '#2fd3df'],
  data: ['#60a5fa', '#2fd3df'],
  cost: ['#a3e635', '#2fd3df'],
  ai: ['#c084fc', '#76b900'],
};

const W = 400;
const H = 280;
const INK = '#031417';
const SOFT = '#e6f6f7';
const MUTED = '#9fb2b5';
const mono = (fontSize = 11, fontWeight = 500) => ({ fontFamily: 'var(--font-mono)', fontSize, fontWeight });
const vars = (o) => o; // CSS custom properties for the motion classes, e.g. vars({ '--d': '1.2s' })

function Frame({ uid, c1, c2, glow = [300, 60], children }) {
  // The backdrop is drawn 20 units past every edge so it can shift under the pointer without showing a gap.
  const full = { x: -20, y: -20, width: W + 40, height: H + 40 };
  return (
    <>
      <defs>
        <linearGradient id={`${uid}bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#07292e" />
          <stop offset="1" stopColor="#010708" />
        </linearGradient>
        <radialGradient id={`${uid}glow`} gradientUnits="userSpaceOnUse" cx={glow[0]} cy={glow[1]} r="300">
          <stop offset="0" stopColor={c1} stopOpacity=".42" />
          <stop offset=".45" stopColor={c2} stopOpacity=".12" />
          <stop offset="1" stopColor={c2} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}halo`}>
          <stop offset="0" stopColor={c1} stopOpacity=".5" />
          <stop offset="1" stopColor={c1} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}fill`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c1} stopOpacity=".45" />
          <stop offset="1" stopColor={c1} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}sheen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".08" />
          <stop offset=".55" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}vig`} cx=".5" cy=".5" r=".78">
          <stop offset=".6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".5" />
        </radialGradient>
        <pattern id={`${uid}grid`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0v20" fill="none" stroke="#fff" strokeOpacity=".05" />
        </pattern>
      </defs>
      <g className="art-far">
        <rect {...full} fill={`url(#${uid}bg)`} />
        <rect {...full} fill={`url(#${uid}grid)`} />
        <rect {...full} fill={`url(#${uid}glow)`} className="art-breathe" style={vars({ '--lo': 0.62, '--t': '7s' })} />
      </g>
      {children}
      <rect width={W} height={H} fill={`url(#${uid}vig)`} />
    </>
  );
}

// A dark glass panel: the base of every card, window and chip in these pictures.
const Panel = ({ x, y, w, h, r = 10, o = 0.86, line = 0.1 }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={INK} fillOpacity={o} stroke="#fff" strokeOpacity={line} />
);

// A dashed connection with a spark that runs along it.
function Wire({ d, color, delay = '0s', sparkOnly = false }) {
  return (
    <>
      {!sparkOnly && <path d={d} fill="none" stroke={color} strokeOpacity=".5" strokeWidth="1.5" strokeDasharray="3 7" className="art-flow" />}
      <path d={d} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" pathLength="100" className="art-pulse" style={vars({ '--d': delay })} />
    </>
  );
}

// OTA Update Server: storage in the cloud → a signed, short-lived link → the phone. The dashboard sits behind IAP.
function Ota({ uid, c1, c2 }) {
  const link = 'M286 128C286 164 268 172 243 172';
  return (
    <Frame uid={uid} c1={c1} c2={c2} glow={[290, 80]}>
      <circle cx="282" cy="94" r="70" fill={`url(#${uid}halo)`} className="art-breathe" />
      <g className="art-bob">
        <path d="M250 92a26 26 0 0 1 50-10 22 22 0 0 1 8 43h-62a18 18 0 0 1 4-33Z" fill={c1} fillOpacity=".14" stroke={c1} strokeWidth="2" />
        <text x="279" y="112" textAnchor="middle" fill={SOFT} style={mono(13, 600)}>R2</text>
      </g>
      <Wire d={link} color={c1} />
      <path d="M251 165l-9 7 9 7" fill="none" stroke={c1} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

      <rect x="128" y="44" width="104" height="196" rx="18" fill={INK} stroke={SOFT} strokeOpacity=".7" strokeWidth="2" />
      <rect x="129" y="45" width="102" height="194" rx="17" fill={`url(#${uid}sheen)`} />
      <rect x="162" y="54" width="36" height="6" rx="3" fill={SOFT} fillOpacity=".22" />
      <circle cx="180" cy="102" r="17" fill={c1} fillOpacity=".1" stroke={c1} strokeOpacity=".55" />
      <path d="M180 93v17M173 104l7 7 7-7" fill="none" stroke={c1} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <text x="180" y="146" textAnchor="middle" fill={SOFT} style={mono(13, 600)}>update</text>
      <rect x="146" y="158" width="68" height="6" rx="3" fill="#fff" fillOpacity=".1" />
      <rect x="146" y="158" width="68" height="6" rx="3" fill={c1} className="art-load" />
      <text x="180" y="185" textAnchor="middle" fill={MUTED} style={mono(9.5)}>signed · 15 min</text>
      <g className="art-done" fill="none" stroke={c1} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="180" cy="206" r="8.5" fill={c1} fillOpacity=".16" strokeOpacity=".8" />
        <path d="M176 206l3 3 5.5-6" strokeWidth="1.8" />
      </g>
      <rect x="164" y="229" width="32" height="3" rx="1.5" fill={SOFT} fillOpacity=".3" />

      <g className="art-near">
        <Panel x={22} y={92} w={86} h={60} r={9} />
        <path d="M22 108h86" stroke="#fff" strokeOpacity=".08" />
        <circle cx="33" cy="100" r="2" fill={SOFT} fillOpacity=".3" />
        <circle cx="41" cy="100" r="2" fill={SOFT} fillOpacity=".3" />
        <rect x="33" y="119" width="50" height="5" rx="2.5" fill={SOFT} fillOpacity=".2" />
        <rect x="33" y="131" width="32" height="5" rx="2.5" fill={c2} fillOpacity=".75" />
        <rect x="22" y="164" width="72" height="26" rx="13" fill={c2} fillOpacity=".2" stroke={c2} strokeOpacity=".7" />
        <g fill="none" stroke={SOFT} strokeWidth="1.6" strokeLinecap="round">
          <rect x="34" y="174.5" width="11" height="9" rx="2" />
          <path d="M36.5 174.5v-3a3 3 0 0 1 6 0v3" />
        </g>
        <text x="53" y="181.5" fill={SOFT} style={mono(11, 600)}>IAP</text>
      </g>
    </Frame>
  );
}

// Observability Stack: dashboards and alerts (both counts are in content.yaml), sampled traces, and a live chart.
function Metrics({ uid, c1, c2 }) {
  const line = 'M36 222L68 210L98 215L130 188L160 196L192 166L222 176L254 140L284 152L314 124L340 134L364 114';
  const cards = [[24, 'dashboards', '13', c1], [148, 'alerts', '50+', c2]];
  const traces = [9, 17, 8, 21, 12, 23, 15, 8];
  return (
    <Frame uid={uid} c1={c1} c2={c2} glow={[330, 80]}>
      <Panel x={24} y={96} w={352} h={160} r={12} o={0.72} line={0.09} />
      <path d="M36 136H364M36 176H364M36 216H364" stroke="#fff" strokeOpacity=".05" />
      <path d="M36 128H364" stroke="#f87171" strokeOpacity=".5" strokeDasharray="4 6" />
      <path d={`${line}L364 246L36 246Z`} fill={`url(#${uid}fill)`} />
      <path d="M36 238L84 234L130 236L180 228L230 232L282 222L330 226L364 218" fill="none" stroke={c2} strokeOpacity=".8" strokeWidth="1.6" strokeLinejoin="round" />
      <path d={line} fill="none" stroke={c1} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" className="art-draw" pathLength="1" />
      <rect x="36" y="104" width="1.5" height="144" fill={SOFT} className="art-sweep" style={vars({ '--to': '328px' })} />
      <circle cx="364" cy="114" r="10" fill="none" stroke={c1} strokeWidth="1.5" className="art-ping" />
      <circle cx="364" cy="114" r="4" fill={c1} />

      <g className="art-near">
        {cards.map(([x, k, v, col]) => (
          <g key={k}>
            <Panel x={x} y={24} w={104} h={56} />
            <text x={x + 12} y="44" fill={MUTED} style={mono(10)}>{k}</text>
            <text x={x + 12} y="69" fill={col} style={mono(20, 600)}>{v}</text>
          </g>
        ))}
        <Panel x={272} y={24} w={104} h={56} />
        <text x="284" y="44" fill={MUTED} style={mono(10)}>traces</text>
        {traces.map((h, i) => {
          const kept = i % 3 === 1; // a few kept, the rest dropped: tail sampling, as bars
          return (
            <rect key={i} x={284 + i * 10.4} y={72 - h} width="6" height={h} rx="2" fill={kept ? c1 : SOFT} fillOpacity={kept ? 0.95 : 0.18}
              className={kept ? 'art-breathe' : undefined} style={kept ? vars({ '--lo': 0.35, '--t': '2.6s', '--d': `${i * -0.5}s` }) : undefined} />
          );
        })}
      </g>
    </Frame>
  );
}

// Real-User Monitoring: the three Core Web Vitals as gauges (no scores), and what the tool points at when a page is slow.
function Vitals({ uid, c1, c2 }) {
  const rings = [[84, 'LCP', 'load', 0.72, c1], [200, 'INP', 'tap', 0.86, c2], [316, 'CLS', 'shift', 0.93, c2]];
  const cy = 116;
  return (
    <Frame uid={uid} c1={c1} c2={c2} glow={[200, 30]}>
      {rings.map(([cx, name, what, frac, col], i) => (
        <g key={name}>
          <circle cx={cx} cy={cy} r="36" fill={col} fillOpacity=".1" className="art-breathe" style={vars({ '--lo': 0.3, '--t': '3.4s', '--d': `${i * -1.1}s` })} />
          <circle cx={cx} cy={cy} r="55" fill="none" stroke={col} strokeOpacity=".4" strokeWidth="1.5" strokeDasharray="1 9" className="art-flow" style={vars({ '--t': '5s' })} />
          <circle cx={cx} cy={cy} r="44" fill="none" stroke="#fff" strokeOpacity=".08" strokeWidth="8" />
          <circle cx={cx} cy={cy} r="44" fill="none" stroke={col} strokeWidth="8" strokeLinecap="round" pathLength="1"
            strokeDasharray={`${frac} 1`} transform={`rotate(-90 ${cx} ${cy})`} className="art-ring" style={vars({ '--f': frac, '--i': i })} />
          <text x={cx} y={cy + 6} textAnchor="middle" fill={SOFT} style={mono(16, 600)}>{name}</text>
          <text x={cx} y="196" textAnchor="middle" fill={MUTED} style={mono(11)}>{what}</text>
        </g>
      ))}
      <g className="art-near">
        <Panel x={60} y={220} w={280} h={28} r={14} />
        <text x="200" y="238" textAnchor="middle" fill={MUTED} style={mono(10)}>slow load → image · slow tap → script</text>
      </g>
    </Frame>
  );
}

// Product Analytics Pipeline: export files, read in place by BigQuery, modelled by Dataform into four tables.
function Data({ uid, c1, c2 }) {
  const files = [44, 100, 156];
  const tables = [['visitors', 38], ['visits', 84], ['touchpoints', 130], ['payments', 176]];
  const ins = ['M108 64C136 64 132 116 160 116', 'M108 120C134 120 134 130 160 130', 'M108 176C136 176 132 144 160 144'];
  const outs = ['M252 112C276 112 270 54 294 54', 'M252 124C274 124 272 100 294 100', 'M252 136C274 136 272 146 294 146', 'M252 148C276 148 270 192 294 192'];
  return (
    <Frame uid={uid} c1={c1} c2={c2} glow={[206, 130]}>
      <rect x="146" y="20" width="242" height="210" rx="14" fill={c2} fillOpacity=".04" stroke={c2} strokeOpacity=".3" strokeDasharray="4 6" />
      <text x="158" y="218" fill={c2} fillOpacity=".85" style={mono(10)}>BigQuery</text>
      {ins.map((d, i) => <Wire key={d} d={d} color={c1} delay={`${i * 0.45}s`} />)}
      {outs.map((d, i) => <Wire key={d} d={d} color={c2} delay={`${1.5 + i * 0.3}s`} />)}

      <circle cx="206" cy="130" r="78" fill={`url(#${uid}halo)`} className="art-breathe" style={vars({ '--lo': 0.35 })} />
      <rect x="160" y="84" width="92" height="92" rx="12" fill={INK} fillOpacity=".8" />
      <rect x="160" y="84" width="92" height="92" rx="12" fill={c2} fillOpacity=".14" stroke={c2} />
      <text x="206" y="128" textAnchor="middle" fill={SOFT} style={mono(12.5, 600)}>Dataform</text>
      <text x="206" y="146" textAnchor="middle" fill={MUTED} style={mono(9.5)}>incremental</text>

      {tables.map(([name, y]) => (
        <g key={name}>
          <Panel x={294} y={y} w={84} h={32} r={8} line={0} />
          <rect x="294" y={y} width="84" height="32" rx="8" fill="none" stroke={c2} strokeOpacity=".7" />
          <text x="304" y={y + 20} fill={SOFT} style={mono(10)}>{name}</text>
        </g>
      ))}

      <g className="art-near">
        {files.map((y, i) => (
          <g key={y}>
            <Panel x={22} y={y} w={86} h={40} r={9} line={0} />
            <rect x="22" y={y} width="86" height="40" rx="9" fill="none" stroke={c1} strokeOpacity=".7" />
            <path d={`M33 ${y + 10}h8l5 5v15h-13Z`} fill="none" stroke={c1} strokeWidth="1.4" strokeLinejoin="round" />
            <rect x="56" y={y + 13} width={40 - i * 6} height="4" rx="2" fill={SOFT} fillOpacity=".3" />
            <rect x="56" y={y + 23} width={26 + i * 5} height="4" rx="2" fill={c1} fillOpacity=".55" />
          </g>
        ))}
        <text x="65" y="218" textAnchor="middle" fill={MUTED} style={mono(10)}>export files</text>
        <text x="200" y="260" textAnchor="middle" fill={MUTED} style={mono(10.5)}>~3 GiB per full run</text>
      </g>
    </Frame>
  );
}

// Cost Guardrails: requested CPU stepping down. Every figure is from content.yaml; the bars are only a shape.
function Cost({ uid, c1, c2 }) {
  const bars = [168, 150, 120, 96, 70, 52, 38];
  const lastX = 180 + (bars.length - 1) * 28;
  return (
    <Frame uid={uid} c1={c1} c2={c2} glow={[90, 60]}>
      <path d="M172 236.5H378" stroke="#fff" strokeOpacity=".14" />
      <rect x={lastX - 22} y="170" width="62" height="92" rx="30" fill={`url(#${uid}halo)`} className="art-breathe" style={vars({ '--lo': 0.25, '--t': '2.8s' })} />
      {bars.map((h, i) => {
        const last = i === bars.length - 1;
        return (
          <rect key={i} x={180 + i * 28} y={236 - h} width="18" height={h} rx="5" fill={last ? c1 : SOFT} fillOpacity={last ? 1 : 0.13 + i * 0.03}
            className="art-rise" style={vars({ '--i': i })} />
        );
      })}
      <path d="M190 44C240 56 304 108 364 176" fill="none" stroke={c1} strokeWidth="2" strokeDasharray="4 6" className="art-flow" />
      <path d="M357 163l8 14-16 1" fill="none" stroke={c1} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <g className="art-near">
        <text x="28" y="116" fill={c1} style={{ ...mono(50, 700), fontStyle: 'italic' }}>−79%</text>
        <text x="30" y="144" fill={MUTED} style={mono(11)}>CPU requested</text>
        <text x="30" y="162" fill={SOFT} style={mono(11)}>49 → 10 vCPU</text>
        <rect x="30" y="194" width="118" height="26" rx="13" fill={c2} fillOpacity=".15" stroke={c2} strokeOpacity=".6" />
        <text x="89" y="211" textAnchor="middle" fill={SOFT} style={mono(10.5)}>~90% on Spot</text>
      </g>
    </Frame>
  );
}

// Nemo, a Private LLM: a question and the docs go in, an answer with its source comes out. The question is only an example.
function Ai({ uid, c1, c2 }) {
  const ask = 'M62 74V116a8 8 0 0 0 8 8H140';
  const docs = 'M78 198V164a8 8 0 0 1 8-8H140';
  const out = 'M260 140H308a8 8 0 0 1 8 8V206';
  const gpu = 'M200 80V64a8 8 0 0 1 8-8H268';
  return (
    <Frame uid={uid} c1={c1} c2={c2} glow={[200, 130]}>
      <g fill="none" stroke={c1} strokeOpacity=".45" strokeWidth="1.5">
        <path d={ask} /><path d={docs} /><path d={out} /><path d={gpu} strokeDasharray="3 7" className="art-flow" />
      </g>
      <Wire d={ask} sparkOnly delay="0s" />
      <Wire d={docs} sparkOnly delay="0.5s" />
      <Wire d={out} sparkOnly delay="1.7s" />

      <circle cx="200" cy="140" r="92" fill={`url(#${uid}halo)`} className="art-breathe" style={vars({ '--lo': 0.3, '--t': '4.2s' })} />
      <g fill="none" stroke={SOFT} strokeOpacity=".35" strokeWidth="2" strokeLinecap="round">
        {[108, 124, 140, 156, 172].map((y) => <path key={y} d={`M150 ${y}h-10M250 ${y}h10`} />)}
        {[166, 183, 200, 217, 234].map((x) => <path key={x} d={`M${x} 90v-10M${x} 190v10`} />)}
      </g>
      <rect x="150" y="90" width="100" height="100" rx="14" fill={INK} stroke={c1} strokeWidth="2" />
      <rect x="151" y="91" width="98" height="98" rx="13" fill={`url(#${uid}sheen)`} />
      <rect x="160" y="100" width="80" height="80" rx="8" fill={c1} fillOpacity=".08" stroke={c1} strokeOpacity=".3" />
      <text x="200" y="139" textAnchor="middle" fill={SOFT} style={mono(14, 600)}>vLLM</text>
      <text x="200" y="157" textAnchor="middle" fill={c2} style={mono(10)}>Nemotron</text>

      <g className="art-near">
        <rect x="20" y="40" width="150" height="34" rx="12" fill={INK} fillOpacity=".7" />
        <rect x="20" y="40" width="150" height="34" rx="12" fill={SOFT} fillOpacity=".08" stroke="#fff" strokeOpacity=".16" />
        <text x="34" y="61" fill={SOFT} style={mono(10)}>How do I roll back?</text>

        <Panel x={268} y={42} w={112} h={28} r={14} />
        <circle cx="284" cy="56" r="4" fill={c2} className="art-breathe" style={vars({ '--lo': 0.25, '--t': '2.2s' })} />
        <text x="296" y="60" fill={SOFT} style={mono(10.5)}>Spot GPU</text>

        {[[40, 200], [66, 208], [92, 200]].map(([x, y]) => (
          <g key={x}>
            <rect x={x} y={y} width="22" height="28" rx="4" fill={INK} stroke={c2} strokeOpacity=".75" />
            <path d={`M${x + 5} ${y + 9}h12M${x + 5} ${y + 15}h12M${x + 5} ${y + 21}h8`} stroke={c2} strokeOpacity=".75" />
          </g>
        ))}
        <text x="77" y="256" textAnchor="middle" fill={MUTED} style={mono(10)}>~150 docs</text>

        <rect x="246" y="206" width="134" height="54" rx="12" fill={INK} fillOpacity=".7" />
        <rect x="246" y="206" width="134" height="54" rx="12" fill={c1} fillOpacity=".16" stroke={c1} strokeOpacity=".6" />
        <rect x="258" y="218" width="98" height="5" rx="2.5" fill={SOFT} fillOpacity=".55" className="art-type" style={vars({ '--d': '2.4s' })} />
        <rect x="258" y="229" width="72" height="5" rx="2.5" fill={SOFT} fillOpacity=".55" className="art-type" style={vars({ '--d': '2.9s' })} />
        <text x="258" y="250" fill={c1} style={mono(9.5)}>source ↗</text>
      </g>
    </Frame>
  );
}

const ART = { ota: Ota, metrics: Metrics, vitals: Vitals, data: Data, cost: Cost, ai: Ai };

export function ProjectArt({ kind, title }) {
  const uid = `a${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const Draw = ART[kind] || Metrics;
  const [c1, c2] = PALETTE[kind] || PALETTE.metrics;
  return (
    <svg className="art" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" focusable="false"
      {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}>
      <Draw uid={uid} c1={c1} c2={c2} />
    </svg>
  );
}
