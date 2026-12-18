// Shared motion helpers. The page-wide ones are switched on once, in App.jsx; after that any element
// opts in with a data attribute and CSS does the drawing. Nothing here runs on the server, and every
// effect is skipped for visitors who asked for reduced motion (and, for pointer effects, on touch screens).
//
//   data-tilt[="6"]          leans toward the pointer. Sets --rx --ry (deg) and --gx --gy (%), adds .tilting
//   data-magnetic            leans toward a nearby pointer (inline `translate`), adds .magnet
//   data-spot                follows the pointer inside the element. Sets --mx --my (px), adds .spot-on
//   data-parallax="0.12"     drifts as the page scrolls. Sets --py (px); bigger number = more drift, negative = opposite way
//   data-scroll-progress     how far the element has scrolled through the screen. Sets --p (0 → 1)
//   <CountUp value="79%" />  counts up from 0 the first time it is seen
//
// The matching CSS lives in styles/base.css under "Motion helpers".
import { useEffect, useState } from 'react';
import { isTouch, motionOn } from '../motion/motion.js';

export { useTilt } from '../motion/useTilt.js';
export { useMagnetic } from '../motion/useMagnetic.js';
export { default as CountUp } from '../motion/CountUp.jsx';
export { useMounted, motionOn, reducedMotion, isTouch } from '../motion/motion.js';

// Pointer spotlight: one listener for the whole page.
export function useSpotlight() {
  useEffect(() => {
    if (!motionOn() || isTouch()) return undefined;
    let cur = null;
    let raf = 0;
    let evt = null;
    const apply = () => {
      raf = 0;
      const el = evt.target.closest?.('[data-spot]') || null;
      if (el !== cur) { cur?.classList.remove('spot-on'); cur = el; }
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${(evt.clientX - r.left).toFixed(1)}px`);
      el.style.setProperty('--my', `${(evt.clientY - r.top).toFixed(1)}px`);
      el.classList.add('spot-on');
    };
    const move = (e) => { evt = e; if (!raf) raf = requestAnimationFrame(apply); };
    const leave = () => { cur?.classList.remove('spot-on'); cur = null; };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      cur?.classList.remove('spot-on');
    };
  }, []);
}

// Scroll-linked values: one scroll listener updates every [data-parallax] and [data-scroll-progress] on screen.
// Parallax is skipped on narrow screens, where things stack and drifting only makes them collide.
export function useScrollFx() {
  useEffect(() => {
    if (!motionOn()) return undefined;
    const applied = new WeakMap(); // the drift currently applied to each element, so it can be subtracted when measuring
    let raf = 0;
    const run = () => {
      raf = 0;
      const vh = window.innerHeight || 1;
      const wide = window.innerWidth >= 900;
      document.querySelectorAll('[data-parallax]').forEach((el) => {
        if (!wide) { if (applied.get(el)) { el.style.removeProperty('--py'); applied.set(el, 0); } return; }
        const r = el.getBoundingClientRect();
        const was = applied.get(el) || 0;
        const top = r.top - was;
        if (top > vh * 1.5 || top + r.height < -vh * 0.5) return; // far off screen: leave it
        const speed = parseFloat(el.getAttribute('data-parallax')) || 0.1;
        const py = Math.max(-140, Math.min(140, (top + r.height / 2 - vh / 2) * -speed));
        if (Math.abs(py - was) < 0.25) return;
        applied.set(el, py);
        el.style.setProperty('--py', `${py.toFixed(1)}px`);
      });
      document.querySelectorAll('[data-scroll-progress]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top > vh * 1.2 || r.bottom < -vh * 0.2) return;
        // 0 when the element's top reaches the bottom of the screen, 1 when its bottom reaches the middle
        const p = Math.max(0, Math.min(1, (vh - r.top) / (r.height + vh * 0.5)));
        el.style.setProperty('--p', p.toFixed(4));
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(run); };
    run();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
}

// True while the element is on screen (or, with once, forever after it has first been seen).
// False on the server and for the first browser render, so it never causes a hydration mismatch.
export function useInView(ref, { once = false, margin = '0px', threshold = 0 } = {}) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') { setInView(true); return undefined; }
    const io = new IntersectionObserver(([en]) => {
      setInView(en.isIntersecting);
      if (en.isIntersecting && once) io.disconnect();
    }, { rootMargin: margin, threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, once, margin, threshold]);
  return inView;
}
