// What the student is looking at, for "Ask your fox": the text of the study page that is on screen right now, with
// math as LaTeX. Only visible things are read, so hidden answers and explanations aren't sent.

const SKIP = '.ft-panel,.ft-fab,nav,header,footer,script,style,svg,button,.sr-only,[aria-hidden="true"]';

function visible(el) {
  if (el.closest(SKIP)) return false;
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) return false;
  const s = getComputedStyle(el);
  return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity !== 0;
}

/** Text of one element, with KaTeX turned back into $LaTeX$. */
function textOf(el) {
  let out = '';
  const walk = (n) => {
    if (n.nodeType === 3) { out += n.nodeValue; return; }
    if (n.nodeType !== 1) return;
    if (n.matches(SKIP) && !(n.tagName === 'BUTTON' && /^inline/.test(getComputedStyle(n).display))) return; // glossary words are inline buttons
    if (n.classList.contains('katex')) { const tex = n.querySelector('annotation[encoding="application/x-tex"]')?.textContent; out += tex ? ` $${tex.trim()}$ ` : n.textContent; return; }
    if (n.matches('input[type=radio]:checked,input[type=checkbox]:checked')) out += ' [selected] ';
    if (n.matches('[aria-pressed="true"],[aria-checked="true"],.selected,.picked,.chosen')) out += ' [selected] ';
    for (const c of n.childNodes) walk(c);
  };
  walk(el);
  return out.replace(/\s+/g, ' ').trim();
}

/** Up to max characters of what's on screen in main, top to bottom: every visible block of text, in page order. */
export function screenText(main = document.querySelector('#main'), max = 3500) {
  if (!main) return '';
  const blocks = [];
  const blockOf = (el) => { while (el !== main && /^inline/.test(getComputedStyle(el).display) && !el.classList.contains('katex-display')) el = el.parentElement; return el; };
  for (const el of main.querySelectorAll('*')) {
    if (el.closest(SKIP + ',.katex')) continue;
    const own = [...el.childNodes].some((c) => (c.nodeType === 3 && c.nodeValue.trim().length > 1) || (c.nodeType === 1 && c.classList.contains('katex')));
    if (!own) continue;
    const blk = blockOf(el);
    if (!blocks.includes(blk) && !blocks.some((x) => x.contains(blk))) {
      for (let i = blocks.length - 1; i >= 0; i--) if (blk.contains(blocks[i])) blocks.splice(i, 1); // keep the outer block
      blocks.push(blk);
    }
  }
  const lines = [];
  let used = 0;
  for (const el of blocks) {
    if (used > max) break;
    if (!visible(el)) continue;
    const t = textOf(el);
    if (t.length < 2) continue;
    lines.push(t); used += t.length + 1;
  }
  // Choices drawn as buttons (skipped above) still matter: read them too.
  const choices = [...main.querySelectorAll('button')].filter((b) => visible2(b) && b.closest('[role="group"],[class*="choice"],[class*="opt"]')).map((b) => `${/right|wrong|selected|picked|chosen/.test(b.className) || b.getAttribute('aria-pressed') === 'true' ? '[selected] ' : ''}${textOf2(b)}`).filter(Boolean).slice(0, 8);
  if (choices.length) lines.push(`Choices: ${choices.join(' | ')}`);
  return lines.join('\n').slice(0, max);
}
const visible2 = (b) => { const r = b.getBoundingClientRect(); return r.width && r.height && r.bottom > 0 && r.top < innerHeight && !b.closest('.ft-panel,.ft-fab,nav,header,footer'); };
function textOf2(b) { const c = b.cloneNode(true); c.querySelectorAll('.katex').forEach((k) => { const tex = k.querySelector('annotation[encoding="application/x-tex"]')?.textContent; k.replaceWith(tex ? `$${tex.trim()}$` : k.textContent); }); return c.textContent.replace(/\s+/g, ' ').trim(); }

/** The exact question, when an "Ask your fox about this question" button is on screen (it carries full details). */
export function questionOnScreen(main = document.querySelector('#main')) {
  const b = [...(main?.querySelectorAll('[data-fox]') || [])].find((x) => { const r = x.getBoundingClientRect(); return r.bottom > -200 && r.top < innerHeight + 200; });
  if (!b) return null;
  try { const c = JSON.parse(b.dataset.fox); return c.question ? c : null; } catch { return null; }
}
