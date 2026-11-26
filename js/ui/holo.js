// HoloCard: foil cards (docs/STUDYFOX_ANIMATIONS.md, section 4). Any [data-holo] inside root tilts up to
// 9 degrees toward the pointer, a white glare follows it, and foil cards (data-foil="true") show a rainbow
// band. Updates run in requestAnimationFrame. Tilt only with a mouse (hover + fine pointer); on touch and
// with reduced motion the foil stays as a still shine. Written from scratch for StudyFox.
import { motionOk } from './motion.js';

const canTilt = () => motionOk() && matchMedia('(hover: hover) and (pointer: fine)').matches;

export function bindHolo(root) {
  if (!root || root._holo) return () => {};
  root._holo = true;
  let frame = 0, pending = null;
  const apply = () => {
    frame = 0;
    if (!pending) return;
    const { el, x, y } = pending; pending = null;
    const k = el.hasAttribute('data-holo-small') ? 10 : 18; // 18 means +/-9 degrees
    el.classList.add('is-on');
    el.style.setProperty('--ry', ((x - 0.5) * k).toFixed(2) + 'deg');
    el.style.setProperty('--rx', ((0.5 - y) * k).toFixed(2) + 'deg');
    el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
    el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    el.style.setProperty('--px', (20 + x * 60).toFixed(1) + '%');
    el.style.setProperty('--py', (20 + y * 60).toFixed(1) + '%');
  };
  const off = (el) => { el.classList.remove('is-on'); ['--rx', '--ry', '--mx', '--my', '--px', '--py'].forEach((v) => el.style.removeProperty(v)); };
  const move = (e) => {
    if (e.pointerType !== 'mouse' || !canTilt()) return;
    const el = e.target.closest?.('[data-holo]'); if (!el || !root.contains(el)) return;
    const r = el.getBoundingClientRect();
    pending = { el, x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) };
    frame ||= requestAnimationFrame(apply);
  };
  const out = (e) => {
    const el = e.target.closest?.('[data-holo]'); if (!el) return;
    if (e.relatedTarget && el.contains(e.relatedTarget)) return;
    pending = null; off(el);
  };
  root.addEventListener('pointermove', move);
  root.addEventListener('pointerout', out);
  return () => { root.removeEventListener('pointermove', move); root.removeEventListener('pointerout', out); cancelAnimationFrame(frame); root._holo = false; };
}

/** One calm moment when an item is earned: the card gets a single foil sweep (about 800 ms). */
export function foilSweep(el) {
  if (!el || !motionOk()) return;
  el.classList.remove('sweep'); void el.offsetWidth; el.classList.add('sweep');
  setTimeout(() => el.classList.remove('sweep'), 900);
}
