// "What to work on": the list of skills after a lesson or a practice quiz, each marked "Got it" or "Needs work", with the
// mistake made most and a way to practice what was missed. Used by js/views/learn.js and js/views/ap.js.
import { esc, tex } from '../util.js';
import { MISTAKES } from '../content/em/mistakes.js';

/**
 * rows: one per question, { skill, first (right on the first try), template, mistakes: [ids] }.
 * Returns the skills in order, with weak ones first, the mistake made most, and the templates to practice.
 */
export function weakPoints(rows) {
  const by = new Map(), count = new Map();
  for (const r of rows) {
    for (const m of r.mistakes || []) if (MISTAKES[m]) count.set(m, (count.get(m) || 0) + 1);
    if (!r.skill) continue;
    const s = by.get(r.skill) || { skill: r.skill, n: 0, right: 0, templates: [] };
    s.n++; if (r.first) s.right++; else if (r.template) s.templates.push(r.template);
    by.set(r.skill, s);
  }
  const skills = [...by.values()].map((s) => ({ ...s, ok: s.right === s.n }));
  const top = [...count].sort((a, b) => b[1] - a[1])[0];
  return { skills: [...skills.filter((s) => !s.ok), ...skills.filter((s) => s.ok)], templates: [...new Set(skills.flatMap((s) => s.templates))], mistake: top ? { id: top[0], n: top[1] } : null };
}

/** action(templates): the HTML of the practice button or link, or '' when there is nothing to practice. */
export function weakPointsHTML(rows, action) {
  const w = weakPoints(rows), bad = w.skills.filter((s) => !s.ok).length;
  if (!w.skills.length) return '';
  const m = w.mistake && MISTAKES[w.mistake.id];
  return `<section class="wp" aria-label="What to work on"><h3>${bad ? 'What to work on' : 'You’ve got every skill here'}</h3>
    <ul>${w.skills.map((s) => `<li class="${s.ok ? 'hit' : 'miss'}"><span>${tex(esc(s.skill))}</span>${s.n > 1 ? `<small>${s.right} of ${s.n} right</small>` : ''}<b>${s.ok ? 'Got it' : 'Needs work'}</b></li>`).join('')}</ul>
    ${m ? `<p class="wp-m"><b>${w.mistake.n > 1 ? 'The mistake you made most:' : 'A mistake to watch for:'}</b> ${esc(m.name.charAt(0).toLowerCase() + m.name.slice(1))}. ${tex(m.fix)}</p>` : ''}
    ${bad && w.templates.length ? action(w.templates) : ''}</section>`;
}
