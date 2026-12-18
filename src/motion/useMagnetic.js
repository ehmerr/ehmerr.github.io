import { useEffect } from 'react';
import { reducedMotion, isTouch } from './motion.js';

// Elements with data-magnetic lean toward the cursor when it comes close, then spring back.
// Only the element nearest the cursor moves, and by at most MAX_X / MAX_Y pixels: buttons sit side
// by side 14px apart, so a neighbour must never be pulled across the gap onto the button being hovered.
export function useMagnetic() {
  useEffect(() => {
    if (reducedMotion() || isTouch()) return;
    const RANGE = 36; // px around the element's box where the pull starts
    const PULL = 0.22;
    const MAX_X = 8;
    const MAX_Y = 6;
    const clamp = (v, m) => Math.max(-m, Math.min(m, v));
    // The pull this element is showing right now (mid-transition included), so it can be taken out
    // of the measured box: a button that has moved shouldn't then chase the cursor.
    const shift = (el) => {
      const v = getComputedStyle(el).translate;
      if (!v || v === 'none') return [0, 0];
      const [a, b] = v.split(' ');
      return [parseFloat(a) || 0, parseFloat(b) || 0];
    };
    let raf = 0;
    let evt = null;
    let current = null;
    const release = (el) => { el.style.translate = ''; el.classList.remove('magnet'); };

    const apply = () => {
      raf = 0;
      const { clientX: x, clientY: y } = evt;
      let best = null;
      let bestD = RANGE;
      let cx = 0;
      let cy = 0;
      document.querySelectorAll('[data-magnetic]').forEach((el) => {
        if (el.disabled) return;
        const r = el.getBoundingClientRect();
        if (r.bottom < -RANGE || r.top > window.innerHeight + RANGE) return;
        const [sx, sy] = shift(el);
        const left = r.left - sx;
        const top = r.top - sy;
        // Distance from the cursor to the box; 0 while the cursor is over it.
        const d = Math.hypot(Math.max(left - x, 0, x - left - r.width), Math.max(top - y, 0, y - top - r.height));
        if (d < bestD) { best = el; bestD = d; cx = left + r.width / 2; cy = top + r.height / 2; }
      });
      if (current && current !== best) release(current);
      current = best;
      if (!best) return;
      best.style.translate = `${clamp((x - cx) * PULL, MAX_X).toFixed(1)}px ${clamp((y - cy) * PULL, MAX_Y).toFixed(1)}px`;
      best.classList.add('magnet');
    };
    const move = (e) => { evt = e; if (!raf) raf = requestAnimationFrame(apply); };
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      if (current) release(current);
    };
  }, []);
}
