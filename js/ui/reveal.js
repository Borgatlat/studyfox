// <Reveal>: add class "reveal" (and optionally data-delay="60".."240") to fade an element up 24 px once,
// the first time it scrolls into view. One shared IntersectionObserver; it never reverses or replays.
// Elements already on screen when the page draws are shown as they are, with no entrance.
import { motionOk } from './motion.js';

let io = null;
const show = (el) => { el.classList.add('is-in'); io?.unobserve(el); };

export function reveal(root = document) {
  const els = [...root.querySelectorAll('.reveal:not(.is-in)')];
  if (!els.length) return;
  if (!motionOk() || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in', 'instant')); return; }
  io ||= new IntersectionObserver((list) => list.forEach((en) => { if (en.isIntersecting) show(en.target); }), { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });
  const fold = innerHeight;
  for (const el of els) {
    const d = Math.min(240, Math.max(0, +el.dataset.delay || 0));
    if (d) el.style.setProperty('--reveal-delay', d + 'ms');
    // Above the fold on first draw: already there, no entrance.
    if (el.getBoundingClientRect().top < fold * 0.9) { el.classList.add('is-in', 'instant'); continue; }
    io.observe(el);
  }
}
