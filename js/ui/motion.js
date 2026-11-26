// Motion foundation (docs/STUDYFOX_ANIMATIONS.md, section 2).
// html.motion-ok is set by an inline script in index.html's <head> when JavaScript runs and reduced motion
// is off. Every hidden starting state and every movement in CSS sits under that class, so without
// JavaScript, or with reduced motion, everything simply shows in its final state.
const FORCE = 'sf_force_reduced_motion';
const mq = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
const listeners = new Set();

const forced = () => { try { return localStorage.getItem(FORCE) === '1'; } catch { return false; } };
/** True when animations should not run (the OS setting, or the /dev/motion toggle). */
// Also honors StudyFox's own Settings > Accessibility > Reduce motion (html[data-motion="on"], js/a11y.js).
export const prefersReducedMotion = () => !!mq?.matches || forced() || document.documentElement.dataset.motion === 'on';
export const motionOk = () => !prefersReducedMotion();

/** Re-read the setting (call after the accessibility settings change). */
export function syncMotion() {
  const before = document.documentElement.classList.contains('motion-ok');
  if (before !== motionOk()) apply();
}
function apply() {
  document.documentElement.classList.toggle('motion-ok', motionOk());
  listeners.forEach((fn) => fn(motionOk()));
}
mq?.addEventListener?.('change', apply);

/** Call fn(motionOk) whenever the setting changes. Returns an unsubscribe. */
export function onMotionChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

/** The /dev/motion toggle: force reduced motion on this device. */
export function forceReducedMotion(on) {
  try { on ? localStorage.setItem(FORCE, '1') : localStorage.removeItem(FORCE); } catch {}
  apply();
}
export const isForcedReduced = forced;

export const scrollBehavior = () => (motionOk() ? 'smooth' : 'auto');

/**
 * Run cb(true) while el is on screen and the tab is visible, cb(false) otherwise.
 * For infinite animations (marquee, blink, simulations) that should pause when nobody can see them.
 */
export function whileVisible(el, cb, threshold = 0) {
  if (!el) return () => {};
  let onScreen = false;
  const update = () => cb(onScreen && !document.hidden);
  const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; update(); }, { threshold });
  io.observe(el);
  document.addEventListener('visibilitychange', update);
  return () => { io.disconnect(); document.removeEventListener('visibilitychange', update); };
}

/** Run cb once, the first time el is at least `threshold` visible. */
export function onceVisible(el, cb, threshold = 0.15) {
  if (!el) return () => {};
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); cb(); } }, { threshold });
  io.observe(el);
  return () => io.disconnect();
}

/** Replay a CSS entrance on an element (used by /dev/motion). */
export function replay(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth; // restart the transition/animation
  el.classList.add(cls);
}
