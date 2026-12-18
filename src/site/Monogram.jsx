// The "ar_" logo, used in the hero nav and the footer: a lowercase a (a ring and a stem), an r (a stem
// and an arm) and a teal cursor. public/favicon.svg draws the same strokes (with a shorter cursor, to fit
// the tile). Styled by .monogram in styles/base.css; the link around it carries the accessible name.
export default function Monogram() {
  return (
    <svg className="monogram" viewBox="1 6.4 39.3 19.2" width="61" height="30" aria-hidden="true" focusable="false">
      <g fill="none" strokeWidth="4.3" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="10.9" cy="16" r="6.95" stroke="#fff" />
        <path d="M17.85 9.35V22.65M26 9.35V22.65M26 13.97A4.9 4.9 0 0 1 30.9 9.07h0.93" stroke="#fff" />
        <path className="monogram-cursor" d="M32.7 22.65H37.3" stroke="#2fd3df" />
      </g>
    </svg>
  );
}
