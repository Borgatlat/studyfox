// Taking a mock exam, its results and the print version (canvas: MockExam, MockResults, MockPrint). One simple font throughout.
import { esc, fmtTime, toast } from '../util.js';
import { confirmBox, modal } from '../tools.js';
import { sfIcon } from '../ui/icon.js';
import { md } from '../fox/render.js';
import { checkTyped } from '../mock-math.js';
import { answered, finishExam, getExam, newRun, saveExam, scoreExam, weakTopics } from '../mock.js';
import { mockCall } from '../mock-api.js';
import { another, retake } from './mock.js';

const L = 'ABCDE';
const some = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const line = (s) => md(s).replace(/^<p>([\s\S]*)<\/p>$/, '$1'); // math and bold, without a paragraph around it
const missing = (root) => { root.innerHTML = '<div class="page mck"><div class="mck-empty"><h2>This exam isn’t on this device</h2><p>Mock exams are saved only on the device where you made them.</p><a class="go" href="#/mock">My mock exams</a></div></div>'; };
const given = (q) => (q.units ? ` ${esc(q.units)}` : '');

// ---------- Take it ----------
export function mockExamView(root, { id }) {
  const e = getExam(id);
  if (!e) return missing(root);
  if (e.run?.done) { location.replace(`#/mock/${id}/results`); return; }
  e.run ||= newRun();
  const run = e.run, practice = e.mode === 'practice', left0 = e.minutes * 60;
  let showTime = true, from = Date.now(), base = run.used, warned = false, ended = false, lastSave = 0;
  const save = () => { run.used = now(); lastSave = Date.now(); if (!saveExam(e)) toast('This device is out of space, so your answers may not be saved.'); };
  const now = () => base + Math.round((Date.now() - from) / 1000); // real time, so a slow background tab doesn't matter
  const clock = () => (e.minutes ? fmtTime(Math.max(0, left0 - now())) : fmtTime(now()));
  const count = () => e.questions.filter((q) => answered(run, q)).length;
  document.body.classList.add('focus-page');

  const checkHTML = (q) => {
    if (!run.checked[q.n]) return '';
    const ok = q.type === 'mc' ? run.answers[q.n] === q.answer : checkTyped(q, run.answers[q.n]);
    if (ok === true) return '<p class="mck-res good" role="status">Right.</p>';
    if (ok === false) return `<p class="mck-res bad" role="status">Not yet.${q.type === 'mc' && q.why?.[run.answers[q.n]] ? ` ${line(q.why[run.answers[q.n]])}` : ' Try again, or use a hint.'}</p>`;
    return '<p class="mck-res" role="status">We can’t check this one automatically. You’ll score it with the point guide at the end.</p>';
  };
  const qHTML = (q) => {
    const a = run.answers[q.n], h = run.hints[q.n] || 0;
    return `<li class="mck-q" id="q${q.n}"><div class="mck-qh"><b>${q.n}.</b><div class="mck-stem">${md(q.stem)}</div><span>(${some(q.points, 'pt')})</span></div>
      ${q.type === 'mc' ? `<div class="mck-choices" role="radiogroup" aria-label="Question ${q.n}">${q.choices.map((c, i) => `<button type="button" role="radio" aria-checked="${a === i}" data-pick="${q.n}" data-i="${i}"><i>${L[i]}</i><span>${line(c)}</span></button>`).join('')}</div>`
        : q.type === 'short' ? `<p class="mck-n">Work on paper, then type your final answer.</p><label class="mck-ans"><span>Final answer</span><input data-a="${q.n}" value="${esc(a ?? '')}" autocomplete="off" autocapitalize="off" spellcheck="false">${q.units ? `<em>${esc(q.units)}</em>` : ''}</label>`
          : `<label class="mck-ans free"><span>Work here or on paper</span><textarea data-a="${q.n}" rows="5">${esc(a ?? '')}</textarea></label>`}
      ${h ? `<ol class="mck-hints">${q.hints.slice(0, h).map((x) => `<li>${line(x)}</li>`).join('')}</ol>` : ''}<div data-check="${q.n}">${checkHTML(q)}</div>
      <div class="mck-row">${practice ? `${q.type === 'free' ? '' : `<button type="button" class="go sm line" data-ck="${q.n}">Check</button>`}${q.hints.length ? `<button type="button" class="go sm line" data-hint="${q.n}"${h >= q.hints.length ? ' disabled' : ''}>${h ? `Next hint (${h} of ${q.hints.length})` : 'Hint'}</button>` : ''}` : ''}<button type="button" class="go sm ghost" data-mark="${q.n}" aria-pressed="${!!run.marked[q.n]}">${run.marked[q.n] ? 'Marked for review' : 'Mark for review'}</button></div></li>`;
  };
  const navHTML = () => e.questions.map((q) => `<button type="button" data-go="${q.n}" class="${answered(run, q) ? 'on' : ''}${run.marked[q.n] ? ' mk' : ''}" aria-label="Question ${q.n}${answered(run, q) ? ', answered' : ''}${run.marked[q.n] ? ', for review' : ''}">${q.n}</button>`).join('');
  root.innerHTML = `<div class="mck mck-take"><header class="mck-bar"><a href="#/mock" class="go sm ghost">Leave</a><div class="t"><b>${esc(e.title)}</b><span>${practice ? 'Practice mode' : 'Test mode'} · <span id="mckN"></span> of ${e.questions.length} answered</span></div><span class="mck-clock" id="mckT" role="timer"></span><button type="button" class="go sm ghost" id="mckHide">Hide timer</button><button type="button" class="go sm green" data-fin>Finish</button></header>
    <div class="mck-paperwrap"><main class="mck-paper"><p class="k">${esc([e.class, e.unit].filter(Boolean).join(' · '))}</p><h1>Practice exam</h1><p class="mck-n">${some(e.questions.length, 'question')} · ${e.questions.reduce((n, q) => n + q.points, 0)} points · ${e.minutes ? `${e.minutes} minutes` : 'no timer'}</p>
      <p class="mck-n">${e.demo ? 'A sample exam written by StudyFox, shown on localhost.' : `Written by AI for StudyFox. ${esc(e.from)}. New questions, not your teacher’s.`} ${practice ? 'Hints and checks don’t change your score.' : 'Hints are off in test mode. You’ll see every worked solution when you finish.'}${e.minutes ? ' Leaving pauses the clock.' : ''}</p>
      <ol class="mck-qs">${e.questions.map(qHTML).join('')}</ol><button type="button" class="go green mck-go" data-fin>Finish and see results</button></main>
      <aside class="mck-nav"><h2>Questions</h2><div class="mck-nums" id="mckNums"></div><p class="mck-n"><i class="on"></i> Answered <i class="mk"></i> For review</p></aside></div></div>`;
  const $ = (s) => root.querySelector(s);
  const status = () => { $('#mckN').textContent = count(); $('#mckNums').innerHTML = navHTML(); };
  const redraw = (n) => { $(`#q${n}`).outerHTML = qHTML(e.questions[n - 1]); };
  function tick() {
    $('#mckT').textContent = showTime ? clock() : '';
    if (Date.now() - lastSave > 10000) save();
    if (!e.minutes || ended) return;
    const left = left0 - now();
    if (left <= 300 && left > 0 && left0 > 300 && !warned) { warned = true; toast('5 minutes left.'); }
    if (left <= 0) { toast('Time’s up.'); end(); }
  }
  function end() { ended = true; clearInterval(iv); document.querySelector('.modal-wrap')?.remove(); run.used = e.minutes ? Math.min(left0, now()) : now(); finishExam(e); location.hash = `#/mock/${id}/results`; }
  root.addEventListener('click', async (ev) => {
    const t = ev.target.closest('button'); if (!t) return;
    const s = t.dataset;
    if (s.pick) { const n = +s.pick; run.answers[n] = run.answers[n] === +s.i ? undefined : +s.i; delete run.checked[n]; save(); redraw(n); status(); root.querySelector(`[data-pick="${n}"][data-i="${s.i}"]`)?.focus(); }
    if (s.ck) { const n = +s.ck; if (!answered(run, e.questions[n - 1])) return toast('Answer it first.'); run.checked[n] = true; save(); redraw(n); $(`[data-ck="${n}"]`)?.focus(); }
    if (s.hint) { const n = +s.hint; run.hints[n] = (run.hints[n] || 0) + 1; save(); redraw(n); $(`[data-hint="${n}"]`)?.focus(); }
    if (s.mark) { const n = +s.mark; run.marked[n] = !run.marked[n]; save(); redraw(n); status(); $(`[data-mark="${n}"]`)?.focus(); }
    if (s.go) $(`#q${s.go}`).scrollIntoView({ block: 'start' });
    if (t.id === 'mckHide') { showTime = !showTime; t.textContent = showTime ? 'Hide timer' : 'Show timer'; tick(); }
    if ('fin' in s) { const blank = e.questions.length - count(); if (!blank || await confirmBox(`${some(blank, 'question')} ${blank === 1 ? 'is' : 'are'} blank on screen. Finish anyway? Work on paper can still be scored at the end.`, { ok: 'Finish' })) if (!ended) end(); }
  });
  root.addEventListener('input', (ev) => { const n = ev.target.dataset.a; if (!n) return; run.answers[n] = ev.target.value.slice(0, 4000); delete run.checked[n]; const c = $(`[data-check="${n}"]`); if (c) c.innerHTML = ''; status(); });
  root.addEventListener('change', (ev) => { if (ev.target.dataset.a) save(); });
  status();
  const iv = setInterval(tick, 1000); tick();
  return () => { clearInterval(iv); document.body.classList.remove('focus-page'); if (!ended && getExam(id)) save(); };
}

// ---------- Results ----------
export function mockResultsView(root, { id }) {
  const e = getExam(id);
  if (!e) return missing(root);
  if (!e.run?.done) { location.replace(`#/mock/${id}`); return; }
  let show = null; const open = new Set();
  const draw = () => {
    const s = scoreExam(e), weak = weakTopics(s), best = [...s.topics].reverse().find((t) => t.p >= 80), missed = s.rows.filter((r) => r.state !== 'right');
    show ??= missed.length ? 'missed' : 'all';
    const rows = show === 'all' ? s.rows : missed;
    const summary = s.toScore ? `Score ${some(s.toScore, 'question')} below to finish your result.` : weak.length ? `${best ? `Strong on ${best.topic.toLowerCase()}. ` : ''}Work on ${weak.slice(0, 2).map((t) => t.toLowerCase()).join(' and ')} next.` : 'Every topic is at 80% or more.';
    root.innerHTML = `<div class="page mck"><div class="mck-crumb"><a href="#/mock">My mock exams</a><span aria-hidden="true">/</span><span>${esc(e.title)}</span></div>
      <div class="mck-rtop"><section class="mck-hero"><span class="k">Your result${e.demo ? ' (sample exam)' : ''}</span><h1>${s.right} of ${e.questions.length}</h1><p>${s.got} of ${s.of} points${s.toScore ? ' so far' : ''} · ${Math.max(1, Math.round(e.run.used / 60))}${e.minutes ? ` of ${e.minutes}` : ''} min · ${e.mode === 'practice' ? 'Practice' : 'Test'} mode</p><h2>${esc(summary)}</h2>
        <div class="mck-row">${weak.length ? '<button type="button" class="go" id="mckWeak">Make an exam on my weak topics</button>' : ''}<button type="button" class="go dark" id="mckRe">Retake</button><a class="go dark" href="#/mock/${id}/print">Print with answers</a></div></section>
        <section class="mck-box mck-topics"><h2>By topic</h2>${s.topics.length ? s.topics.map((t) => `<div><p><b>${esc(t.topic)}</b><span>${t.got} of ${t.of} points</span></p><span class="mck-prog"><i class="${t.p < 60 ? 'low' : t.p < 80 ? 'mid' : ''}" style="width:${t.p}%"></i></span></div>`).join('') : '<p>Score your answers to see this.</p>'}<a href="#/plan">See my study plan</a></section></div>
      <div class="mck-top mck-all"><h2>Every question, worked out</h2><div class="mck-chips" role="group" aria-label="Show"><button type="button" class="mck-chip" data-show="missed" aria-pressed="${show === 'missed'}">Missed or to score (${missed.length})</button><button type="button" class="mck-chip" data-show="all" aria-pressed="${show === 'all'}">All ${e.questions.length}</button></div></div>
      ${rows.length ? `<ol class="mck-out">${rows.map(rowHTML).join('')}</ol>` : '<p class="mck-n">Nothing missed.</p>'}</div>`;
  };
  function rowHTML({ q, state, got, of }) {
    const a = e.run.answers[q.n], has = answered(e.run, q), ticks = e.run.self[q.n], auto = q.type === 'short' ? checkTyped(q, a) : null;
    const isOpen = open.has(q.n) || state === 'self';
    const yours = !has ? 'Nothing typed' : q.type === 'mc' ? `${L[a]}&nbsp; ${line(q.choices[a])}` : esc(a) + (q.type === 'short' ? given(q) : '');
    return `<li class="mck-r ${state}"><p class="k">QUESTION ${q.n} · ${esc(q.topic)} <b>${{ right: 'Right', wrong: 'Missed', part: 'Part credit', self: 'Score this one' }[state]} · ${state === 'self' ? `${of} points` : `${got} of ${of}`}</b></p><div class="mck-stem">${md(q.stem)}</div>
      <dl class="mck-ya"><dt>Your answer</dt><dd class="pre">${yours}</dd>${state === 'right' && !ticks ? '' : `<dt>${q.grade === 'self' ? 'Model answer' : 'Right answer'}</dt><dd><b>${q.type === 'mc' ? `${L[q.answer]}&nbsp; ` : ''}${line(q.answerText)}</b></dd>`}</dl>
      ${state !== 'right' && has && q.type === 'mc' && q.why?.[a] ? `<div class="mck-why"><b>What went wrong</b>${md(q.why[a])}</div>` : ''}${state !== 'right' && q.mistake ? `<div class="mck-why amber"><b>Common mistake</b>${md(q.mistake)}</div>` : ''}
      ${q.type !== 'mc' && auto !== true ? `<fieldset class="mck-guide"><legend>${state === 'self' ? (q.type === 'short' && has ? 'We couldn’t check this automatically. Compare it, then give yourself points' : 'Compare your work, then give yourself points') : 'Your points'}</legend>${q.guide.map((g, i) => `<label><input type="checkbox" data-tick="${q.n}" data-i="${i}"${ticks?.[i] ? ' checked' : ''}><span>${line(g.what)}</span><em>${some(g.points, 'pt')}</em></label>`).join('')}${state === 'self' ? `<button type="button" class="go sm line" data-zero="${q.n}">None of these</button>` : ''}</fieldset>` : ''}
      ${isOpen ? `<div class="mck-sol"><ol>${q.steps.map((x) => `<li>${line(x)}</li>`).join('')}</ol><p class="mck-n">${e.demo ? 'Sample question, written by us.' : q.checked === 'twice' ? 'Checked: solved twice by AI, and both answers match.' : 'Checked: read a second time by AI. Ask your teacher if something looks off.'}</p></div>` : ''}
      <div class="mck-row">${state === 'self' ? '' : `<button type="button" class="go sm line" data-sol="${q.n}" aria-expanded="${isOpen}">${isOpen ? 'Hide the solution' : 'See the solution'}</button>`}<button type="button" class="go sm ghost" data-rep="${q.n}">Report a problem</button></div></li>`;
  }
  root.addEventListener('click', (ev) => {
    const t = ev.target.closest('button'); if (!t) return;
    const s = t.dataset;
    if (s.show) { show = s.show; draw(); }
    if (s.sol) { const n = +s.sol; open.has(n) ? open.delete(n) : open.add(n); draw(); root.querySelector(`[data-sol="${n}"]`)?.focus(); }
    if (s.zero) { e.run.self[s.zero] = e.questions[s.zero - 1].guide.map(() => false); open.add(+s.zero); saveExam(e); draw(); }
    if (t.id === 'mckRe') retake(id);
    if (t.id === 'mckWeak') another(e, { topics: weakTopics(scoreExam(e)) }, t);
    if (s.rep) reportBox(e, e.questions[s.rep - 1]);
  });
  root.addEventListener('change', (ev) => {
    const { tick, i } = ev.target.dataset; if (!tick) return;
    const q = e.questions[tick - 1], l = e.run.self[tick] || q.guide.map(() => false);
    l[i] = ev.target.checked; e.run.self[tick] = l; open.add(q.n); if (show === 'missed') show = scoreExam(e).rows[tick - 1].state === 'right' ? 'all' : show;
    saveExam(e); draw(); root.querySelector(`[data-tick="${tick}"][data-i="${i}"]`)?.focus();
  });
  draw();
}

function reportBox(e, q) {
  const m = modal(`<p>What’s wrong with question ${q.n}? We get the question and your reason, not your name.</p><div class="mck-reasons">${['The answer is wrong', 'The question is unclear', 'It’s not on my topic', 'It looks copied', 'Something else'].map((r) => `<button type="button" class="btn" data-r="${r}">${r}</button>`).join('')}</div>`, { title: 'Report a problem' });
  m.el.addEventListener('click', async (ev) => {
    const r = ev.target.closest('[data-r]')?.dataset.r; if (!r) return;
    m.el.querySelectorAll('[data-r]').forEach((b) => { b.disabled = true; });
    try { const { n, why, guide, ...rest } = q; await mockCall({ action: 'report', reason: r, class: e.class, question: rest }); toast(e.demo ? 'Sample only: nothing was sent from localhost.' : 'Thanks. We’ll look at it.'); } catch (x) { toast(x.message); }
    m.close();
  });
}

// ---------- Print (the browser's print window also saves a PDF) ----------
export function mockPrintView(root, { id }) {
  const e = getExam(id);
  if (!e) return missing(root);
  let key = true;
  const total = e.questions.reduce((n, q) => n + q.points, 0), foot = `<p class="mck-foot">Practice exam made with StudyFox${e.demo ? ' (sample)' : ' and AI'}. Not your teacher’s test.</p>`;
  const head = (t) => `<div class="mck-ph"><div><p>${esc([e.class, e.unit].filter(Boolean).join(' · '))}</p><h1>${t}</h1></div><p>${e.minutes ? `${e.minutes} minutes · ` : ''}${some(e.questions.length, 'question')}</p></div>`;
  const draw = () => {
    root.innerHTML = `<div class="mck mck-print"><div class="mck-pbar no-print"><a href="#/mock${e.run?.done ? `/${id}/results` : ''}">Back</a><label><input type="checkbox" id="mckKey"${key ? ' checked' : ''}> Add the answer key on its own page</label><button type="button" class="go" id="mckP">Print or save as PDF</button></div>
      <section class="mck-sheet"><div class="mck-name"><span>Name</span><span>Date</span><span>Score &nbsp; &nbsp; &nbsp; / ${total}</span></div>${head('Practice exam')}<p class="mck-n">Circle one answer for multiple choice. Show your work for the rest.</p>
        <ol>${e.questions.map((q) => `<li class="${q.type}"><b>${q.n}.</b><div><div class="mck-stem">${md(q.stem)}</div>${q.type === 'mc' ? `<div class="mck-pc">${q.choices.map((c, i) => `<span><i>${L[i]}</i>${line(c)}</span>`).join('')}</div>` : `<div class="gap"></div>${q.type === 'short' ? `<p class="fin">Answer: <span></span>${given(q)}</p>` : ''}`}</div><em>(${q.points})</em></li>`).join('')}</ol>${foot}</section>
      ${key ? `<section class="mck-sheet key">${head('Answer key and worked solutions')}<p class="mck-n">Put this page away before you start.</p><ol>${e.questions.map((q) => `<li><b>${q.n}.</b><div><p><b>${q.type === 'mc' ? `${L[q.answer]}&nbsp; ` : ''}${line(q.answerText)}</b></p>${q.steps.map((s) => `<p>${line(s)}</p>`).join('')}${q.guide ? `<p class="mck-n">Points: ${q.guide.map((g) => `${line(g.what)} (${g.points})`).join('; ')}</p>` : ''}</div></li>`).join('')}</ol>${foot}</section>` : ''}</div>`;
  };
  root.addEventListener('change', (ev) => { if (ev.target.id === 'mckKey') { key = ev.target.checked; draw(); } });
  root.addEventListener('click', (ev) => { if (ev.target.id === 'mckP') print(); });
  draw();
}
