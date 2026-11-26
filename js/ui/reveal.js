// Sections fade up 24 px once as they scroll in (CSS does the motion; reduced motion shows them as is).
let io = null;
export function reveal(root = document) {
  const els = root.querySelectorAll('.reveal:not(.is-in)');
  if (!els.length) return;
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach((e) => e.classList.add('is-in')); return; }
  io ||= new IntersectionObserver((list) => list.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach((e) => io.observe(e));
}
