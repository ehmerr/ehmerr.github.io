import { useEffect, useState } from 'react';
import { isTouch, motionOn } from './fx.js';

// Depth for the hero, in one requestAnimationFrame:
//  - mouse: eases --hx / --hy (-1 … 1, where the pointer is on screen) on the stage; hero.css moves each scene layer
//    by its own --depth against the pointer. Touch screens skip this.
//  - scroll: sets --hs on the hero (0 at the top, 1 once it has scrolled away); hero.css lifts and fades the name and
//    lets the scene sink back. Nothing is written once the hero is fully gone.
// Returns true while the hero is off screen, so its CSS loops can pause. Does nothing without motion.
export function useHeroFx(heroRef, stageRef) {
  const [off, setOff] = useState(false);
  useEffect(() => {
    const hero = heroRef.current;
    const stage = stageRef.current;
    if (!hero || !stage || !motionOn()) return undefined;
    const pointer = !isTouch();
    let raf = 0;
    let visible = true;
    let height = hero.offsetHeight || 1;
    let hs = -1;
    let tx = 0; let ty = 0; let cx = 0; let cy = 0;

    const tick = () => {
      raf = 0;
      const next = Math.min(1, Math.max(0, window.scrollY / height));
      if (Math.abs(next - hs) > 0.0005) { hs = next; hero.style.setProperty('--hs', next.toFixed(4)); }
      if (!pointer || !visible) return;
      const dx = tx - cx;
      const dy = ty - cy;
      if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) return; // settled: stop until the mouse moves again
      cx += dx * 0.07;
      cy += dy * 0.07;
      stage.style.setProperty('--hx', cx.toFixed(4));
      stage.style.setProperty('--hy', cy.toFixed(4));
      raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const onMove = (e) => {
      tx = (e.clientX / (window.innerWidth || 1)) * 2 - 1;
      ty = (e.clientY / (window.innerHeight || 1)) * 2 - 1;
      if (visible) kick();
    };
    const onLeave = () => { tx = 0; ty = 0; kick(); };
    const onResize = () => { height = hero.offsetHeight || 1; kick(); };

    const io = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      setOff(!visible);
      kick(); // one last scroll update, so a fast jump away still leaves the hero in its scrolled-away state
    });
    io?.observe(hero);
    tick();
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    if (pointer) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerleave', onLeave);
    }
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [heroRef, stageRef]);
  return off;
}
