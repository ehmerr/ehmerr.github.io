import { sections } from './data.js';

// The numbered pill fixed to the left edge (a bar along the bottom on phones).
// The teal marker is drawn by CSS (.pill ul::before) and slides to the current section: --idx says which one.
export default function SideNav({ active }) {
  const idx = Math.max(0, sections.findIndex((s) => s.id === active));
  return (
    <nav className="pill" aria-label="Sections" style={{ '--idx': idx }}>
      <ul>
        {sections.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} aria-current={active === s.id ? 'true' : undefined}>
              <span aria-hidden="true">{s.num}</span>
              <span className="pill-tip">{s.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
