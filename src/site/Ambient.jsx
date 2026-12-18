import { useEffect, useRef } from 'react';
import { isTouch, motionOn } from './fx.js';
import './styles/ambient.css';

// The layers that sit around the whole page: soft light drifting behind everything, a glow that
// follows the mouse, film grain over the top, and the thin line that shows how far you have scrolled.
// It is all decoration (hidden from screen readers, never clickable). Without JavaScript, or for a
// visitor who asked for reduced motion, the light and grain stay still and the scroll line is not shown.
export default function Ambient() {
  const lightRef = useRef(null);
  const glowsRef = useRef(null);
  const barRef = useRef(null);

  // Scroll position → the line along the top, and a slow shift of the background light (--sp, 0 → 1).
  useEffect(() => {
    const glows = glowsRef.current;
    const bar = barRef.current;
    if (!motionOn() || !glows || !bar) return undefined;
    let raf = 0;
    let last = -1;
    const run = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (Math.abs(p - last) < 0.0004) return;
      last = p;
      bar.style.transform = `translate3d(${((p - 1) * 100).toFixed(2)}%, 0, 0)`;
      bar.style.opacity = p > 0.004 ? '1' : '0';
      glows.style.setProperty('--sp', p.toFixed(3));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(run); };
    run();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      bar.style.transform = '';
      bar.style.opacity = '';
      glows.style.removeProperty('--sp');
    };
  }, []);

  // The glow eases toward the mouse and stops working as soon as it has caught up.
  useEffect(() => {
    const light = lightRef.current;
    if (!motionOn() || isTouch() || !light) return undefined;
    const html = document.documentElement;
    let raf = 0;
    let on = false;
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    const tick = () => {
      x += (tx - x) * 0.14;
      y += (ty - y) * 0.14;
      light.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      raf = Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const move = (e) => {
      if (e.pointerType === 'touch') return;
      tx = e.clientX;
      ty = e.clientY;
      if (!on) { on = true; x = tx; y = ty; light.classList.add('on'); }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => { on = false; light.classList.remove('on'); };
    window.addEventListener('pointermove', move, { passive: true });
    html.addEventListener('mouseleave', leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      html.removeEventListener('mouseleave', leave);
      light.classList.remove('on');
    };
  }, []);

  return (
    <>
      <div className="ambient" aria-hidden="true" ref={glowsRef}>
        <span className="ambient-glow g1" />
        <span className="ambient-glow g2" />
        <span className="ambient-glow g3" />
        <span className="ambient-pointer" ref={lightRef} />
      </div>
      <div className="ambient-grain" aria-hidden="true" />
      <div className="scroll-line" aria-hidden="true"><span ref={barRef} /></div>
    </>
  );
}
