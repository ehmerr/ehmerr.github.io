// Small abstract line pictures for the What I Do cards, picked by card index:
// 0 a ship wheel, 1 a pipeline with stages, 2 a pulse line, 3 a descending bar set.
// Every stroke has pathLength="1" so CSS can draw it in (services.css). Purely decorative.

const ring = (cx, cy, r) => `M${cx} ${cy - r}a${r} ${r} 0 1 1 0 ${2 * r}a${r} ${r} 0 1 1 0 ${-2 * r}`;
const f = (n) => n.toFixed(2);

// Seven spokes and handles, like the Kubernetes wheel. Pure maths: the same on the server and in the browser.
const SPOKES = Array.from({ length: 7 }, (_, k) => {
  const a = (-90 + (k * 360) / 7) * (Math.PI / 180);
  const c = Math.cos(a);
  const s = Math.sin(a);
  return {
    spoke: `M${f(32 + 5 * c)} ${f(32 + 5 * s)}L${f(32 + 25 * c)} ${f(32 + 25 * s)}`,
    knob: ring(+f(32 + 27.4 * c), +f(32 + 27.4 * s), 2.4),
  };
});

function Wheel() {
  return (
    <g className="svc-ic-spin">
      <path className="d" style={{ '--j': 0 }} pathLength="1" d={ring(32, 32, 17)} />
      <path className="d" style={{ '--j': 1 }} pathLength="1" d={ring(32, 32, 5)} />
      {SPOKES.map((p, k) => (
        <path key={k} className="d" style={{ '--j': 2 + k * 0.25 }} pathLength="1" d={p.spoke + p.knob} />
      ))}
    </g>
  );
}

function Pipeline() {
  const xs = [9, 23, 37, 51];
  return (
    <>
      {xs.map((x, k) => (
        <path key={x} className="d svc-ic-stage" style={{ '--j': k * 0.6 }} pathLength="1" d={ring(x, 38, 4.5)} />
      ))}
      <path className="d" style={{ '--j': 0.4 }} pathLength="1" d="M13.5 38H18.5M27.5 38H32.5M41.5 38H46.5M55.5 38H61M58 35l3 3-3 3" />
      <path className="d soft" style={{ '--j': 2.4 }} pathLength="1" d="M51 33.5C51 19 23 19 23 33.5M20.5 31l2.5 2.5 2.5-2.5" />
      <circle className="svc-ic-packet" cx="9" cy="38" r="2" />
    </>
  );
}

function Pulse() {
  const d = 'M4 36H17l4-10 6 22 6-32 5 20H58';
  return (
    <>
      <path className="d soft" style={{ '--j': 0 }} pathLength="1" d="M4 52H60M4 20H60" />
      <path className="d" style={{ '--j': 0.6 }} pathLength="1" d={d} />
      <path className="svc-ic-trace" pathLength="1" d={d} />
      <circle className="svc-ic-beat" cx="59.5" cy="36" r="2.2" />
    </>
  );
}

function Bars() {
  const bars = ['M9 56V18h8v38', 'M21 56V28h8v28', 'M33 56V37h8v19', 'M45 56V45h8v11'];
  return (
    <>
      <path className="d soft" style={{ '--j': 0 }} pathLength="1" d="M5 56H59" />
      {bars.map((b, k) => (
        <path key={b} className="d svc-ic-bar" style={{ '--j': 0.5 + k * 0.5 }} pathLength="1" d={b} />
      ))}
      <path className="d svc-ic-trend" style={{ '--j': 2.6 }} pathLength="1" d="M8 9L55 34M51.8 28.9L55 34L49 34.2" />
    </>
  );
}

const PICTURES = [Wheel, Pipeline, Pulse, Bars];

export default function ServicesIcon({ index = 0 }) {
  const Picture = PICTURES[index % PICTURES.length];
  return (
    <svg className={`svc-icon svc-icon-${index % PICTURES.length}`} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <Picture />
    </svg>
  );
}
