// Build-your-own practice tests for AP Physics C: pick units and topics, how many questions and how long, take the test, then
// see the score, the weak topics and every answer explained. What goes into a test is decided in js/content/practice-test.js.
import { esc, fmtTime, timeAgo, toast, uid } from '../util.js';
import { store } from '../store.js';
import { dayKey } from '../days.js';
import { ptCoursesOf } from '../finals.js';
import { confirmBox, destroyCalculator, toggleCalculator } from '../tools.js';
import { openMistakes, noteMistake, noteRight } from '../misconceptions.js';
import { getCourse } from '../content/courses.js';
import { allFrqs, frqPoints } from '../content/frq.js';
import { PT_COURSES, MAX_FRQ, MAX_MC, FRQ_TOPICS, buildTest, courseOfTopic, frqsFor, lessonFor, openItem, paceFor, paceOf, pickList, scoreTest, titleOf, topicName, topicsFrom, weakOf } from '../content/practice-test.js';
import { apQuestions, recordAP, rich, solutionHTML } from './ap.js';
import { choiceBodyHTML, choiceHeadsHTML, choiceListClass, mistakeAt, mistakeIds, stemFigureHTML } from '../qextra.js';
import { showFrq } from '../ui/frq.js';
import { watchExplain } from '../ui/explain.js';
import { sfIcon, uiIcon } from '../ui/icon.js';

const L = 'ABCDE', KEY = 'sf_ptest_', KEEP = 20;
const some = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const PRESETS = [['One class period', 15, 1], ['Multiple choice only', 20, 0], ['Half an AP exam', 20, 2], ['A full AP exam', 40, 4]];

// ---------- saved tests, on this device (like mock exams). What you missed goes into your synced progress when you finish. ----------
const tests = () => { const v = store.readLocal(KEY, []); return Array.isArray(v) ? v : []; };
const getTest = (id) => tests().find((t) => t.id === id) || null;
const saveTest = (t) => { const l = tests(), i = l.findIndex((x) => x.id === t.id); if (i < 0) l.unshift(t); else l[i] = t; return store.writeLocal(KEY, l.slice(0, KEEP)); };
const removeTest = (id) => store.writeLocal(KEY, tests().filter((t) => t.id !== id));

let frqCache = null;
const loadAllFrqs = () => (frqCache ||= Promise.all(PT_COURSES.map(allFrqs)).then((l) => l.flat()).catch((e) => { frqCache = null; throw e; }));
const loadExtra = () => Promise.all(PT_COURSES.map((c) => apQuestions(c).catch(() => []))).then((l) => Object.fromEntries(PT_COURSES.map((c, i) => [c, l[i]])));
const message = (h, p, b) => `<div class="page mck"><div class="mck-empty"><h2>${h}</h2><p>${p}</p><a class="go" href="#/practice-test">${b}</a></div></div>`;

/** cfg: { topics, nMc, nFrq, mode, mins, pace: true for the AP exam's pace }. Saves the new test and returns it, or null. */
function makeTest(cfg, frqList, extra) {
  const d = store.data();
  const { mc, frqs } = buildTest({ ...cfg, frqList, extra, past: tests(), done: d.ap || {}, open: openMistakes(d), seed: Math.floor(Math.random() * 1e6) });
  if (!mc.length && !frqs.length) { toast('No questions fit these topics.'); return null; }
  const mins = cfg.pace ? paceOf(mc.length, frqs.map((id) => frqList.find((f) => f.id === id))) : cfg.mins;
  const t = { id: uid(), made: Date.now(), title: titleOf(cfg.topics), topics: cfg.topics, mode: cfg.mode, mins, cfg: { nMc: cfg.nMc, nFrq: cfg.nFrq, pace: !!cfg.pace }, mc, frqs, run: { used: 0, answers: {}, marked: {}, frq: {} }, done: 0 };
  if (!saveTest(t)) { toast('This device is out of space. Delete an old test first.'); return null; }
  return t;
}

// ---------- Build it ----------
/** #/practice-test, with ?final=<id on the finals plan>, ?c=ap-physics-c-em or ?t=1.1,8.3 to start with those topics, and &weak=1. */
export function practiceTestView(root) {
  const params = new URLSearchParams(location.hash.split('?')[1] || '');
  let list = pickList(), frqList = [], extra = {}, alive = true, touched = false;
  const ids = () => list.flatMap((c) => c.units.flatMap((u) => u.topics.map((t) => t.id)));
  const finals = (store.data().finals?.list || []).filter((f) => ptCoursesOf(f).length && (params.get('final') ? f.id === params.get('final') : f.date >= dayKey()));
  const start = () => {
    const all = ids(), t = (params.get('t') || '').split(',').filter((x) => all.includes(x)), c = params.get('c');
    if (t.length) return t;
    if (PT_COURSES.includes(c)) return all.filter((x) => courseOfTopic(x) === c);
    if (finals.length) return [...new Set(finals.flatMap((f) => topicsFrom(ptCoursesOf(f), f.topics, (cid) => getCourse(cid).lessons, list)))];
    return all.filter((x) => courseOfTopic(x) === PT_COURSES[0]);
  };
  let on = new Set(start());
  const open = new Set(), st = { mc: 15, frq: 1, time: 'pace', own: 50, mode: params.get('weak') ? 'weak' : 'mix' };
  const fit = () => frqsFor(frqList, [...on]), nFrq = () => Math.min(st.frq, fit().length, MAX_FRQ), pace = () => paceFor(st.mc, nFrq(), fit());
  const weakN = () => { const d = store.data(); return on.size ? buildTest({ topics: [...on], nMc: 0, nFrq: 0, mode: 'weak', past: tests(), done: d.ap || {}, open: openMistakes(d), extra }).weak : 0; };

  function unitHTML(u) {
    const n = u.topics.filter((t) => on.has(t.id)).length, all = u.topics.length, whole = all === 1 && u.topics[0].id[0] === 'u', isOpen = open.has(u.n);
    if (!all) return `<li class="pt-u off"><span><b>Unit ${u.n}</b> ${esc(u.name)}</span><small>Questions are coming</small></li>`;
    return `<li class="pt-u"><div class="pt-uh"><label><input type="checkbox" data-unit="${u.n}" ${n === all ? 'checked' : ''} ${n && n < all ? 'data-some' : ''}><span><b>Unit ${u.n}</b> ${esc(u.name)}</span></label>
      ${whole ? '<small>Whole unit</small>' : `<button type="button" class="pt-more" data-more="${u.n}" aria-expanded="${isOpen}" aria-label="Unit ${u.n}: pick topics">${n && n < all ? `${n} of ${all} topics` : some(all, 'topic')}${uiIcon('chevron-down')}</button>`}</div>
      ${isOpen && !whole ? `<ul class="pt-ts">${u.topics.map((t) => `<li><label><input type="checkbox" data-topic="${t.id}" ${on.has(t.id) ? 'checked' : ''}><span><b>${t.id}</b> ${esc(t.name)}</span></label></li>`).join('')}</ul>` : ''}</li>`;
  }
  const courseHTML = (c) => {
    const t = c.units.flatMap((u) => u.topics.map((x) => x.id)), full = t.every((x) => on.has(x));
    return `<div class="pt-c" role="group" aria-labelledby="h-${c.c}"><div class="pt-ch"><h3 id="h-${c.c}">${c.name === 'E&M' ? 'Electricity and Magnetism' : esc(c.name)}</h3><button type="button" class="fin-link" data-all="${c.c}" aria-label="${full ? 'Clear' : 'Pick all of'} ${esc(c.name)}">${full ? 'Clear' : 'Pick all'}</button></div><ul class="pt-us">${c.units.map(unitHTML).join('')}</ul></div>`;
  };
  const stepper = (id, label, v, max, hint) => `<div class="pt-step"><label for="pt-${id}"><b>${label}</b><small id="pt-${id}-n">${hint}</small></label><div><button type="button" data-step="${id}" data-d="-1" aria-label="Fewer: ${label}" ${v <= 0 ? 'disabled' : ''}>−</button><input id="pt-${id}" type="number" inputmode="numeric" min="0" max="${max}" value="${v}" data-num="${id}" aria-describedby="pt-${id}-n"><button type="button" data-step="${id}" data-d="1" aria-label="More: ${label}" ${v >= max ? 'disabled' : ''}>+</button></div></div>`;

  function draw(focus) {
    const y = scrollY, avail = fit().length, nf = nFrq(), weak = weakN(), past = tests(), ready = on.size && (st.mc || nf), m = st.time === 'none' ? 0 : st.time === 'own' ? st.own : pace();
    if (st.mode === 'weak' && !weak) st.mode = 'mix';
    const frqHint = !frqList.length ? 'Loading…' : avail ? `${avail} of ours ${avail === 1 ? 'fits' : 'fit'} the topics you picked.` : 'None fit these topics. Pick more topics in a unit.';
    root.innerHTML = `<div class="page mck pt">
      <div class="pln-title">${sfIcon('test', 56)}<div class="grow"><h1 class="qb-h1">Build a practice test</h1><p class="mck-sub">For AP Physics C. Pick what’s on your test, how many questions, and how long. Final on both Mechanics and E&amp;M? Mix them.</p></div></div>
      <div class="mck-cols"><div class="mck-main">
        <section class="mck-box pt-sec"><h2>1. What’s on your test?</h2><p>Tick whole units, or open a unit to pick its topics.</p>${list.map(courseHTML).join('')}</section>
        <section class="mck-box pt-sec"><h2>2. How long is it?</h2><p>Copy your real test, or start from one of these.</p>
          <div class="mck-chips" role="group" aria-label="Ready-made lengths">${PRESETS.map(([t, a, b], i) => `<button type="button" class="mck-chip" data-preset="${i}" aria-pressed="${st.mc === a && st.frq === b}">${t}</button>`).join('')}</div>
          ${stepper('mc', 'Multiple choice', st.mc, MAX_MC, `Up to ${MAX_MC} questions.`)}${stepper('frq', 'Free response', nf, Math.min(avail, MAX_FRQ), frqHint)}
          <h3 id="pt-tl">Time</h3><div class="mck-seg" role="group" aria-labelledby="pt-tl">${[['pace', `Exam pace, ${pace()} min`], ['own', 'My own time'], ['none', 'No timer']].map(([k, t]) => `<button type="button" data-time="${k}" aria-pressed="${st.time === k}">${t}</button>`).join('')}</div>
          ${st.time === 'own' ? `<label class="pt-own"><input id="pt-own" type="number" inputmode="numeric" min="5" max="300" value="${st.own}" data-num="own"> minutes</label>` : ''}</section>
        <section class="mck-box pt-sec"><h2>3. Which questions?</h2>
          <div class="mck-modes"><button type="button" data-mode="mix" aria-pressed="${st.mode === 'mix'}"><b>Like a real test</b><span>A mix of everything you picked. Bigger units get more questions.</span></button>
          <button type="button" data-mode="weak" aria-pressed="${st.mode === 'weak'}" ${weak ? '' : 'disabled'}><b>Mostly my weak points</b><span>${weak ? `About two thirds on the ${weak === 1 ? 'skill' : `${weak} skills`} you need to work on. The rest is a mix.` : 'Nothing missed here yet. Take a test first, and it finds your weak points.'}</span></button></div></section></div>
        <aside class="mck-side pt-side"><section class="mck-box mck-sum"><h2>Your test</h2><p>${on.size ? esc(titleOf([...on])) : 'Pick at least one unit.'}</p>
          <dl><dt>Multiple choice</dt><dd>${st.mc}</dd><dt>Free response</dt><dd>${nf}</dd><dt>Time</dt><dd>${m ? `${m} min` : 'No timer'}</dd></dl>
          <button type="button" class="go green mck-go" id="ptGo" ${ready ? '' : 'disabled'}>Start the test</button><p class="mck-n">${on.size && !ready ? 'Add at least one question.' : 'Answers stay hidden until you finish. Then you see your weak points, with every answer explained.'}</p></section></aside></div>
      ${past.length ? `<h2 class="pt-h">Your practice tests</h2><ul class="mck-list">${past.map((t) => `<li><div class="t"><a href="#/practice-test/${t.id}">${esc(t.title)}</a><span><span>${some(t.mc.length, 'question')}${t.frqs.length ? ` + ${t.frqs.length} free response` : ''}</span><span>${timeAgo(t.done || t.made)}</span></span></div>
        <div class="s"><b>${!t.done ? 'Not finished' : t.result.n ? `${t.result.right} of ${t.result.n}` : 'Done'}</b>${t.done && t.result.n ? '<span>multiple choice</span>' : ''}</div><div class="a"><a class="go sm line" href="#/practice-test/${t.id}">${t.done ? 'See results' : 'Continue'}</a><button type="button" class="go sm ghost" data-rm="${t.id}">Delete</button></div></li>`).join('')}</ul><p class="mck-n">Tests are saved on this device only. We keep your newest ${KEEP}.</p>` : ''}
      <p class="pln-n fin-foot">Finals coming up? <a href="#/finals">Make a finals study plan</a>.</p></div>`;
    root.querySelectorAll('[data-some]').forEach((x) => { x.indeterminate = true; });
    scrollTo(0, y);
    if (focus) root.querySelector(focus)?.focus({ preventScroll: true });
  }
  const pickAll = (l, yes) => { touched = true; l.forEach((x) => (yes ? on.add(x) : on.delete(x))); };
  const most = { mc: () => MAX_MC, frq: () => Math.min(fit().length, MAX_FRQ), own: () => 300 };
  const onChange = (e) => {
    const d = e.target.dataset;
    if (d.unit) { pickAll(list.flatMap((c) => c.units).find((u) => u.n === +d.unit).topics.map((t) => t.id), e.target.checked); return draw(`[data-unit="${d.unit}"]`); }
    if (d.topic) { pickAll([d.topic], e.target.checked); return draw(`[data-topic="${d.topic}"]`); }
    if (d.num) { const lo = d.num === 'own' ? 5 : 0; st[d.num] = Math.max(lo, Math.min(most[d.num](), Math.round(+e.target.value) || lo)); draw(); }
  };
  const onClick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.more) { const n = +d.more; open.has(n) ? open.delete(n) : open.add(n); return draw(`[data-more="${n}"]`); }
    if (d.all) { const l = ids().filter((x) => courseOfTopic(x) === d.all); pickAll(l, !l.every((x) => on.has(x))); return draw(`[data-all="${d.all}"]`); }
    if (d.preset) { [, st.mc, st.frq] = PRESETS[d.preset]; return draw(`[data-preset="${d.preset}"]`); }
    if (d.step) { const k = d.step; st[k] = Math.max(0, Math.min(most[k](), (k === 'mc' ? st.mc : nFrq()) + +d.d)); return draw(`[data-step="${k}"][data-d="${d.d}"]`); }
    if (d.time) { st.time = d.time; return draw(`[data-time="${d.time}"]`); }
    if (d.mode) { st.mode = d.mode; return draw(`[data-mode="${d.mode}"]`); }
    if (d.rm) { if (await confirmBox('Delete this practice test and its results?', { ok: 'Delete', danger: true })) { removeTest(d.rm); draw(); } return; }
    if (b.id === 'ptGo') {
      const t = makeTest({ topics: ids().filter((x) => on.has(x)), nMc: st.mc, nFrq: nFrq(), mode: st.mode, pace: st.time === 'pace', mins: st.time === 'own' ? st.own : 0 }, frqList, extra);
      if (t) location.hash = `#/practice-test/${t.id}`;
    }
  };
  root.addEventListener('change', onChange); root.addEventListener('click', onClick);
  draw();
  loadAllFrqs().then((l) => { frqList = l; if (alive) draw(); }).catch(() => toast('Free-response questions didn’t load. Check your connection.'));
  // Units without built-in questions use the server's, if it has any.
  loadExtra().then((x) => { if (!alive) return; extra = x; list = pickList(x); if (!touched) on = new Set(start()); draw(); });
  return () => { alive = false; };
}

// ---------- Take it, then see the results ----------
export function practiceTestRunView(root, { id }) {
  const t = getTest(id);
  if (!t) { root.innerHTML = message('This test isn’t on this device', 'Practice tests are saved only on the device where you made them.', 'Build a practice test'); return; }
  let stop = null, gone = false;
  root.innerHTML = '<p class="page hd-empty">Loading your test…</p>';
  const show = (frqList) => {
    if (gone) return;
    stop?.();
    const host = document.createElement('div'), frqs = t.frqs.map((x) => frqList.find((f) => f.id === x)).filter(Boolean);
    root.replaceChildren(host); scrollTo(0, 0);
    stop = t.done ? results(host, t, frqs) : take(host, t, frqs, () => show(frqList));
  };
  loadAllFrqs().then(show).catch((e) => { console.error(e); if (!gone) root.innerHTML = message('That didn’t load', 'Check your connection and try again.', 'Practice tests'); });
  return () => { gone = true; stop?.(); };
}

const figAndStem = (q) => `${stemFigureHTML(q)}<div class="qp-stem">${rich(q.stem)}</div>${choiceHeadsHTML(q, rich)}`;

function take(root, t, frqs, onDone) {
  const run = t.run, qs = t.mc.map(openItem), nMc = t.mc.length, left0 = t.mins * 60;
  let showTime = true, from = Date.now(), warned = false, ended = false, lastSave = 0;
  const base = run.used, now = () => base + Math.round((Date.now() - from) / 1000); // real time, so a slow background tab doesn't matter
  const save = () => { run.used = now(); lastSave = Date.now(); if (!saveTest(t)) toast('This device is out of space, so your answers may not be saved.'); };
  const wrote = (f) => !!run.frq[f.id]?.text?.some((x) => x.trim()), count = () => Object.keys(run.answers).length + frqs.filter(wrote).length;
  document.body.classList.add('focus-page');

  const markText = (i) => (run.marked[i] ? 'Marked for review' : 'Mark for review');
  const qHTML = (q, i) => (q ? `<li class="mck-q" id="pq${i}"><div class="pt-qh"><b>Question ${i + 1}</b><button type="button" class="go sm ghost" data-mark="${i}" aria-pressed="${!!run.marked[i]}">${markText(i)}</button></div>
    ${figAndStem(q)}<div class="qp-choices${choiceListClass(q)}" role="radiogroup" aria-label="Question ${i + 1}">${q.choices.map((_, k) => `<button type="button" class="qp-ch${run.answers[i] === k ? ' on' : ''}" role="radio" aria-checked="${run.answers[i] === k}" data-pick="${i}" data-k="${k}"><span class="qp-l">${L[k]}</span><span class="qp-t">${choiceBodyHTML(q, k, rich)}</span></button>`).join('')}</div></li>` : '');
  const num = (i, on) => `<button type="button" data-go="${i}" class="${on ? 'on' : ''}${run.marked[i] ? ' mk' : ''}" aria-label="${i < nMc ? `Question ${i + 1}` : `Free response ${i - nMc + 1}`}${on ? ', answered' : ''}${run.marked[i] ? ', for review' : ''}">${i < nMc ? i + 1 : `F${i - nMc + 1}`}</button>`;
  root.innerHTML = `<div class="mck mck-take pt-take"><header class="mck-bar"><a href="#/practice-test" class="go sm ghost">Leave</a><div class="t"><b>${esc(t.title)}</b><span><span id="ptN"></span> of ${nMc + frqs.length} answered</span></div><span class="mck-clock" id="ptT" role="timer"></span><button type="button" class="go sm ghost" id="ptHide">Hide timer</button><button type="button" class="go sm ghost" id="ptCalc">Calculator</button><button type="button" class="go sm green" data-fin>Finish</button></header>
    <div class="mck-paperwrap"><main class="mck-paper"><p class="k">AP Physics C practice test</p><h1>${esc(t.title)}</h1><p class="mck-n">${[nMc && some(nMc, 'multiple-choice question'), frqs.length && some(frqs.length, 'free-response question'), t.mins ? `${t.mins} minutes` : 'no timer'].filter(Boolean).join(' · ')}</p>
      <p class="mck-n">Written by StudyFox. These are not official exam questions.${t.mins ? ' Leaving pauses the clock.' : ''} Open the <a href="#/formulas?s=physics" target="_blank" rel="noopener">formula sheet in a new tab</a>.</p>
      ${nMc ? `<h2 class="pt-part">Multiple choice</h2><ol class="mck-qs">${qs.map(qHTML).join('')}</ol>` : ''}
      ${frqs.length ? `<h2 class="pt-part">Free response</h2>${frqs.map((f, k) => `<section class="pt-frq" id="pq${nMc + k}" aria-label="Free response ${k + 1}"><div data-frq="${f.id}"></div></section>`).join('')}` : ''}
      <button type="button" class="go green mck-go" data-fin>Finish and see results</button></main>
      <aside class="mck-nav"><h2>Questions</h2><div class="mck-nums" id="ptNums"></div><p class="mck-n"><i class="on"></i> Answered <i class="mk"></i> For review</p></aside></div></div>`;
  const $ = (s) => root.querySelector(s);
  const status = () => { $('#ptN').textContent = count(); $('#ptNums').innerHTML = [...qs.map((_, i) => num(i, run.answers[i] != null)), ...frqs.map((f, k) => num(nMc + k, wrote(f)))].join(''); };
  let stops = frqs.map((f) => showFrq($(`[data-frq="${f.id}"]`), f, { phase: 'take', work: run.frq[f.id], onSave: (w) => { run.frq[f.id] = w; save(); status(); } }));
  function finish() {
    if (ended) return;
    stops.forEach((s) => s()); stops = []; // keeps the last words typed
    ended = true; clearInterval(iv); document.querySelector('.modal-wrap')?.remove();
    run.used = t.mins ? Math.min(left0, now()) : now();
    const s = scoreTest(t, frqs), d = store.data();
    t.done = Date.now(); t.result = { right: s.right, n: s.n, topics: s.topics.map(({ id, p }) => ({ id, p })) };
    // Answers count toward the student's weak points and streak. A blank isn't recorded, but it does lower the topic's score.
    for (const { it, q, a, ok } of s.rows) if (a != null) { if (ok) noteRight(d, mistakeIds(q)); else noteMistake(d, mistakeAt(q, a), q.id); recordAP(it.c, q, ok); }
    store.save(); saveTest(t); onDone();
  }
  function tick() {
    const left = left0 - now();
    $('#ptT').textContent = showTime ? fmtTime(t.mins ? Math.max(0, left) : now()) : '';
    if (Date.now() - lastSave > 10000) save();
    if (!t.mins) return;
    if (left <= 300 && left > 0 && left0 > 300 && !warned) { warned = true; toast('5 minutes left.'); }
    if (left <= 0) { toast('Time’s up.'); finish(); }
  }
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b || ended) return;
    const s = b.dataset;
    if (s.pick) {
      const i = +s.pick, k = +s.k;
      if (run.answers[i] === k) delete run.answers[i]; else run.answers[i] = k;
      root.querySelectorAll(`[data-pick="${i}"]`).forEach((x) => { const y = run.answers[i] === +x.dataset.k; x.classList.toggle('on', y); x.setAttribute('aria-checked', y); });
      save(); status();
    }
    if (s.mark) { const i = +s.mark; if (run.marked[i]) delete run.marked[i]; else run.marked[i] = true; b.setAttribute('aria-pressed', !!run.marked[i]); b.textContent = markText(i); save(); status(); }
    if (s.go) $(`#pq${s.go}`)?.scrollIntoView({ block: 'start' });
    if (b.id === 'ptHide') { showTime = !showTime; b.textContent = showTime ? 'Hide timer' : 'Show timer'; tick(); }
    if (b.id === 'ptCalc') toggleCalculator();
    if ('fin' in s) { const blank = qs.filter((q, i) => q && run.answers[i] == null).length; if (!blank || await confirmBox(`${some(blank, 'multiple-choice question')} ${blank === 1 ? 'is' : 'are'} blank. Finish anyway?`, { ok: 'Finish' })) finish(); }
  });
  status();
  const iv = setInterval(tick, 1000); tick();
  return () => { clearInterval(iv); stops.forEach((s) => s()); destroyCalculator(); document.body.classList.remove('focus-page'); if (!ended) save(); };
}

function results(root, t, frqs) {
  const s0 = scoreTest(t, frqs), missed = s0.rows.filter((r) => !r.ok), open = new Set();
  let show = missed.length ? 'missed' : 'all';
  const pts = (f) => (t.run.frq[f.id]?.got || []).flat().filter(Boolean).length, scored = (f) => !!t.run.frq[f.id]?.scored;
  // A free-response question under 60% counts as weak too, once the student has scored it.
  const weakIds = () => [...new Set([...weakOf(s0.topics).map((x) => x.id), ...frqs.filter((f) => scored(f) && pts(f) < 0.6 * frqPoints(f)).flatMap((f) => FRQ_TOPICS[f.id])])];
  const bar = (name, got, of, unit, link) => { const p = Math.round((100 * got) / of); return `<div><p><b>${name}</b><span>${got} of ${of}${unit}</span></p><span class="mck-prog"><i class="${p < 50 ? 'low' : p < 70 ? 'mid' : ''}" style="width:${p}%"></i></span>${p < 70 && link ? `<a class="pt-les" href="${link}">Open the lesson</a>` : ''}</div>`; };

  function topHTML() {
    const got = frqs.reduce((n, f) => n + pts(f), 0), of = frqs.reduce((n, f) => n + frqPoints(f), 0), w = weakIds(), toDo = frqs.filter((f) => !scored(f)).length;
    const say = w.length ? `Work on next: ${w.slice(0, 3).map(topicName).join('; ')}${w.length > 3 ? `; and ${w.length - 3} more` : ''}.` : toDo ? '' : 'No weak topics in this test. Nice work.';
    return `<section class="mck-hero"><span class="k">Your result</span><h1>${s0.n ? `${s0.right} of ${s0.n}` : `${got} of ${of}`}</h1>
        <p>${s0.n ? 'multiple choice' : 'free-response points'}${s0.n && frqs.length ? (toDo === frqs.length && !got ? '' : ` · ${got} of ${of} free-response points${toDo ? ' so far' : ''}`) : ''} · ${Math.max(1, Math.round(t.run.used / 60))}${t.mins ? ` of ${t.mins}` : ''} min</p>
        <h2>${toDo ? `Score your ${toDo === 1 ? 'free-response answer' : `${toDo} free-response answers`} below. ` : ''}${esc(say)}</h2>
        <div class="mck-row">${w.length ? '<button type="button" class="go" data-again="weak">New test on my weak topics</button>' : ''}<button type="button" class="go dark" data-again="same">Same test, new questions</button><a class="go dark" href="#/practice-test?t=${t.topics.join(',')}">Change the setup</a></div></section>
      <section class="mck-box mck-topics"><h2>By topic</h2>${s0.topics.some((x) => x.of < 3) ? '<p class="pt-few">With only 1 or 2 questions on a topic, take this as a hint.</p>' : ''}${s0.topics.map((x) => bar(`${x.id[0] === 'u' ? `Unit ${x.id.slice(1)}` : x.id} ${esc(x.name)}`, x.got, x.of, '', lessonFor(x.id))).join('')}${frqs.filter(scored).map((f) => bar(`Free response: ${esc(f.title)}`, pts(f), frqPoints(f), ' points', lessonFor(FRQ_TOPICS[f.id][0]))).join('')}<a href="#/finals">My finals plan</a></section>`;
  }
  function rowHTML({ i, it, q, a, ok }) {
    const isOpen = open.has(i), tell = ok ? `You picked ${L[a]}.` : `${a == null ? 'You left it blank.' : `You picked ${L[a]}.`} The answer is ${L[q.answer]}.`;
    return `<li class="mck-r ${ok ? 'right' : 'wrong'}" id="r${i}"><p class="k">QUESTION ${i + 1} · ${esc(topicName(it.p))} <b>${ok ? 'Right' : a == null ? 'Blank' : 'Missed'}</b></p>
      ${figAndStem(q)}<div class="qp-choices${choiceListClass(q)}">${q.choices.map((_, k) => `<div class="qp-ch pt-ro${k === q.answer ? ' right' : k === a ? ' wrong' : ''}"><span class="qp-l">${L[k]}</span><span class="qp-t">${choiceBodyHTML(q, k, rich)}</span></div>`).join('')}</div>
      <p class="pt-tell">${tell}</p><button type="button" class="go sm line" data-sol="${i}" aria-expanded="${isOpen}">${isOpen ? 'Hide the explanation' : ok || a == null ? 'See the explanation' : 'See what went wrong'}</button>${isOpen ? `<div class="pt-sol">${solutionHTML(q, ok ? null : a ?? null)}</div>` : ''}</li>`;
  }
  root.innerHTML = `<div class="page mck pt-res"><div class="mck-crumb"><a href="#/practice-test">Practice tests</a><span aria-hidden="true">/</span><span>${esc(t.title)}</span></div>
    <div class="mck-rtop" id="ptTop"></div>
    ${frqs.length ? `<h2 class="pt-h">Score your free response</h2><p class="mck-n">Compare your work with the scoring guide. Tick each point you earned.</p>${frqs.map((f) => `<section class="mck-box pt-frq"><div data-frq="${f.id}"></div><button type="button" class="go sm line" data-scored="${f.id}"></button></section>`).join('')}` : ''}
    ${s0.n ? `<div class="mck-top mck-all"><h2>Every question, explained</h2><div class="mck-chips" role="group" aria-label="Show"><button type="button" class="mck-chip" data-show="missed">Missed (${missed.length})</button><button type="button" class="mck-chip" data-show="all">All ${s0.n}</button></div></div><ol class="mck-out" id="ptRows"></ol>` : ''}</div>`;
  const $ = (x) => root.querySelector(x);
  const top = () => { $('#ptTop').innerHTML = topHTML(); frqs.forEach((f) => { const b = $(`[data-scored="${f.id}"]`); b.textContent = scored(f) ? 'Scored' : 'I’m done scoring this one'; b.disabled = scored(f); }); };
  const rows = () => { if (!s0.n) return; const l = show === 'all' ? s0.rows : missed; $('#ptRows').innerHTML = l.length ? l.map(rowHTML).join('') : '<li class="mck-n">Nothing missed.</li>'; root.querySelectorAll('[data-show]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.show === show)); };
  const stops = frqs.map((f) => showFrq($(`[data-frq="${f.id}"]`), f, { phase: 'score', work: t.run.frq[f.id], onSave: (w) => { t.run.frq[f.id] = { ...w, scored: scored(f) }; saveTest(t); top(); } }));
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.show) { show = d.show; rows(); }
    if (d.sol) { const i = +d.sol; open.has(i) ? open.delete(i) : open.add(i); $(`#r${i}`).outerHTML = rowHTML(s0.rows.find((r) => r.i === i)); $(`[data-sol="${i}"]`).focus({ preventScroll: true }); }
    if (d.scored) { t.run.frq[d.scored] = { ...t.run.frq[d.scored], scored: true }; saveTest(t); top(); }
    if (d.again === 'weak') location.hash = `#/practice-test?t=${weakIds().join(',')}&weak=1`;
    if (d.again === 'same') {
      b.disabled = true;
      Promise.all([loadAllFrqs(), loadExtra()]).then(([l, x]) => { const n = makeTest({ topics: t.topics, ...t.cfg, mode: t.mode, mins: t.mins }, l, x); if (n) location.hash = `#/practice-test/${n.id}`; else b.disabled = false; });
    }
  });
  top(); rows();
  const stopExplain = watchExplain(root);
  return () => { stopExplain?.(); stops.forEach((s) => s()); };
}
