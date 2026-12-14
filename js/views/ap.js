// AP question bank: multiple-choice practice for every AP class, organized by unit and concept.
// Questions live in Supabase (table ap_questions) and are cached per course in localStorage.
import { AP_EXAM_WINDOW, examDatesFor, examCardLabel, daysUntil, fmtExamDate } from '../content/ap-exam-dates.js';
import { icon, courseIcon } from '../ui/icon-map.js';
// Practice mode cards name a feature, so they use StudyFox icons.
const PQ_SF = { shuffle: 'bank', timer: 'mockexam', target: 'mistakes', chart: 'mistakes' };
import { lookOnByDefault, lookOn, lookStyle, setLook, lookSwitchHTML } from '../test-look.js';
import { $, esc, tex, toast, DIFF_LABEL } from '../util.js';
import { store } from '../store.js';
import { db, cloudEnabled } from '../cloud.js';
import { COURSES, SUBJECTS } from '../content/courses.js';
import { L, choiceFeedbackHTML, choiceNoteHTML, tappableChoicesHTML, whatWentWrongHTML } from '../qview.js';
import { choiceNotes } from '../explain.js';
import { setting } from '../content/settings.js';
import { classesBar, myStudying } from '../studying.js';
import { HARDEST, HARDEST_ID, apCounts as bankCounts, apQuestions as bankQuestions, apUnits, apDone, pickAP, recordAP, apStats } from '../content/ap-bank.js';
import { sfIcon, uiIcon } from '../ui/icon.js';
import { BUILTIN_DECKS } from '../content/decks.js';
import { DATA_MODE } from '../data/index.js';
import { MOCK_AP, mockApCounts } from '../data/mock-ap.js';
import { LOCAL_BANK, withLocal, remixOf, practiceFor, templatesFor } from '../content/em/bank.js';
import { choiceBodyHTML, choiceHeadsHTML, choiceListClass, stemFigureHTML, ideaHTML, stepsXHTML, choicesXHTML, mistakesHTML, moreHTML, mistakeIds, mistakeAt, mistakeName, isFull, fullExplHTML } from '../qextra.js';
import { watchExplain } from '../ui/explain.js';
import { loadFrqs } from '../content/frq.js';
import { showFrq, frqRows } from '../ui/frq.js';
import { noteMistake, noteRight, openMistakes } from '../misconceptions.js';
import { weakPointsHTML } from './review.js';
import { hasQuizzes, readyQuizzes, readyQuiz, quizTopics, makeQuiz, fixQuiz, mixedQuiz, QUIZ_SIZES } from '../content/quizzes.js';
import { UNIT_COURSES, unitOf, unitLabel, topicOf, topicsIn, courseTabs } from '../content/physics-units.js';

const client = () => (cloudEnabled ? db() : null);
// Mock mode (localhost) uses a small sample bank; the real bank lives in StudyFox's Supabase.
export const apCounts = () => (DATA_MODE === 'mock' ? Promise.resolve(mockApCounts()) : bankCounts(client())).then((c) => {
  const out = { ...c };
  for (const cid of Object.keys(LOCAL_BANK)) {
    const n = { ...(out[cid] || {}) };
    for (const q of LOCAL_BANK[cid]) n[q.unit] = (n[q.unit] || 0) + 1;
    out[cid] = n;
  }
  return out;
});
// AP Physics C also has built-in questions (js/content/em/bank.js), shown in both modes.
export const apQuestions = (cid) => (DATA_MODE === 'mock' && (MOCK_AP[cid] || LOCAL_BANK[cid]) ? Promise.resolve((MOCK_AP[cid] || []).map((x) => ({ ...x }))) : bankQuestions(client(), cid)).then((qs) => withLocal(cid, qs));
export { pickAP, recordAP };

// Plain-text question fields: escape, write \$ for a literal dollar sign, and $...$ for math.
const unesc = (x) => x.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
export const rich = (s) => tex(esc(s).replace(/\\\$/g, '&#36;').replace(/\$([^$]+)\$/g, (m, x) => '$' + unesc(x) + '$')).replace(/\n(?![^<]*>)/g, '<br>'); // not inside tags (KaTeX's SVG paths have newlines)

/** Everything shown after a question is answered. `wrong`: the wrong choice the student picked, or null. Practice tests use it too. */
export const solutionHTML = (q, wrong) => (isFull(q) ? fullExplHTML(q, wrong, rich) : `
  ${ideaHTML(q, rich)}
  ${q.extra?.choices ? choicesXHTML(q, wrong, rich) : choiceFeedbackHTML(q, wrong, rich)}
  ${stepsXHTML(q, rich) ?? (() => { const steps = Array.isArray(q.steps) && q.steps.length ? q.steps : q.expl ? [q.expl] : []; return steps.length ? `<ol class="qp-steps">${steps.map((x, k) => `<li><span class="dot${k === steps.length - 1 ? ' last' : ''}" aria-hidden="true"></span><b>Step ${k + 1}${steps.length === 1 ? ': How to solve it' : ''}</b><div>${rich(x)}</div></li>`).join('')}</ol>` : ''; })()}
  ${Array.isArray(q.steps) && q.steps.length && q.expl ? `<div class="qp-sum"><b>In short:</b> ${rich(q.expl)}</div>` : ''}
  ${mistakesHTML(q, rich, mistakeAt(q, wrong))}
  ${moreHTML(q, rich)}`);

const apData = apDone;
const NONE_ON = 'You left out all of these topics. Put one back under Choose your topics.';
const unitOrder = apUnits;

const apCourses = () => COURSES.filter((c) => c.ap);
const tone = (s) => `tone-${Math.max(0, SUBJECTS.indexOf(s)) % 10}`;

export function apHubView(root) {
  const st = { q: '', subj: 'All' };
  const name = (c) => (/^AP /.test(c.title) ? c.title : `AP ${c.title}`);
  root.innerHTML = `<div class="aph2 sf-wrap">
    <div class="qb-head"><div><h1 class="qb-h1">AP classes</h1><p class="sf-lead" id="aphLead">Exam-style questions for every AP class, by unit. Every answer explained.</p></div></div>
    <section class="qb-sec">
      <h2 class="qb-h2">Ways to study. <span>Pick one and start.</span></h2>
      <div class="qb-rail">
        <a class="qb-rt mint" href="#/physics"><div class="qb-rt-t"><b class="k">NEW COURSE</b><b>AP Physics 1</b><span>Simulations you can change, diagrams, and worked free response.</span></div>
          <svg viewBox="0 0 300 220" aria-hidden="true"><circle cx="150" cy="128" r="78" fill="none" stroke="#b9d3c1" stroke-width="2" stroke-dasharray="5 7"/><line x1="150" y1="128" x2="205" y2="73" stroke="#5b635e" stroke-width="2"/><circle cx="150" cy="128" r="4.5" fill="#111613"/><line x1="205" y1="73" x2="262" y2="130" stroke="#2d70b3" stroke-width="5" stroke-linecap="round"/><path d="M266 134 L247 128 L259 116 Z" fill="#2d70b3"/><line x1="205" y1="73" x2="177" y2="101" stroke="#c2860b" stroke-width="5" stroke-linecap="round"/><path d="M171 107 L178 89 L189 100 Z" fill="#c2860b"/><circle cx="205" cy="73" r="13" fill="#2b322e"/><text x="252" y="112" font-family="Georgia, serif" font-style="italic" font-size="17" fill="#2d70b3">v</text><text x="160" y="92" font-family="Georgia, serif" font-style="italic" font-size="17" fill="#c2860b">a</text></svg></a>
        <a class="qb-rt blue" href="#/physics-c"><div class="qb-rt-t"><b class="k">NEW · CALCULUS</b><b>AP Physics C: Mechanics</b><span>Rotation in depth, with full-length free-response and scoring.</span></div>
          <svg viewBox="0 0 300 220" aria-hidden="true"><g transform="rotate(-20 70 150)"><rect x="70" y="142" width="206" height="16" rx="8" fill="#7a63c4"/><rect x="180" y="142" width="96" height="16" rx="8" fill="#5b3fa0"/></g><circle cx="70" cy="150" r="11" fill="#fff" stroke="#2b322e" stroke-width="3"/><path d="M111 37 A120 120 0 0 1 174 90" fill="none" stroke="#2b322e" stroke-width="3" stroke-linecap="round"/><path d="M179 99 L166 90 L178 82 Z" fill="#2b322e"/><text x="176" y="56" font-family="Georgia, serif" font-style="italic" font-size="22" fill="#2b322e">ω</text></svg></a>
        <a class="qb-rt sand" href="#/lab"><div class="qb-rt-t"><b class="k">SIMULATIONS</b><b>Physics lab</b><span>Drag, measure, graph. Collisions, rotation, charges and plates.</span></div>
          <svg viewBox="0 0 300 220" aria-hidden="true"><rect x="60" y="40" width="12" height="160" rx="3" fill="#c74440"/><rect x="228" y="40" width="12" height="160" rx="3" fill="#2d70b3"/><g stroke="#8fa9c8" stroke-width="1.6"><line x1="80" y1="70" x2="220" y2="70"/><line x1="80" y1="105" x2="220" y2="105"/><line x1="80" y1="140" x2="220" y2="140"/><line x1="80" y1="175" x2="220" y2="175"/></g><circle cx="122" cy="122" r="8" fill="#c74440"/><line x1="132" y1="122" x2="176" y2="122" stroke="#111613" stroke-width="4" stroke-linecap="round"/><path d="M184 122 l-12 -7 v14z" fill="#111613"/></svg></a>
        <a class="qb-rt ink" href="#/hardest"><div class="qb-rt-t"><b class="k">CHALLENGE</b><b>The hardest questions</b><span>Harder than the hardest real exam items. Every one fair, every choice explained.</span></div>
          <div class="qb-bars dark">${[40, 55, 70, 82, 90, 96, 100].map((h) => `<i style="height:${h}%"></i>`).join('')}</div></a>
        <a class="qb-rt paper" href="#/formulas?s=calc"><div class="qb-rt-t"><b class="k">FORMULAS</b><b>Formula sheets</b><span>Calculus, physics and chemistry, with what each letter means.</span></div>
          <div class="qb-sheet"><i></i><span>∫ xⁿ dx = xⁿ⁺¹⁄(n+1)</span><i></i><span>F = ma</span><i class="s"></i></div></a>
        <a class="qb-rt mint" href="#/learn?s=AP"><div class="qb-rt-t"><b class="k">LESSONS</b><b>AP courses</b><span>Short lessons for each class, with worked examples and a quick check.</span></div>
          <div class="qb-bars">${[30, 45, 60, 70, 80, 88, 100].map((h, i) => `<i style="height:${h}%" class="${i < 3 ? 'on' : ''}"></i>`).join('')}</div></a>
        <a class="qb-rt sand" href="#/review"><div class="qb-rt-t"><b class="k">REVIEW</b><b>Your review set</b><span>Every question you miss is saved. Fix a few at a time.</span></div>
          <div class="qb-traps"><span class="x"><s>Confuses cause and effect</s><em>Missed</em></span><span class="ok">Fixed on the second try.</span></div></a>
      </div>
    </section>
    <div id="apGrid"><p class="hd-empty">Loading the question bank...</p></div></div>`;
  apCounts().then((cnt) => {
    const el = $('#apGrid', root);
    if (!el) return;
    const done = apData();
    const doneBy = {};
    for (const v of Object.values(done)) if (v.cid) doneBy[v.cid] = (doneBy[v.cid] || 0) + 1;
    const list = apCourses().map((c) => ({ c, n: Object.values(cnt[c.id] || {}).reduce((a, b) => a + b, 0), units: Object.keys(cnt[c.id] || {}).length })).filter((x) => x.n);
    if (!list.length) { el.innerHTML = `<p class="hd-empty">The AP question bank couldn't load. Check your connection and try again.</p>`; return; }
    const total = list.reduce((a, x) => a + x.n, 0);
    const lead = $('#aphLead', root); if (lead) lead.innerHTML = `<b>${list.length} classes</b>, all free. <b>${total.toLocaleString()} questions</b> by unit, in the same order as the official course.${daysUntil(AP_EXAM_WINDOW.last) >= 0 ? ` The ${AP_EXAM_WINDOW.year} AP exams run <b>May 3–7 and May 10–14</b>.` : ''}`;
    const mineIds = myStudying();
    const subjects = SUBJECTS.filter((sj) => list.some((x) => x.c.subject === sj));
    const card = ({ c, n, units }) => {
      const d = doneBy[c.id] || 0, pct = Math.min(100, Math.round((100 * d) / n));
      return `<a class="cr-card" href="#/ap/${c.id}">${icon(courseIcon(c), { size: 32 })}
        <span class="cr-t"><b>${esc(name(c))}</b><span>${n} questions · ${units} units${examCardLabel(c.id) ? `<em class="ap-exam-tag">${esc(examCardLabel(c.id))}</em>` : ''}</span></span>
        <span class="cr-p"><span class="hd-bar"><i style="width:${pct}%"></i></span><span class="${d ? 'on' : ''}">${d ? `${d} done · ${pct}%` : 'Not started'}</span></span></a>`;
    };
    const draw = () => {
      const q = st.q.trim().toLowerCase();
      const hit = (x) => (st.subj === 'All' || x.c.subject === st.subj) && (!q || name(x.c).toLowerCase().includes(q) || x.c.subject.toLowerCase().includes(q));
      const mine = list.filter((x) => mineIds.includes(x.c.id) && hit(x));
      const groups = subjects.map((sj) => [sj, list.filter((x) => x.c.subject === sj && hit(x))]).filter(([, l]) => l.length);
      $('#aphBody', root).innerHTML = (mine.length && !q && st.subj === 'All' ? `<section class="cr-sec"><h2>Your classes <span>Pick up where you stopped.</span></h2><div class="cr-grid">${mine.map(card).join('')}</div></section>` : '')
        + (groups.length ? groups.map(([sj, l]) => `<section class="cr-sec"><h2>${esc(sj)}<span>${l.length}</span></h2><div class="cr-grid">${l.map(card).join('')}</div></section>`).join('')
          : `<p class="hd-empty">No AP class matches "${esc(st.q)}".</p>`);
      root.querySelectorAll('[data-subj]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.subj === st.subj));
    };
    el.innerHTML = `<div class="cr-filters">
        <div class="qb-chipsrow" role="group" aria-label="Filter by subject">${['All', ...subjects].map((sj) => `<button type="button" class="qb-chip" data-subj="${esc(sj)}" aria-pressed="${sj === st.subj}">${esc(sj)}</button>`).join('')}</div>
        <label class="cr-search">${uiIcon('search')}<input id="aphQ" type="search" placeholder="Search ${list.length} AP classes" aria-label="Search AP classes"></label>
      </div>
      <div id="aphBody"></div>`;
    $('#aphQ', root).addEventListener('input', (e) => { st.q = e.target.value; draw(); });
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-subj]'); if (b) { st.subj = b.dataset.subj; draw(); } });
    draw();
  });
}
export function apCourseView(main, { course: cid }) {
  // Own container: #main is reused across routes, so listeners on it would pile up.
  main.replaceChildren();
  const root = main.appendChild(document.createElement('div'));
  const course = cid === HARDEST_ID ? HARDEST : apCourses().find((c) => c.id === cid);
  if (!course) { root.innerHTML = `<div class="page narrow"><h1>Course not found</h1><a class="btn" href="#/ap">All AP classes</a></div>`; return; }
  const st = { count: 10, mode: 'smart', open: null, qs: [], session: null, quiz: { n: 10, mode: 'new', open: false }, redo: null, topicsOpen: false };
  root.innerHTML = `<div class="cp apc sf-wrap" id="apRoot"><p class="hd-empty">Loading questions...</p></div>`;
  const host = () => $('#apRoot', root);

  const stats = apStats;
  // AP Physics C is grouped by the exam's units, the same ones as on its Lessons tab. Other classes use the questions' own units.
  const official = UNIT_COURSES[cid]?.units;
  const groupOf = (q) => { const u = official && unitOf(cid, q); return u ? unitLabel(u) : q.unit; };
  const topic = (q) => (official ? topicOf(cid, q) : q.concept);
  const unitNames = () => (official ? [...new Set([...official.map(unitLabel), ...st.qs.map(groupOf)])] : unitOrder(course, st.qs));

  // Topics the student left out of practice, saved per class (settings.skipTopics). Every way to start a set follows it,
  // except tapping one topic by name.
  const quizNames = hasQuizzes(cid) ? new Map(quizTopics(cid).map((t) => [t.id, t.name])) : new Map();
  const topicKey = (q) => (quizNames.has(q.extra?.topic) ? q.extra.topic : `${groupOf(q)}|${topic(q) || ''}`);
  const left = () => store.data().settings.skipTopics?.[cid] || [];
  const setLeft = (keys) => { const d = store.data().settings; d.skipTopics = { ...d.skipTopics, [cid]: keys }; store.save(); };
  const included = (qs) => { const off = new Set(left()); return off.size ? qs.filter((q) => !off.has(topicKey(q))) : qs; };
  const quizOn = () => [...quizNames.keys()].filter((id) => !left().includes(id));
  // [{ unit, topics: [{ key, name, n }] }]
  function topicList() {
    return unitNames().map((unit) => {
      const by = new Map();
      for (const q of st.qs) if (groupOf(q) === unit) { const key = topicKey(q), t = by.get(key) || { key, name: quizNames.get(key) || topic(q) || 'Other questions', n: 0 }; t.n++; by.set(key, t); }
      return { unit, topics: [...by.values()].sort((a, b) => (quizNames.has(b.key) - quizNames.has(a.key)) || (quizNames.has(a.key) ? a.key.localeCompare(b.key, 'en', { numeric: true }) : 0)) };
    }).filter((u) => u.topics.length);
  }
  function topicsPanel() {
    const list = topicList(), all = list.flatMap((u) => u.topics), off = new Set(left()), out = all.filter((t) => off.has(t.key)).length;
    if (all.length < 2) return '';
    return `<details class="qz-make tp"${st.topicsOpen ? ' open' : ''}><summary><b>Choose your topics</b><span role="status">${out === all.length ? 'Everything is left out. Pick at least one.' : out ? `${all.length - out} of ${all.length} in your practice` : `All ${all.length} topics are in your practice`}</span>${uiIcon('chevron-down')}</summary>
      <p class="tp-n">Uncheck what you don’t want to practice. Your picks are saved for this class.${out ? ' <button type="button" class="tp-all" data-tpall>Put everything back</button>' : ''}</p>
      ${list.map((u, i) => { const on = u.topics.some((t) => !off.has(t.key)); return `<fieldset><legend>${esc(u.unit)}</legend><button type="button" class="qz-all" data-tpunit="${i}">${on ? 'Leave out all' : 'Include all'}</button>
        <div class="tp-g">${u.topics.map((t) => `<label class="qz-t"><input type="checkbox" data-tp="${esc(t.key)}" ${off.has(t.key) ? '' : 'checked'}><span>${quizNames.has(t.key) ? `<b>${t.key}</b> ` : ''}<span>${esc(t.name)}</span></span></label>`).join('')}</div></fieldset>`; }).join('')}
    </details>`;
  }
  // Free-response questions, listed inside their unit. Each has its own address (?frq=id), so links and Back work.
  let frqs = [], stopFrq = null;
  const closeFrq = () => { stopFrq?.(); stopFrq = null; };
  const frqsOf = (u) => frqs.filter((f) => official && unitLabel(official.find((x) => x.n === f.unit) || {}) === u);
  const frqRowsHTML = (list) => (list.length ? `<div class="fq-rows"><h3>Free response</h3>${frqRows(cid, list)}</div>` : '');
  function drawFrq(f) {
    if (lookOnByDefault()) setLook(lookStyle('AP'));
    const same = frqs.filter((x) => x.unit === f.unit), nx = frqs[frqs.indexOf(f) + 1], back = `#/ap/${cid}?unit=${f.unit}`;
    host().innerHTML = `<div class="qp ap-qp">
      <nav class="sr-crumb" aria-label="Breadcrumb"><a href="#/ap">AP</a><span aria-hidden="true">/</span><a href="#/ap/${cid}">${esc(course.title)}</a><span aria-hidden="true">/</span><a href="${back}">Unit ${f.unit}</a><span aria-hidden="true">/</span><span aria-current="page">Free response ${same.indexOf(f) + 1} of ${same.length}</span></nav>
      <div class="qp-card" id="apFrq"></div>
      <div class="qp-foot"><a class="go line" href="${back}">Back to Unit ${f.unit}</a>${nx ? `<a class="go" href="#/ap/${cid}?frq=${nx.id}">Next question</a>` : ''}</div></div>`;
    stopFrq = showFrq($('#apFrq', root), f);
    scrollTo(0, 0);
  }

  function drawIndex() {
    closeFrq();
    setLook(null);
    const units = unitNames();
    const all = stats(st.qs);
    const hard = course.id === HARDEST_ID;
    const unitStats = units.map((u) => stats(st.qs.filter((q) => groupOf(q) === u)));
    const unitDone = unitStats.filter((s) => s.n && s.did >= s.n).length, unitN = (i) => official?.[i]?.n ?? i + 1;
    const curUnit = unitStats.findIndex((s) => s.did < s.n);
    const decks = BUILTIN_DECKS.filter((d) => [d.tag, d.title].some((x) => x && (x === course.title || x.includes(course.title.replace(/^AP /, '')))));
    const missed = all.did - all.right;
    host().innerHTML = `
      <nav class="sr-crumb" aria-label="Breadcrumb"><a href="#/ap">AP</a><span aria-hidden="true">/</span>${hard ? '' : `<a href="#/ap">${esc(course.subject || 'AP')}</a><span aria-hidden="true">/</span>`}<span aria-current="page">${esc(course.title)}</span></nav>
      <div class="cp-head">
        <div class="cp-t">
          <div class="cp-title">${hard ? sfIcon('race', 40) : icon(courseIcon(course), { size: 40 })}<h1 class="qb-h1">${esc(course.title)}</h1></div>
          <p class="sf-lead">${hard ? `<b>${all.n} max-difficulty</b> SAT and AP questions, harder than the hardest real exam items. Every one is fair, with every choice explained. Expect to miss some.`
            : `<b>${units.length} units</b> in the same order as the official course. <b>${all.n} questions</b>, every answer explained.`}</p>
          ${hard ? '' : examBox(course.id)}
          <div class="cp-prog"><span class="hd-bar"><i style="width:${all.n ? (100 * all.did) / all.n : 0}%"></i></span><span><b>${all.did} of ${all.n}</b> questions done${all.did ? `, ${all.right} right` : ''}.${!hard && units.length ? ` ${unitDone} of ${units.length} units finished${curUnit >= 0 ? `. You're on unit ${unitN(curUnit)}.` : '.'}` : ''}</span></div>
        </div>
        <div class="ap-fast">
          <span class="cr-k">${sfIcon('speed', 32)} Start fast</span>
          <div class="ap-fast-b">
            <button type="button" class="go green" data-quick="mix">Quick 10</button>
            ${hard ? '' : '<button type="button" class="go" data-quick="hard">Hard 10</button>'}
            <button type="button" class="go line" data-quick="miss" ${missed ? '' : 'disabled'}>Retry ${missed || ''} missed</button>
          </div>
          <span class="ap-fast-n">Quick 10 mixes every unit, new questions first.</span>
        </div>
      </div>
      ${courseTabs(cid, 'practice')}
      ${topicsPanel()}
      ${quizPanel()}
      <div class="cp-cols">
        <div class="ap-units2">
          <div class="ap-opts2">
            <div class="qb-seg sm" role="group" aria-label="How many">${[10, 20, 40].map((n) => `<button type="button" data-count="${n}" aria-pressed="${st.count === n}">${n} questions</button>`).join('')}</div>
            <div class="qb-seg sm" role="group" aria-label="Which questions">${[['smart', 'New first'], ['new', 'Only new'], ['missed', 'Only missed']].map(([k, t]) => `<button type="button" data-mode="${k}" aria-pressed="${st.mode === k}">${t}</button>`).join('')}</div>
          </div>
          ${units.map((u, i) => {
            const pool = st.qs.filter((q) => groupOf(q) === u);
            const s = unitStats[i];
            const concepts = official ? topicsIn(cid, pool) : [...new Set(pool.map((q) => q.concept).filter(Boolean))];
            const fr = frqsOf(u);
            if (!pool.length && !fr.length) return `<section class="ap-u"><div class="ap-u-h ap-u-none"><span class="ap-u-n">${unitN(i)}</span><span class="ap-u-t"><b>${esc(u)}</b><span>Questions are coming.</span></span></div></section>`;
            const open = st.open === u;
            return `<section class="ap-u${open ? ' open' : ''}">
              <div class="ap-u-h">
                <button type="button" class="ap-u-btn" data-open="${i}" aria-expanded="${open}">
                  <span class="ap-u-n">${unitN(i)}</span>
                  <span class="ap-u-t"><b>${esc(u)}</b><span>${!s.n ? '' : `${s.did}/${s.n} done`}${s.did ? `, ${Math.round((100 * s.right) / s.did)}% right` : ''}${concepts.length ? ` · ${concepts.length} ${official ? 'topic' : 'concept'}${concepts.length === 1 ? '' : 's'}` : ''}${fr.length ? `${s.n ? ' · ' : ''}${fr.length} free response` : ''}</span><span class="hd-bar"><i style="width:${s.n ? (100 * s.did) / s.n : 0}%"></i></span></span>
                  ${uiIcon('chevron-down')}
                </button>
                ${s.n ? `<button type="button" class="go line sm" data-start="${i}">Practice this unit</button>` : ''}
              </div>
              ${open && official ? `<div class="ap-u-open ap-topics">${concepts.map((c) => { const cs = stats(pool.filter((q) => topic(q) === c)); return `<button type="button" class="cp-row" data-concept="${i}|${esc(c)}"><span class="cp-l"><b>${esc(c)}</b><span>${cs.did} of ${cs.n} done${cs.did ? `, ${cs.right} right` : ''}</span></span><em class="${cs.did < cs.n ? 'on' : ''}">${!cs.did ? 'Start' : cs.did < cs.n ? 'Continue' : 'Again'}</em></button>`; }).join('')}${frqRowsHTML(fr)}</div>` : open ? `<div class="ap-u-open">
                ${concepts.length ? `<div class="ap-chips"><span>Or one concept:</span>${concepts.map((c) => { const cs = stats(pool.filter((q) => q.concept === c)); return `<button type="button" class="qb-chip" data-concept="${i}|${esc(c)}">${esc(c)} <small>${cs.did}/${cs.n}</small></button>`; }).join('')}</div>` : ''}
                <div class="ap-u-cta">${sfIcon('bank', 32)}<span><b>${s.n} questions</b> for this unit, every answer explained.</span><button type="button" class="go green" data-start="${i}">Practice this unit</button></div>
              </div>` : ''}
            </section>`;
          }).join('')}
          ${units.length > 1 ? '<button type="button" class="go line ap-mixed" data-start="*">Mixed review from every unit</button>' : ''}
        </div>
        <aside class="cp-side" aria-label="More for this class">
          ${mistakesBox(course.id)}
          ${hard ? '' : `<div class="cp-box">
            <span class="ap-side-h">${sfIcon('flashcards', 32)}<b>Flashcards</b></span>
            ${decks.map((d) => { const k = store.data().setProgress?.[d.id]?.session?.known?.length || 0; return `<a class="cp-link" href="#/flashcards/${encodeURIComponent(d.id)}"><span><b>${esc(d.title)}</b><span>${d.cards.length} cards · ${k ? `you know ${k}` : 'not started'}</span></span></a>`; }).join('')}
            <a class="cp-link" href="#/flashcards/new"><span><b>Make a deck from your notes</b><span>Paste them and they turn into cards.</span></span></a>
          </div>
          ${course.id === 'ap-physics-1' ? `<a class="cp-link big ph-lab" href="#/physics">${sfIcon('physics', 32)}<span><b>The full ${esc(course.title)} course</b><span>Lessons with simulations you can change, diagrams and worked free response.</span></span></a>` : ''}
          ${official ? '' : `<a class="cp-link big" href="#/learn/${course.id}">${sfIcon('courses', 32)}<span><b>Lessons for ${esc(course.title)}</b><span>Short lessons with worked examples and a quick check.</span></span></a>`}`}
          <a class="cp-link big" href="#/formulas?s=calc">${sfIcon('formulas', 32)}<span><b>Formula sheets</b><span>Every formula, with what each letter means.</span></span></a>
        </aside>
      </div>`;
    host()._units = units;
  }

  // Quizzes (js/content/quizzes.js): ready-made ones, and one the student builds from official topics.
  function quizPanel() {
    if (!hasQuizzes(cid)) return '';
    const ready = readyQuizzes(cid), z = st.quiz, on = quizOn();
    const seg = (label, attr, list, cur) => `<div class="qz-row"><span>${label}</span><div class="qb-seg sm" role="group" aria-label="${label}">${list.map(([v, t]) => `<button type="button" data-${attr}="${v}" aria-pressed="${v === cur}">${t}</button>`).join('')}</div></div>`;
    const { weak } = weakSet();
    return `<section class="qz" aria-label="Practice and quizzes"><h2 class="qb-h2">Pick your practice</h2>
      <div class="qz-two"><button type="button" class="qz-card" data-zweak><b>Practice my weak points</b><span>${weak ? `10 new questions, starting with the ${weak === 1 ? 'skill' : `${weak} skills`} you missed` : 'Nothing missed yet. Do a lesson or a quiz first.'}</span></button>
        <button type="button" class="qz-card" data-zmixed><b>Mixed practice</b><span>10 questions from ${on.length === quizNames.size ? 'every unit that has questions' : 'the topics you chose'}</span></button></div>
      <h2 class="qb-h2">Quizzes</h2>
      <div class="qz-ready">${ready.map((q) => `<button type="button" class="qz-card ${q.kind}" data-quiz="${q.id}"><small>${{ unit: 'Whole unit', graphs: 'All units' }[q.kind] || 'Short quiz'}</small><b>${esc(q.title)}</b><span>${q.n} questions</span></button>`).join('')}</div>
      <details class="qz-make"${z.open ? ' open' : ''}><summary><b>Make your own quiz</b><span>On the topics you chose above.</span>${uiIcon('chevron-down')}</summary>
        ${seg('How many', 'zn', QUIZ_SIZES.map((n) => [n, n]), z.n)}
        ${seg('Which questions', 'zmode', [['new', 'All new'], ['weak', 'My weak points']], z.mode)}
        <div class="qz-go"><button type="button" class="go green" data-zgo ${on.length ? '' : 'disabled'}>Start quiz</button><span role="status">${on.length ? `${z.n} questions on ${on.length} ${on.length === 1 ? 'topic' : 'topics'}` : 'Put at least one topic back first'}</span></div>
      </details></section>`;
  }
  function redrawQuiz(focus) {
    const el = $('.qz', root);
    if (!el) return;
    el.outerHTML = quizPanel();
    if (focus) $(focus, root)?.focus({ preventScroll: true });
  }
  function redrawTopics(focus) {
    const el = $('.tp', root);
    if (!el) return;
    el.outerHTML = topicsPanel();
    redrawQuiz();
    $(focus, root)?.focus({ preventScroll: true });
  }
  function startReady(id, again = false) {
    const z = readyQuiz(cid, id, { again });
    if (!z) return false;
    begin(z.qs, z.title, () => startReady(id, true));
    return true;
  }
  function startOwn() {
    const z = st.quiz, d = store.data(), { qs, weak } = makeQuiz(cid, { topics: quizOn(), n: z.n, mode: z.mode, done: apData(), open: openMistakes(d) });
    if (!qs.length) return toast(z.mode === 'weak' ? 'No weak points in these topics yet. Try All new first.' : 'No questions here yet.');
    begin(qs, z.mode === 'weak' ? `Your weak points (${weak} ${weak === 1 ? 'skill' : 'skills'})` : 'Your quiz', startOwn);
  }
  const weakSet = () => makeQuiz(cid, { topics: quizOn(), n: 10, mode: 'weak', done: apData(), open: openMistakes(store.data()) });
  function startWeak() {
    const { qs } = weakSet();
    if (!qs.length) return toast('No weak points yet. Do a lesson or a quiz first.');
    begin(qs, 'My weak points', startWeak);
  }
  function startMixed(unit) {
    const qs = mixedQuiz(cid, unit, 10, { done: apData(), skip: left() });
    if (!qs.length) { toast(NONE_ON); return false; }
    begin(qs, unit > 1 ? `Mixed practice, Units 1 to ${unit}` : unit ? 'Mixed practice, Unit 1' : 'Mixed practice', () => startMixed(unit));
    return true;
  }
  function startFix(templates) {
    const qs = fixQuiz(cid, templates, 5);
    if (!qs.length) return false;
    begin(qs, 'Practice what you missed', () => startFix(templates));
    return true;
  }

  // "Your mistakes": traps this student fell for that this class can drill, with a button to practice each.
  function mistakesBox(id) {
    if (!LOCAL_BANK[id]) return '';
    const mech = id === 'ap-physics-c-mech';
    const list = openMistakes(store.data()).filter((m) => String(m.id).startsWith('m-') === mech && templatesFor(m.id).length).slice(0, 4);
    if (!list.length) return '';
    return `<div class="cp-box qx-yours"><span class="ap-side-h">${sfIcon('mistakes', 32)}<b>Your mistakes</b></span>
      ${list.map((m) => `<div class="qx-yours-i"><span><b>${esc(mistakeName(m.id))}</b><span>${m.n} time${m.n === 1 ? '' : 's'}${m.streak ? ` · ${m.streak} of 3 right since` : ''}</span></span><button type="button" class="go line sm" data-mistake="${esc(m.id)}">Practice this</button></div>`).join('')}
      <p class="ap-fast-n">Get 3 in a row right and it's marked fixed.</p></div>`;
  }

  // redo: what "Another set" does for a quiz. Without it, the button draws again from the same pool.
  function begin(qs, title, redo = null) {
    st.redo = redo; st.quiz.open = false;
    st.session = { title, qs: qs.map((q) => ({ ...q })), i: 0, picked: null, right: 0, log: [], skipped: [] };
    st.look = lookOnByDefault(); setLook(st.look ? lookStyle('AP') : null);
    drawQ();
  }

  // named: the student tapped this one topic, so it runs even if it's left out of mixed practice.
  function start(all, title, named = false) {
    const pool = named ? all : included(all);
    if (!pool.length && all.length) return toast(NONE_ON);
    const qs = pickAP(pool, st.count, st.mode);
    if (!qs.length) return toast(st.mode === 'missed' ? 'Nothing missed here yet.' : st.mode === 'new' ? "You've done every question here. Try New first." : 'No questions here yet.');
    begin(qs, title);
  }

  // Solution steps, if the question has them.
  const stepsHTML = (q) => Array.isArray(q.steps) && q.steps.length ? `<details class="q-steps"><summary>${icon('clipboard')} Step-by-step solution</summary><ol>${q.steps.map((x) => `<li>${rich(x)}</li>`).join('')}</ol></details>` : '';

  function drawQ() {
    const s = st.session, q = s.qs[s.i], shown = s.picked != null;
    const fb = setting('question_feedback');
    const retry = s.firstWrong != null && !shown;
    const right = shown && s.picked === q.answer;
    host().innerHTML = `
      <div class="qp ap-qp">
        <nav class="sr-crumb" aria-label="Breadcrumb"><a href="#/ap">AP</a><span aria-hidden="true">/</span><button type="button" class="qp-crumb" id="apQuit">${esc(course.title)}</button><span aria-hidden="true">/</span><span aria-current="page">Question ${s.i + 1} of ${s.qs.length}</span></nav>
        <div class="qp-meta">
          ${DIFF_LABEL[q.difficulty] ? `<span class="qp-level">${DIFF_LABEL[q.difficulty]}</span>` : ''}
          <span class="qp-skill">${esc(q.unit)}${q.concept ? ` · ${esc(q.concept)}` : ''}</span>
          <span class="qp-src">${esc(s.title)} · ${s.right} right so far</span>
          <span class="qp-look">${lookSwitchHTML(st.look, 'AP')}</span>
        </div>
        <div class="ap-qbar" aria-hidden="true"><i style="width:${(100 * s.i) / s.qs.length}%"></i></div>
        <section class="qp-card" aria-label="Question">
          <div class="qp-top"><b>Question ${s.i + 1}</b><span class="grow"></span>${q.hint && fb.show_hint_button && !shown && !s.hint ? '<button type="button" class="qp-tool" id="apHint">Hint</button>' : ''}</div>
          ${stemFigureHTML(q)}<div class="qp-stem">${rich(q.stem)}</div>
          ${choiceHeadsHTML(q, rich)}<div class="qp-choices${choiceListClass(q)}" role="radiogroup" aria-label="Answer choices">${q.choices.map((c, i) => {
            const cls = shown ? (i === q.answer ? 'right' : i === s.picked || i === s.firstWrong ? 'wrong' : '') : i === s.firstWrong ? 'wrong struck' : '';
            return `<div class="qp-ch-row"><button type="button" class="qp-ch ${cls}" role="radio" aria-checked="${i === s.picked}" ${shown ? `data-apeek="${i}" aria-expanded="${s.peek === i}"` : `data-pick="${i}"`} ${!shown && i === s.firstWrong ? 'disabled' : ''}><span class="qp-l">${L(i)}</span><span class="qp-t">${choiceBodyHTML(q, i, rich)}</span></button></div>${shown && s.peek === i ? `<div class="qp-opt ${i === q.answer ? 'right' : ''}"><div class="qp-why">${choiceNoteHTML(q, i, rich)}</div></div>` : ''}`;
          }).join('')}</div>
          ${s.hint && !shown ? `<div class="qp-sum"><b>Hint:</b> ${rich(q.hint)}</div>` : ''}
          ${retry ? `<div class="dc-fb no" role="status"><b>Not quite.</b> ${choiceNotes(q)[s.firstWrong].why ? rich(choiceNotes(q)[s.firstWrong].why) : 'Rule that one out and try once more.'}</div>` : ''}
          ${!shown ? `<p class="qp-note">Pick an answer. Keys A to ${L(q.choices.length - 1)} work too.</p>` : `<div class="qp-expl">
            <div class="qp-expl-h"><h3>${isFull(q) ? 'How to solve it' : 'Step-by-step explanation'}</h3><span role="status" class="${right ? 'ok' : 'no'}">${right ? `Right${s.firstWrong != null ? ' on the second try' : ''}.` : `The answer is ${L(q.answer)}.`}</span></div>
            <p class="qp-note">Tap any choice above to see why it's right or wrong.</p>
            ${solutionHTML(q, s.picked === q.answer ? s.firstWrong : s.picked)}
            ${q.extra?.template ? `<div class="qx-remix"><span><b>Want another like this?</b> Same idea, new numbers.</span><button type="button" class="go line" data-remix>${isFull(q) ? 'Try a similar question' : 'Try a remix'}</button></div>` : ''}
            <p class="qp-end">End of explanation</p>
            ${s.picked !== q.answer || s.firstWrong != null ? whatWentWrongHTML('ap:' + q.id) : ''}
          </div>`}
        </section>
        <div class="qp-foot">
          <button type="button" class="go line" id="apBack2">Leave</button>
          <span class="qp-nav" aria-hidden="true">Question ${s.i + 1} of ${s.qs.length}</span>
          ${shown ? `<button type="button" class="go green" id="apNext">${s.i + 1 < s.qs.length ? 'Next question' : 'See results'}</button>` : '<button type="button" class="go line" id="apSkip">Skip</button>'}
        </div>
      </div>`;
    if (shown) $('#apNext', root)?.focus();
  }

  function pick(i) {
    const s = st.session, q = s.qs[s.i];
    if (s.picked != null || i === s.firstWrong) return;
    const ok = i === q.answer;
    // One retry (question_feedback.second_try): the first miss is what counts for progress.
    if (!ok && s.firstWrong == null && setting('question_feedback').second_try) {
      s.firstWrong = i;
      noteMistake(store.data(), mistakeAt(q, i), q.id);
      recordAP(cid, q, false); store.save();
      s.log.push({ q, a: i, ok: false });
      return drawQ();
    }
    s.picked = i;
    if (s.firstWrong != null) return drawQ();
    if (ok) s.right++;
    if (ok) noteRight(store.data(), mistakeIds(q)); else noteMistake(store.data(), mistakeAt(q, i), q.id);
    s.log.push({ q, a: i, ok });
    recordAP(cid, q, ok);
    store.save();
    drawQ();
  }

  // A skipped question isn't scored or saved. After a first miss, the miss already counted, so it isn't listed as skipped.
  function skip() {
    const s = st.session;
    if (s.firstWrong == null) s.skipped.push(s.qs[s.i]);
    next();
    $('#apSkip', root)?.focus();
  }

  function next() {
    const s = st.session;
    s.i++; s.picked = null; s.firstWrong = null; s.hint = false; s.peek = null;
    if (s.i < s.qs.length) return drawQ();
    setLook(null);
    const missed = s.log.filter((x) => !x.ok);
    const tried = s.qs.length - s.skipped.length, pctRight = tried ? Math.round((100 * s.right) / tried) : 0, nSkip = s.skipped.length;
    host().innerHTML = `
      <nav class="sr-crumb" aria-label="Breadcrumb"><a href="#/ap">AP</a><span aria-hidden="true">/</span><button type="button" class="qp-crumb" id="apBack">${esc(course.title)}</button><span aria-hidden="true">/</span><span aria-current="page">Results</span></nav>
      <div class="sr-top">
        <div class="sr-main">
          <span class="sr-k">${esc(s.title)}</span>
          <h1 class="sr-h1">${tried ? `${s.right} of ${tried} correct` : 'You skipped them all'}</h1>
          <p class="sf-lead">${!tried ? 'Nothing was scored.' : pctRight >= 80 ? '<b>Strong set.</b> ' : ''}${missed.length ? `Your ${missed.length} miss${missed.length === 1 ? ' is' : 'es are'} below, with every choice explained.` : tried ? 'No misses. <b>Nice work.</b>' : ''}${nSkip && tried ? ` You skipped ${nSkip}, so ${nSkip === 1 ? 'it doesn’t' : 'they don’t'} count.` : ''}</p>
          <div class="sr-strip" aria-label="Each question: right, wrong or skipped">${s.qs.map((q, k) => `<span class="${s.skipped.includes(q) ? 'skip' : s.log.some((y) => y.q === q && !y.ok) ? 'no' : 'ok'}">${k + 1}</span>`).join('')}</div>
        </div>
        <div class="sr-score"><span class="sr-k">Accuracy</span><b class="sr-big">${tried ? `${pctRight}%` : '–'}</b><p>A miss on the first try counts as a miss, even if you got it on the second.</p></div>
      </div>
      <div class="sr-ctas">${nSkip ? `<button type="button" class="go lg" id="apSkipped">Do the ${nSkip === 1 ? 'one' : nSkip} I skipped</button>` : ''}<button type="button" class="go green lg" id="apAgain">Another set</button><button type="button" class="go lg" id="apBack3">Back to units</button></div>
      ${weakPointsHTML(s.log.map(({ q, a, ok }) => ({ skill: q.extra?.skill, first: ok, template: q.extra?.template, mistakes: [mistakeAt(q, a)].filter(Boolean) })), (ts) => (hasQuizzes(cid) ? `<button type="button" class="go green" data-fix="${esc(ts.join(','))}">Practice what you missed</button><small>5 new questions on ${ts.length === 1 ? 'that skill' : 'those skills'}.</small>` : ''))}
      ${missed.length ? `<h2 class="qb-h2 ap-rev-h">What you missed</h2><div class="sr-list">${missed.map(({ q, a }) => `<details class="sr-item ap-miss"><summary class="sr-row"><span class="dot no"></span><span class="s">${esc(q.extra?.skill || q.concept || q.unit)}<small>${esc(q.unit)}</small></span><span class="why">See why</span>${uiIcon('chevron-down')}</summary>
        <div class="sr-body">${stemFigureHTML(q)}<div class="qp-stem">${rich(q.stem)}</div>${tappableChoicesHTML(q, a, rich)}
        ${choiceFeedbackHTML(q, a, rich, { open: true })}
        <div class="expl"><b>Explanation.</b> ${rich(q.expl)}</div>${stepsHTML(q)}${whatWentWrongHTML('ap:' + q.id)}</div></details>`).join('')}</div>` : ''}`;
    st.lastPool = st.lastPool || null;
  }

  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-act="look"]')) { st.look = !st.look; setLook(st.look ? lookStyle('AP') : null); return drawQ(); }
    if (e.target.closest('#apHint')) { st.session.hint = true; return drawQ(); }
    if (e.target.closest('[data-remix]')) {
      // A remix goes in right after this question. Seeded by position, so the same set gives the same remixes.
      const s = st.session, q = s.qs[s.i];
      s.remixes = (s.remixes || 0) + 1;
      const rq = remixOf(q, 1000 * (s.i + 1) + s.remixes);
      if (!rq) return;
      s.qs.splice(s.i + 1, 0, rq);
      return next();
    }
    const z = e.target.closest('[data-quiz],[data-zn],[data-zmode],[data-zgo],[data-fix],[data-zweak],[data-zmixed]');
    if (z) {
      const k = st.quiz;
      if (z.dataset.quiz) return void startReady(z.dataset.quiz);
      if (z.dataset.fix) return void startFix(z.dataset.fix.split(','));
      if ('zgo' in z.dataset) return startOwn();
      if ('zweak' in z.dataset) return startWeak();
      if ('zmixed' in z.dataset) return void startMixed();
      k.open = true;
      if (z.dataset.zn) { k.n = +z.dataset.zn; return redrawQuiz(`[data-zn="${k.n}"]`); }
      if (z.dataset.zmode) { k.mode = z.dataset.zmode; return redrawQuiz(`[data-zmode="${k.mode}"]`); }
    }
    const tp = e.target.closest('[data-tpunit],[data-tpall]');
    if (tp) {
      st.topicsOpen = true;
      const off = left(), ids = tp.dataset.tpunit && topicList()[+tp.dataset.tpunit].topics.map((t) => t.key);
      setLeft(!ids ? [] : ids.some((k) => !off.includes(k)) ? [...new Set([...off, ...ids])] : off.filter((k) => !ids.includes(k)));
      return redrawTopics(ids ? `[data-tpunit="${tp.dataset.tpunit}"]` : '.tp summary');
    }
    const mk = e.target.closest('[data-mistake]');
    if (mk) { const qs = practiceFor(mk.dataset.mistake, 5); if (!qs.length) return toast('No practice for this one yet.'); st.lastPool = null; return begin(qs, `Practice: ${mistakeName(mk.dataset.mistake)}`); }
    const pk = e.target.closest('[data-apeek]');
    if (pk) { const i = +pk.dataset.apeek; st.session.peek = st.session.peek === i ? null : i; return drawQ(); }
    const t = e.target.closest('[data-quick],[data-count],[data-mode],[data-start],[data-open],[data-concept],[data-pick],#apNext,#apSkip,#apSkipped,#apQuit,#apAgain,#apBack,#apBack2,#apBack3');
    if (!t) return;
    const units = host()?._units || [];
    if (t.dataset.quick || t.dataset.start) st.lastNamed = false;
    if (t.dataset.quick) {
      const k = t.dataset.quick, done = apData();
      const pool = k === 'hard' ? st.qs.filter((q) => q.difficulty === 3) : k === 'miss' ? st.qs.filter((q) => done[q.id] && !done[q.id].c) : st.qs;
      st.lastPool = pool; st.lastTitle = { mix: 'Quick 10', hard: 'Hard 10', miss: 'Missed questions' }[k];
      const keep = [st.count, st.mode]; st.count = 10; st.mode = "smart";
      const r = start(pool, st.lastTitle); [st.count, st.mode] = keep; return r;
    }
    if (t.dataset.count) { st.count = +t.dataset.count; return drawIndex(); }
    if (t.dataset.mode) { st.mode = t.dataset.mode; return drawIndex(); }
    if (t.dataset.open) { const u = units[+t.dataset.open]; st.open = st.open === u ? null : u; return drawIndex(); }
    if (t.dataset.start) {
      const all = t.dataset.start === '*';
      const u = units[+t.dataset.start];
      st.lastPool = all ? st.qs : st.qs.filter((q) => groupOf(q) === u); st.lastTitle = all ? 'Mixed review' : u;
      return start(st.lastPool, st.lastTitle);
    }
    if (t.dataset.concept) {
      const [ui, c] = [t.dataset.concept.slice(0, t.dataset.concept.indexOf('|')), t.dataset.concept.slice(t.dataset.concept.indexOf('|') + 1)];
      const u = units[+ui];
      st.lastPool = st.qs.filter((q) => groupOf(q) === u && topic(q) === c); st.lastTitle = c;
      st.lastNamed = true;
      return start(st.lastPool, c, true);
    }
    if (t.dataset.pick) return pick(+t.dataset.pick);
    if (t.id === 'apNext') return next();
    if (t.id === 'apSkip') return skip();
    if (t.id === 'apSkipped') return begin(st.session.skipped, 'Questions you skipped', st.redo);
    if (t.id === 'apAgain') return st.redo ? void st.redo() : st.lastPool ? start(st.lastPool, st.lastTitle, st.lastNamed) : drawIndex();
    if (['apQuit', 'apBack', 'apBack2', 'apBack3'].includes(t.id)) { st.session = null; return drawIndex(); }
  });
  root.addEventListener('change', (e) => {
    const key = e.target.dataset?.tp;
    if (key == null) return;
    st.topicsOpen = true;
    setLeft(e.target.checked ? left().filter((x) => x !== key) : [...left(), key]);
    redrawTopics(`[data-tp="${CSS.escape(key)}"]`);
  });
  const onKey = (e) => {
    if (!st.session || e.target.matches('input,textarea') || e.metaKey || e.ctrlKey) return;
    const s = st.session;
    if (s.picked == null) { const i = 'abcde'.indexOf(e.key.toLowerCase()); if (i >= 0 && i < s.qs[s.i].choices.length) pick(i); }
    else if (e.key === 'Enter' && e.target.id !== 'apNext') next();
  };
  addEventListener('keydown', onKey);

  const params = new URLSearchParams(location.hash.split('?')[1]);
  const loaded = loadFrqs(cid).catch((e) => { console.warn(e); return []; }).then((l) => {
    frqs = l;
    const f = params.get('frq') && l.find((x) => x.id === params.get('frq'));
    if (f && host()) drawFrq(f);
    return !!f;
  });
  loaded.then((shown) => (shown ? null : apQuestions(cid))).then((qs) => {
    if (!qs || !host()) return; // a free-response question is on screen, or the student left
    st.qs = qs;
    if (!qs.length && !frqs.length) host().innerHTML = `<a class="small" href="#/ap">${icon('left')} All AP classes</a><h1>${esc(course.title)}</h1><div class="card empty-note"><p class="muted">No questions for this class yet.</p></div>`;
    else {
      // ?quiz=unit-1 or lesson-2 starts that quiz. From the end of a lesson: ?quiz=fix&t=… asks new questions on those skills,
      // and ?quiz=mixed&to=3 asks questions from Units 1 to 3.
      const quiz = hasQuizzes(cid) && params.get('quiz');
      if (quiz && (quiz === 'fix' ? startFix((params.get('t') || '').split(',')) : quiz === 'mixed' ? startMixed(+params.get('to') || 0) : startReady(quiz))) return;
      // ?unit=9 (from a lesson or the Lessons tab) opens that unit.
      const want = official?.find((u) => u.n === +params.get('unit'));
      if (want) st.open = unitLabel(want);
      drawIndex();
      if (want) root.querySelectorAll('.ap-units2 > .ap-u')[official.indexOf(want)]?.scrollIntoView({ block: 'center' });
    }
  });
  const stopExplain = watchExplain(root);
  return () => { stopExplain(); closeFrq(); setLook(null); removeEventListener('keydown', onKey); };
}

// The class's 2027 exam date(s), with a countdown. Hidden once they've passed.
export function examBox(id) {
  const l = examDatesFor(id);
  if (!l.length) return '';
  const left = daysUntil(l[l.length - 1][0]);
  return `<div class="ap-exam"><span class="ap-exam-k">${sfIcon('calendar', 24)} ${AP_EXAM_WINDOW.year} AP exam</span>
    <ul>${l.map(([d, what]) => `<li><b>${esc(fmtExamDate(d, { weekday: 'long', month: 'long', day: 'numeric' }))}</b> <span>${esc(what)}</span></li>`).join('')}</ul>
    <span class="ap-exam-n">${left === 0 ? 'Today. Good luck!' : `${left} day${left === 1 ? '' : 's'} to go.`} Your school's AP coordinator confirms the start time.</span></div>`;
}
