import { $, esc, timeAgo, newSeed, toast } from '../util.js';
import { store } from '../store.js';
import { EXAMS, createExam, numberedTests } from '../exams.js';
import { startRun, hasInProgress } from './runner.js';
import { modal, confirmBox } from '../tools.js';

export function examsView(root) {
  const d = store.data();
  const card = (key, tone) => {
    const e = EXAMS[key];
    const mods = e.modules.filter((m) => !m.break);
    const q = mods.reduce((s, m) => s + m.count, 0);
    const min = mods.reduce((s, m) => s + m.minutes, 0);
    const past = d.attempts.filter((a) => a.examKey === key);
    return `<button type="button" class="qb-rt short ex-card ${tone}" data-start="${key}">
      <b class="k">${e.test}${past.length ? ` · BEST ${Math.max(...past.map((a) => a.headline))}` : ''}</b><b>${esc(e.title)}</b><span>${esc(e.blurb)}</span>
      <span class="qb-chips"><i>${q} questions</i><i>${min} min</i>${mods.length > 1 ? `<i>${mods.length} parts</i>` : ''}</span>
    </button>`;
  };
  const past = d.attempts.filter((a) => a.kind === 'exam');
  // Numbered full-length tests: each is a fixed test, marked once you've taken it.
  const numbered = (test) => `<div class="ex-num">${numberedTests(test).map((t) => {
    const done = past.filter((a) => a.examKey === t.key && a.seed === t.seed);
    const best = done.length ? Math.max(...done.map((a) => a.headline)) : null;
    return `<button type="button" class="ex-n${best != null ? ' taken' : ''}" data-start="${t.key}" data-seed="${t.seed}"><span class="n">${t.n}</span><span class="l">Practice test ${t.n}</span><span class="s">${best != null ? `Best ${best}` : 'Not taken'}</span></button>`;
  }).join('')}</div>`;
  root.innerHTML = `
  <div class="qb ptl sf-wrap">
    <div class="qb-head">
      <div><h1 class="qb-h1">Practice tests</h1><p class="sf-lead">Timed and scored like test day, with a <b>Desmos calculator</b>, reference sheet, answer eliminator and mark for review. SAT tests are <b>adaptive</b>: Module 1 sets the difficulty of Module 2.</p></div>
      <div class="ex-code"><label for="code">Have a test code from a friend?</label><span><input id="code" placeholder="SAT-FULL-48213" autocomplete="off"><button type="button" class="go" id="codeGo">Take that test</button></span></div>
    </div>

    <section class="qb-sec">
      <h2 class="qb-h2">SAT. <span>98 questions, 2 hours 14 minutes, scored 400 to 1600.</span></h2>
      ${numbered('SAT')}
      <h3 class="ex-h3">Half tests and single sections</h3>
      <div class="qb-act">${[['sat-half-math', 'blue'], ['sat-half-rw', 'sand'], ['sat-full', 'mint'], ['sat-half', 'paper'], ['sat-math', 'blue2'], ['sat-rw', 'sand']].map(([k, t]) => card(k, t)).join('')}</div>
    </section>

    <section class="qb-sec">
      <h2 class="qb-h2">ACT. <span>English, Math, Reading and Science at real length and timing, scored 1 to 36.</span></h2>
      ${numbered('ACT')}
      <h3 class="ex-h3">Half tests and single sections</h3>
      <div class="qb-act">${[['act-half-math', 'blue'], ['act-half-english', 'mint'], ['act-half-reading', 'sand'], ['act-half-science', 'paper'], ['act-full', 'blue2'], ['act-half', 'mint'], ['act-english', 'mint'], ['act-math', 'blue'], ['act-reading', 'sand'], ['act-science', 'paper']].map(([k, t]) => card(k, t)).join('')}</div>
    </section>

    <section class="qb-sec">
      <h2 class="qb-h2">Your past tests</h2>
      ${past.length ? `<div class="hd-rows">${past.map((a) => `<a class="hd-row" href="#/results/${a.id}"><span class="hd-row-t"><b>${esc(a.title)}</b><span>${timeAgo(a.date)} · Code <span class="mono">${codeFor(a.examKey, a.seed)}</span></span></span><span class="hd-score">${a.headline}</span></a>`).join('')}</div>` : '<p class="hd-empty">Your finished tests show up here.</p>'}
    </section>
  </div>`;
  async function begin(key, seed = newSeed()) {
    if (hasInProgress() && !(await confirmBox(store.data().pausedTest ? 'You have practice in progress and a paused test. Starting a new test will discard both.' : 'You already have a test in progress. Starting a new one will discard it.', { ok: 'Start new test', danger: true }))) return;
    const e = EXAMS[key];
    const m = modal(`
      <p>You're about to start <b>${esc(createExam(key, seed).title)}</b>.</p>
      <ul class="bullets">
        <li>Each ${e.test === 'SAT' ? 'module' : 'section'} is timed. When time runs out, you move on automatically.</li>
        ${e.test === 'SAT' ? '<li>Module 2 adapts to how you did on Module 1.</li>' : ''}
        <li>Use <b>More → Save and exit</b> to pause. You can resume from your dashboard.</li>
        <li>Test code: <b class="mono">${codeFor(key, seed)}</b>. Share it so friends can take the exact same test.</li>
      </ul>
      <div class="row end gap"><button class="btn ghost" data-close>Cancel</button><button class="btn primary" id="begin">Begin test</button></div>`, { title: 'Ready?' });
    $('#begin', m.el).onclick = () => { m.close(); startRun({ ...createExam(key, seed), feedback: false }); };
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-start]');
    if (b) begin(b.dataset.start, b.dataset.seed ? +b.dataset.seed : undefined);
    if (e.target.id === 'codeGo') {
      const parsed = parseCode($('#code', root).value);
      if (!parsed) return toast('That test code is not valid.', 'bad');
      begin(parsed.key, parsed.seed);
    }
  });
}

export const codeFor = (key, seed) => (key && seed != null ? `${key.toUpperCase()}-${seed}` : '—');
function parseCode(s) {
  const m = String(s).trim().toUpperCase().match(/^([A-Z]+(?:-[A-Z]+)+)-(\d+)$/);
  if (!m) return null;
  const key = m[1].toLowerCase();
  return EXAMS[key] ? { key, seed: +m[2] } : null;
}
