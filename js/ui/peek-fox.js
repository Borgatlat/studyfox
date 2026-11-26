// The fox peeking over the green band: drag it left and right along the edge, it pops up on hover
// and blinks every 5.5 s. Decorative, so it's hidden from screen readers. Reduced motion: no blink, no pop.
export const peekFoxHTML = () => `<div class="sf-fox" title="Drag me" aria-hidden="true">
  <div class="sf-fox-clip"><div class="sf-fox-head"><svg width="120" height="106" viewBox="-2 2 70 62" style="display:block">
    <path d="M8 6l16 14h16l16-14-2 30-22 24-22-24z" fill="var(--fox)" stroke="var(--fox)" stroke-width="2" stroke-linejoin="round"/>
    <path d="M10 36l22 24 22-24-12-4-10 9-10-9z" fill="var(--fox-cream)"/><path d="M26.5 54h11L32 60z" fill="var(--fox-ink)"/>
    <g class="sf-fox-eyes"><circle cx="23" cy="28" r="3.2" fill="var(--fox-ink)"/><circle cx="41" cy="28" r="3.2" fill="var(--fox-ink)"/><circle cx="22" cy="27" r="1" fill="var(--fox-cream)"/><circle cx="40" cy="27" r="1" fill="var(--fox-cream)"/></g>
  </svg></div></div>
  <div class="sf-fox-paws"><span></span><span></span></div>
</div>`;

export function bindPeekFox(fox) {
  if (!fox) return () => {};
  let x = 0, startX = 0, base = 0, lastX = 0, lastT = 0, moved = false;
  const set = (k, v) => fox.style.setProperty(k, v);
  const bounds = () => {
    const band = fox.parentElement.getBoundingClientRect(), r = fox.getBoundingClientRect(), left0 = r.left - x;
    return [band.left + 8 - left0, band.right - 8 - r.width - left0];
  };
  const down = (e) => {
    if (e.button != null && e.button !== 0) return;
    startX = lastX = e.clientX; base = x; lastT = e.timeStamp; moved = false;
    fox.classList.add('is-drag'); try { fox.setPointerCapture(e.pointerId); } catch {}
  };
  const move = (e) => {
    if (!fox.classList.contains('is-drag')) return;
    const [lo, hi] = bounds();
    x = Math.max(lo, Math.min(hi, base + e.clientX - startX));
    const v = (e.clientX - lastX) / Math.max(8, e.timeStamp - lastT); lastX = e.clientX; lastT = e.timeStamp;
    if (Math.abs(e.clientX - startX) > 3) moved = true;
    set('--fx', x + 'px'); set('--ft', Math.max(-14, Math.min(14, v * 18)) + 'deg');
  };
  const up = () => {
    if (!fox.classList.contains('is-drag')) return;
    fox.classList.remove('is-drag'); set('--ft', '0deg');
    if (!moved) { set('--ft', '-8deg'); setTimeout(() => set('--ft', '6deg'), 140); setTimeout(() => set('--ft', '0deg'), 300); }
  };
  const no = (e) => e.preventDefault();
  fox.addEventListener('pointerdown', down); fox.addEventListener('pointermove', move);
  fox.addEventListener('pointerup', up); fox.addEventListener('pointercancel', up); fox.addEventListener('dragstart', no);
  return () => { fox.removeEventListener('pointerdown', down); fox.removeEventListener('pointermove', move); fox.removeEventListener('pointerup', up); fox.removeEventListener('pointercancel', up); fox.removeEventListener('dragstart', no); };
}
