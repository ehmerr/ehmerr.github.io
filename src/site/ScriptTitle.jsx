// A big script heading whose letters blur in one after another when it scrolls into view.
// Screen readers and search engines get the plain text; the letter spans are decoration.
// Headings that reveal on scroll also get a hand-drawn teal underline under their last word, which draws
// itself once the letters have landed (pass swoosh={false} to leave it off, or swoosh on a heading with reveal={false}).
// Styled by ".script" in styles/base.css.
export default function ScriptTitle({ as: Tag = 'h2', text, className = '', reveal = true, id, swoosh = reveal }) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const count = words.reduce((sum, w) => sum + [...w].length, 0);
  let n = 0;
  return (
    <Tag className={`script ${className}`} id={id} {...(reveal ? { 'data-reveal': '' } : {})}>
      <span className="sr">{text}</span>
      <span className="script-letters" aria-hidden="true">
        {words.map((w, wi) => {
          const underlined = swoosh && wi === words.length - 1;
          return (
            <span key={wi}>
              {wi > 0 && ' '}
              <span className={underlined ? 'script-word script-word-end' : 'script-word'}>
                {[...w].map((ch, ci) => <span className="script-ch" style={{ '--n': n++ }} key={ci}>{ch}</span>)}
                {underlined && (
                  <svg className="script-swoosh" viewBox="0 -8 360 46" preserveAspectRatio="none" fill="none" focusable="false" style={{ '--len': count }}>
                    <path pathLength="1" d="M8 15 C 80 7, 200 3, 352 8 C 270 10, 184 15, 124 24" />
                  </svg>
                )}
              </span>
            </span>
          );
        })}
      </span>
    </Tag>
  );
}
