// Progress fill: a bar grows from its start value to its end value with transform: scaleX (never width),
// 900 ms after a 250 ms delay, once, when it's on screen. Without motion it just shows the end value.
import { onceVisible, motionOk } from './motion.js';

const clamp = (n) => Math.max(0, Math.min(1, n));
/** A bar inside a track. from/to are 0 to 100; color is a CSS value such as var(--green). */
export const fillBar = (from, to, color = 'var(--green)') =>
  `<i class="fill-bar from" style="--from:${clamp((from ?? to) / 100)};--to:${clamp(to / 100)};background:${color}"></i>`;

/** Start every pending bar inside root as it comes into view. Returns a cleanup. */
export function runFills(root) {
  const stops = [...root.querySelectorAll('.fill-bar.from')].map((bar) => {
    if (!motionOk()) { bar.classList.remove('from'); return () => {}; }
    return onceVisible(bar, () => requestAnimationFrame(() => { bar.classList.add('go-fill'); bar.classList.remove('from'); }), 0.5);
  });
  return () => stops.forEach((s) => s());
}
