// Score report (canvas: ScoreReport). Every result page: practice sets, sections and full practice tests.
import { esc, fmtTime, DIFF_LABEL } from '../util.js';
import { store } from '../store.js';
import { regen, SECTIONS } from '../gen/index.js';
import { isCorrect } from '../exams.js';
import { level } from '../skills.js';
import { reviewHTML, answerText, correctText } from '../qview.js';
import { launchPractice } from './practice.js';
import { codeFor } from './exams.js';
import { sfIcon, uiIcon } from '../ui/icon.js';

const tone = (c, t) => level(c, t).tone; // gray when there are fewer than 5 questions

export function resultsView(root, { id }) {
  const a = store.getAttempt(id);
  if (!a) { root.innerHTML = `<div class="sr sf-wrap"><h1 class="qb-h1">Result not found</h1><p class="sf-lead">It may have been made on another device.</p><p><a class="go green" href="#/dashboard">Back to Home</a></p></div>`; return; }
  const mods = a.modules.map((m) => ({ ...m, questions: m.qids.map(regen) }));
  const rows = mods.flatMap((m, mi) => m.questions.map((q, i) => ({ q, mi, i, a: m.answers[i], marked: m.marked.includes(i), ok: q && isCorrect(q, m.answers[i]) }))).filter((r) => r.q);
  const misses = rows.filter((r) => !r.ok);
  const st = { filter: misses.length ? 'wrong' : 'all', open: misses[0] ? `${misses[0].mi}-${misses[0].i}` : null };
  const secNames = SECTIONS[a.test] || {};
  const isExam = a.kind === 'exam';
  const label = (r) => `${mods.length > 1 ? `M${r.mi + 1}·` : 'Q'}${r.i + 1}`;
  const mins = Math.max(1, Math.round((a.timeSpent || 0) / 60));

  const byDomain = {};
  rows.forEach(({ q, ok }) => { const k = q.section + '|' + q.domain; const d = (byDomain[k] ||= { sec: q.section, dom: q.domain, c: 0, t: 0 }); d.t++; if (ok) d.c++; });
  const byDiff = [1, 2, 3].map((d) => { const r = rows.filter((x) => x.q.difficulty === d); return { d, c: r.filter((x) => x.ok).length, t: r.length }; }).filter((d) => d.t);
  const kicker = isExam ? esc(a.title) : mods.length === 1 ? esc(mods[0].name || a.title) : esc(a.title);
  const bar = (name, c, t) => `<div class="sr-bar"><div><span>${name}</span><b>${c} of ${t}</b></div><span class="qb-track light"><i class="${tone(c, t)}" style="width:${t ? (100 * c) / t : 0}%"></i></span></div>`;

  function draw() {
    const list = rows.filter((r) => st.filter === 'all' || (st.filter === 'wrong' && !r.ok) || (st.filter === 'marked' && r.marked));
    root.innerHTML = `
    <div class="sr sf-wrap">
      <nav class="sr-crumb" aria-label="Breadcrumb"><a href="#/${a.kind === 'exam' ? 'exams' : 'practice'}">${a.kind === 'exam' ? 'Practice tests' : 'SAT &amp; ACT'}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(a.title)} results</span></nav>

      <div class="sr-top">
        <div class="sr-main">
          <span class="sr-k">${kicker}</span>
          <h1 class="sr-h1">${a.correct} of ${a.total} correct</h1>
          <p class="sf-lead">Took <b>${mins} minute${mins === 1 ? '' : 's'}</b>${a.timeSpent ? ` (${fmtTime(a.timeSpent)})` : ''}.${misses.length ? ` Your ${misses.length} miss${misses.length === 1 ? ' is' : 'es are'} saved to your <a href="#/review">review set</a>.` : ' No misses. <b>Nice work.</b>'}</p>
          <div class="sr-strip" aria-label="Each question, right or wrong">${rows.map((r) => `<button type="button" class="${r.ok ? 'ok' : 'no'}" data-jump="${r.mi}-${r.i}" title="Question ${r.i + 1}${mods.length > 1 ? `, module ${r.mi + 1}` : ''}, ${r.ok ? 'correct' : 'missed'}">${r.i + 1}</button>`).join('')}</div>
          <p class="sr-meta">${new Date(a.date).toLocaleString()}${a.seed ? ` · Test code <span class="mono">${codeFor(a.examKey, a.seed)}</span>` : ''}</p>
        </div>
        <div class="sr-score">
          ${isExam ? `<span class="sr-k">${esc(a.headlineLabel || 'Estimated score')}</span><b class="sr-big">${a.headline}</b>
            ${a.extra ? `<span class="sr-extra">${a.extra.label}: <b>${a.extra.value}</b></span>` : ''}
            <div class="sr-secs">${Object.entries(a.sections || {}).map(([k, s]) => `<div><span>${secNames[k] || k}</span><b>${s.score}</b><small>${s.correct}/${s.total} correct${s.route ? ` · ${s.route === 'hard' ? 'harder' : 'easier'} Module 2` : ''}</small></div>`).join('')}</div>
            <p>This is an <b>estimate</b>, not an official score. Real SAT and ACT scoring uses equating that isn't public.</p>`
          : `<span class="sr-k">Accuracy</span><b class="sr-big">${Math.round((100 * a.correct) / (a.total || 1))}%</b><p>${a.total} question${a.total === 1 ? '' : 's'} from the ${esc(a.test || '')} question bank. Keep going and your <b>accuracy by skill</b> fills in on the SAT &amp; ACT page.</p>`}
        </div>
      </div>

      <div class="sr-cols">
        <section class="sr-skills" aria-label="By skill">
          <h2 class="qb-h2">By skill</h2>
          <div class="sr-box">${Object.values(byDomain).map((d) => bar(`${esc(d.dom)}${Object.keys(secNames).length > 1 && isExam ? ` <small>${secNames[d.sec] || ''}</small>` : ''}`, d.c, d.t)).join('')}</div>
          ${byDiff.length > 1 ? `<h2 class="qb-h2 sr-h2b">By difficulty</h2><div class="sr-box">${byDiff.map((d) => bar(DIFF_LABEL[d.d], d.c, d.t)).join('')}</div>` : ''}
        </section>
        <section class="sr-missed" aria-label="Question review">
          <div class="sr-missed-h"><h2 class="qb-h2">${st.filter === 'wrong' ? 'What you missed' : st.filter === 'marked' ? 'Marked for review' : 'Every question'}</h2>
            <div class="qb-seg sm" role="group" aria-label="Show">${[['wrong', `Missed (${misses.length})`], ['all', `All (${rows.length})`], ['marked', `Marked (${rows.filter((r) => r.marked).length})`]].map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${st.filter === k}">${l}</button>`).join('')}</div></div>
          <div class="sr-list">${list.map((r) => {
            const k = `${r.mi}-${r.i}`, open = st.open === k;
            return `<div class="sr-item" id="q-${k}">
              <button type="button" class="sr-row" data-k="${k}" aria-expanded="${open}">
                <span class="dot ${r.ok ? 'ok' : 'no'}"></span><span class="n">${label(r)}</span>
                <span class="s">${esc(r.q.skill)}<small>${secNames[r.q.section] || ''} · ${DIFF_LABEL[r.q.difficulty] || ''}${r.marked ? ' · marked' : ''}</small></span>
                <span class="why">${r.ok ? 'Review' : 'See why'}</span>${uiIcon('chevron-down')}
              </button>
              ${open ? `<div class="sr-body"><p class="sr-ans">You picked <b class="${r.ok ? 'ok' : 'no'}">${answerText(r.q, r.a) || 'nothing'}</b>. The answer is <b class="ok">${correctText(r.q)}</b>.</p>${reviewHTML(r.q, r.a)}</div>` : ''}
            </div>`;
          }).join('') || `<p class="rv-empty">${st.filter === 'marked' ? 'You didn\'t mark any questions.' : 'Nothing missed. <b>Nice work.</b>'}</p>`}</div>
        </section>
      </div>

      <div class="sr-ctas">
        ${misses.length ? `<button type="button" class="go green lg" id="retryWrong">Practice my misses</button><a class="go lg" href="#/review">Open my review set</a>` : `<a class="go green lg" href="#/practice">Keep practicing</a>`}
        <a class="go ghost lg" href="#/practice">Back to SAT &amp; ACT</a>
      </div>
    </div>`;
  }

  root.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t || !root.contains(t)) return;
    if (t.dataset.f) { st.filter = t.dataset.f; return draw(); }
    if (t.id === 'retryWrong') {
      const qs = misses.map((r) => r.q);
      return launchPractice({ test: a.test, section: qs.every((q) => q.section === qs[0].section) ? qs[0].section : 'mixed', questions: qs, title: `Retry: ${a.title}` });
    }
    if (t.dataset.jump) {
      st.open = t.dataset.jump;
      const r = rows.find((x) => `${x.mi}-${x.i}` === t.dataset.jump);
      if (st.filter === 'wrong' && r?.ok) st.filter = 'all';
      if (st.filter === 'marked' && !r?.marked) st.filter = 'all';
      draw();
      return root.querySelector(`#q-${t.dataset.jump}`)?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    if (t.dataset.k) { st.open = st.open === t.dataset.k ? null : t.dataset.k; draw(); }
  });
  draw();
}
