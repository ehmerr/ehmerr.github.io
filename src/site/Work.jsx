import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { categories, projects, text } from './data.js';
import { ProjectArt } from './Art.jsx';
import ScriptTitle from './ScriptTitle.jsx';
import { Icon } from './icons.jsx';
import { track } from '../game/track.js';
import './styles/work.css';

// Where each tile sits on the 12-column grid (desktop), so the gallery looks scattered.
const SLOTS = [
  ['1 / span 5', 0], ['7 / span 3', 48], ['10 / span 3', 150],
  ['1 / span 3', 60], ['5 / span 4', 0], ['9 / span 4', 96],
  ['3 / span 5', 40],
];

function ProjectModal({ project, onClose }) {
  const closeRef = useRef(null);
  const boxRef = useRef(null);
  useEffect(() => {
    const back = document.activeElement;
    document.documentElement.classList.add('modal-open');
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
      if (e.key !== 'Tab' || !boxRef.current) return;
      const f = boxRef.current.querySelectorAll('a[href], button:not([disabled])');
      if (!f.length) return;
      const first = f[0];
      const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('modal-open');
      back?.focus?.();
    };
  }, [onClose]);

  // Rendered straight into <body> so it sits above everything, including the section pill.
  return createPortal(
    <div className="modal" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-box" role="dialog" aria-modal="true" aria-labelledby="modal-title" ref={boxRef}>
        <button type="button" className="modal-close" onClick={onClose} ref={closeRef}>
          <Icon name="close" /><span className="sr">Close</span>
        </button>
        <div className="modal-art"><ProjectArt kind={project.art} title="" /></div>
        <div className="modal-body">
          <p className="mono modal-cat">{project.category}</p>
          <h3 id="modal-title">{project.title}</h3>
          <p className="modal-tagline">{project.tagline}</p>
          <ul className="modal-points">{project.points.map((p) => <li key={p}>{p}</li>)}</ul>
          {project.stack.length > 0 && (
            <ul className="chips" aria-label="Built with">{project.stack.map((s) => <li key={s}>{s}</li>)}</ul>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function Work() {
  const [filter, setFilter] = useState('');
  const [openId, setOpenId] = useState('');
  const cursorRef = useRef(null);
  const gridRef = useRef(null);
  const shown = filter ? projects.filter((p) => p.category === filter) : projects;
  const open = projects.find((p) => p.id === openId);

  // The round "View" label that follows the mouse over the tiles (mouse and trackpad only).
  useEffect(() => {
    const grid = gridRef.current;
    const dot = cursorRef.current;
    if (!grid || !dot || !window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return undefined;
    let raf = 0;
    let x = 0;
    let y = 0;
    const move = (e) => {
      x = e.clientX; y = e.clientY;
      dot.classList.toggle('on', !!e.target.closest?.('.tile'));
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; dot.style.transform = `translate(${x}px, ${y}px)`; });
    };
    const leave = () => dot.classList.remove('on');
    grid.addEventListener('pointermove', move);
    grid.addEventListener('pointerleave', leave);
    return () => { grid.removeEventListener('pointermove', move); grid.removeEventListener('pointerleave', leave); cancelAnimationFrame(raf); };
  }, []);

  const show = (p) => { setOpenId(p.id); track(`project-${p.id}`); };
  const close = useCallback(() => setOpenId(''), []);

  return (
    <section className="sec" id="work" aria-labelledby="work-title">
      <div className="wrap">
        <div className="work-head">
          <div>
            <ScriptTitle text={text.work.title || 'Featured Work'} id="work-title" className="work-title" />
            {text.work.intro && <p className="lede" data-reveal>{text.work.intro}</p>}
          </div>
          <ul className="filters" aria-label="Filter projects" data-reveal>
            {[['', text.work.all || 'All'], ...categories.map((c) => [c, c])].map(([val, label]) => (
              <li key={label}>
                <button type="button" aria-pressed={filter === val} onClick={() => setFilter(val)}>{label}</button>
              </li>
            ))}
          </ul>
        </div>

        <ul className="work-grid" ref={gridRef}>
          {shown.map((p, i) => {
            const [col, mt] = SLOTS[i % SLOTS.length];
            return (
              <li key={p.id} style={{ '--col': col, '--mt': `${mt}px` }} data-reveal>
                <button type="button" className="tile" onClick={() => show(p)} aria-haspopup="dialog">
                  <span className="tile-art"><ProjectArt kind={p.art} title="" /></span>
                  <span className="tile-cap">
                    <span className="tile-title">{p.title}</span>
                    <span className="tile-cat mono">{p.category}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="view-cursor" ref={cursorRef} aria-hidden="true"><span>View</span></div>
      {open && <ProjectModal project={open} onClose={close} />}
    </section>
  );
}
