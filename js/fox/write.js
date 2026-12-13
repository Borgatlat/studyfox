// The fox "writes" its answer: words appear one after another instead of all at once. The answer is already complete and
// checked by then, so this is only how it's shown. Pictures, graphs and practice questions appear whole, when their turn comes.
import { motionOk } from '../ui/motion.js';
import { translating } from '../site-translate.js';

const LIMIT = 40, TICK = 30, MAX_MS = 7000;
const WHOLE = '.katex, .ft-fig, .ft-q, .ft-checked'; // shown in one piece

/** A chat title for the list: whole words, at most 40 characters. */
export function shortTitle(text, max = LIMIT) {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max), at = s[max] === ' ' ? max : cut.lastIndexOf(' ');
  return `${(at > max / 2 ? cut.slice(0, at) : cut).replace(/[\s.,;:!?-]+$/, '')}…`;
}

const still = () => !motionOk() || translating(); // Google translates whole sentences, so it needs them complete

/** Write out an answer that is already drawn in el. onStep runs as it grows, onDone once. Returns finish(), which shows the rest. */
export function writeOut(el, { onStep, onDone } = {}) {
  if (still()) { onDone?.(); return () => {}; }
  const units = [], boxes = [];
  (function walk(node) {
    for (const n of [...node.childNodes]) {
      if (n.nodeType === 3) {
        if (!n.data.trim()) continue;
        const parts = n.data.match(/\s*\S+\s*/g).map((w) => { const s = document.createElement('span'); s.className = 'ft-w'; s.textContent = w; return s; });
        n.replaceWith(...parts); units.push(...parts);
      } else if (n.nodeType === 1) {
        if (n.matches(WHOLE) || !n.firstChild) units.push(n);
        else { boxes.push(n); walk(n); }
      }
    }
  })(el);
  for (const n of [...units, ...boxes]) n.classList.add('ft-later');
  const log = el.closest('[aria-live]');
  log?.setAttribute('aria-busy', 'true'); // screen readers read the finished answer once, not word by word
  const start = performance.now(), per = Math.min(TICK, MAX_MS / Math.max(1, units.length));
  let shown = 0, over = false;
  const show = (to) => {
    for (; shown < to; shown++) for (let n = units[shown]; n && n !== el; n = n.parentElement) n.classList.remove('ft-later');
  };
  const finish = () => {
    if (over) return; over = true;
    clearInterval(timer); el.removeEventListener('click', finish);
    show(units.length);
    boxes.forEach((b) => b.classList.remove('ft-later'));
    el.querySelectorAll('.ft-w').forEach((s) => s.replaceWith(s.textContent));
    el.normalize();
    log?.removeAttribute('aria-busy');
    onDone?.();
  };
  const timer = setInterval(() => {
    show(Math.min(units.length, Math.ceil((performance.now() - start) / per)));
    if (shown >= units.length) finish(); else onStep?.();
  }, TICK);
  el.addEventListener('click', finish); // in a hurry? tap the answer
  return finish;
}

/** Type a short text into el, letter by letter. */
export function typeInto(el, text) {
  if (still()) { el.textContent = text; return; }
  let i = 0;
  el.textContent = ' ';
  const timer = setInterval(() => { el.textContent = text.slice(0, ++i); if (i >= text.length || !el.isConnected) clearInterval(timer); }, 28);
}
