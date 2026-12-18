import { profile } from './data.js';

// The initials logo, used in the hero nav and the footer. Styled by .monogram in styles/base.css.
export default function Monogram() {
  const initials = profile.name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2);
  return <span className="monogram" aria-hidden="true">{initials}</span>;
}
