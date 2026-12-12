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
import { EM_COURSE, withLocal, remixOf, practiceFor, templatesFor } from '../content/em/bank.js';
import { stemFigureHTML, ideaHTML, stepsXHTML, choicesXHTML, mistakesHTML, moreHTML, mistakeIds, mistakeAt, mistakeName } from '../qextra.js';
import { FRQ_ON, FRQS, FRQ_TYPES, frqPoints, frqMinutes } from '../content/em/frq.js';
import { mountFrq, frqStatus } from '../ui/frq.js';
import { noteMistake, noteRight, openMistakes } from '../misconceptions.js';
import { UNIT_COURSES, unitOf, unitLabel, topicOf, topicsIn, courseTabs } from '../content/physics-units.js';

const client = () => (cloudEnabled ? db() : null);
// Mock mode (localhost) uses a small sample bank; the real bank lives in StudyFox's Supabase.
export const apCounts = () => (DATA_MODE === 'mock' ? Promise.resolve(mockApCounts()) : bankCounts(client())).then((c) => {
  const out = { ...c }, em = { ...(out[EM_COURSE] || {}) };
  for (const q of withLocal(EM_COURSE, [])) em[q.unit] = (em[q.unit] || 0) + 1;
  out[EM_COURSE] = em;
  return out;
});
// E&M also has built-in questions (js/content/em/bank.js), shown in both modes.
export const apQuestions = (cid) => (DATA_MODE === 'mock' && (MOCK_AP[cid] || cid === EM_COURSE) ? Promise.resolve((MOCK_AP[cid] || []).map((x) => ({ ...x }))) : bankQuestions(client(), cid)).then((qs) => withLocal(cid, qs));
export { pickAP, recordAP };

// Plain-text question fields: escape, write \$ for a literal dollar sign, and $...$ for math.
const unesc = (x) => x.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
export const rich = (s) => tex(esc(s).replace(/\\\$/g, '&#36;').replace(/\$([^$]+)\$/g, (m, x) => '$' + unesc(x) + '$')).replace(/\n(?![^<]*>)/g, '<br>'); // not inside tags (KaTeX's SVG paths have newlines)

const apData = apDone;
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
  const st = { count: 10, mode: 'smart', open: null, qs: [], session: null };
  root.innerHTML = `<div class="cp apc sf-wrap" id="apRoot"><p class="hd-empty">Loading questions...</p></div>`;
  const host = () => $('#apRoot', root);

  const stats = apStats;
  // AP Physics C is grouped by the exam's units, the same ones as on its Lessons tab. Other classes use the questions' own units.
  const official = UNIT_COURSES[cid]?.units;
  const groupOf = (q) => { const u = official && unitOf(cid, q); return u ? unitLabel(u) : q.unit; };
  const topic = (q) => (official ? topicOf(cid, q) : q.concept);
  const unitNames = () => (official ? [...new Set([...official.map(unitLabel), ...st.qs.map(groupOf)])] : unitOrder(course, st.qs));

  // Free-response questions (E&M only so far), in a list that opens like a unit.
  const frqs = FRQ_ON && cid === EM_COURSE ? FRQS : [];
  let stopFrq = null;
  const closeFrq = () => { stopFrq?.(); stopFrq = null; };
  function frqListHTML() {
    if (!frqs.length) return '';
    const all = frqs.map((f) => [f, frqStatus(f)]), done = all.filter(([, x]) => x.done), open = st.open === 'frq';
    const got = done.reduce((n, [, x]) => n + x.got, 0), max = done.reduce((n, [, x]) => n + x.max, 0);
    return `<section class="ap-u fq-list${open ? ' open' : ''}">
      <div class="ap-u-h">
        <button type="button" class="ap-u-btn" data-frq-open aria-expanded="${open}">
          <span class="ap-u-n">${sfIcon('test', 24)}</span>
          <span class="ap-u-t"><b>Free-response questions</b><span>${done.length}/${frqs.length} done${max ? `, ${got} of ${max} points` : ''} · with scoring guides</span><span class="hd-bar"><i style="width:${(100 * done.length) / frqs.length}%"></i></span></span>
          ${uiIcon('chevron-down')}
        </button>
        <button type="button" class="go line sm" data-frq-go="${(all.find(([, x]) => !x.done) || all[0])[0].id}">${done.length || all.some(([, x]) => x.started) ? 'Continue' : 'Start one'}</button>
      </div>
      ${open ? `<div class="ap-u-open fq-rows">${all.map(([f, x]) => `<button type="button" class="cp-row" data-frq-go="${f.id}"><span class="cp-l"><b>${esc(f.title)}</b><span>Unit ${f.unit} · ${esc(FRQ_TYPES[f.type].name)} · ${frqPoints(f)} points, about ${frqMinutes(f)} min</span></span><em class="${x.done ? '' : 'on'}">${x.done ? `${x.got} of ${x.max}` : x.started ? 'Continue' : 'Start'}</em></button>`).join('')}</div>` : ''}
    </section>`;
  }
  function drawFrq(id) {
    closeFrq();
    st.session = null;
    if (!lookOn() && lookOnByDefault()) setLook(lookStyle('AP'));
    const i = frqs.findIndex((f) => f.id === id), nx = frqs[i + 1];
    host().innerHTML = `<div class="qp ap-qp">
      <nav class="sr-crumb" aria-label="Breadcrumb"><a href="#/ap">AP</a><span aria-hidden="true">/</span><button type="button" class="qp-crumb" data-frq-back>${esc(course.title)}</button><span aria-hidden="true">/</span><span aria-current="page">Free response ${i + 1} of ${frqs.length}</span></nav>
      <div class="qp-card" id="apFrq"></div>
      <div class="qp-foot"><button type="button" class="go line" data-frq-back>Back to the list</button>${nx ? `<button type="button" class="go" data-frq-go="${nx.id}">Next question</button>` : ''}</div></div>`;
    stopFrq = mountFrq($('#apFrq', root), id);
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
      <div class="cp-cols">
        <div class="ap-units2">
          <div class="ap-opts2">
            <div class="qb-seg sm" role="group" aria-label="How many">${[10, 20, 40].map((n) => `<button type="button" data-count="${n}" aria-pressed="${st.count === n}">${n} questions</button>`).join('')}</div>
            <div class="qb-seg sm" role="group" aria-label="Which questions">${[['smart', 'New first'], ['new', 'Only new'], ['missed', 'Only missed']].map(([k, t]) => `<button type="button" data-mode="${k}" aria-pressed="${st.mode === k}">${t}</button>`).join('')}</div>
          </div>
          ${frqListHTML()}
          ${units.map((u, i) => {
            const pool = st.qs.filter((q) => groupOf(q) === u);
            const s = unitStats[i];
            const concepts = official ? topicsIn(cid, pool) : [...new Set(pool.map((q) => q.concept).filter(Boolean))];
            if (!pool.length) return `<section class="ap-u"><div class="ap-u-h ap-u-none"><span class="ap-u-n">${unitN(i)}</span><span class="ap-u-t"><b>${esc(u)}</b><span>Questions are coming.</span></span></div></section>`;
            const open = st.open === u;
            return `<section class="ap-u${open ? ' open' : ''}">
              <div class="ap-u-h">
                <button type="button" class="ap-u-btn" data-open="${i}" aria-expanded="${open}">
                  <span class="ap-u-n">${unitN(i)}</span>
                  <span class="ap-u-t"><b>${esc(u)}</b><span>${s.did}/${s.n} done${s.did ? `, ${Math.round((100 * s.right) / s.did)}% right` : ''}${concepts.length ? ` · ${concepts.length} ${official ? 'topic' : 'concept'}${concepts.length === 1 ? '' : 's'}` : ''}</span><span class="hd-bar"><i style="width:${s.n ? (100 * s.did) / s.n : 0}%"></i></span></span>
                  ${uiIcon('chevron-down')}
                </button>
                <button type="button" class="go line sm" data-start="${i}">Practice this unit</button>
              </div>
              ${open && official ? `<div class="ap-u-open ap-topics">${concepts.map((c) => { const cs = stats(pool.filter((q) => topic(q) === c)); return `<button type="button" class="cp-row" data-concept="${i}|${esc(c)}"><span class="cp-l"><b>${esc(c)}</b><span>${cs.did} of ${cs.n} done${cs.did ? `, ${cs.right} right` : ''}</span></span><em class="${cs.did < cs.n ? 'on' : ''}">${!cs.did ? 'Start' : cs.did < cs.n ? 'Continue' : 'Again'}</em></button>`; }).join('')}</div>` : open ? `<div class="ap-u-open">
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

  // "Your mistakes": traps this student fell for that this class can drill, with a button to practice each.
  function mistakesBox(id) {
    if (id !== EM_COURSE) return '';
    const list = openMistakes(store.data()).filter((m) => templatesFor(m.id).length).slice(0, 4);
    if (!list.length) return '';
    return `<div class="cp-box qx-yours"><span class="ap-side-h">${sfIcon('mistakes', 32)}<b>Your mistakes</b></span>
      ${list.map((m) => `<div class="qx-yours-i"><span><b>${esc(mistakeName(m.id))}</b><span>${m.n} time${m.n === 1 ? '' : 's'}${m.streak ? ` · ${m.streak} of 3 right since` : ''}</span></span><button type="button" class="go line sm" data-mistake="${esc(m.id)}">Practice this</button></div>`).join('')}
      <p class="ap-fast-n">Get 3 in a row right and it's marked fixed.</p></div>`;
  }

  function begin(qs, title) {
    st.session = { title, qs: qs.map((q) => ({ ...q })), i: 0, picked: null, right: 0, log: [] };
    st.look = lookOnByDefault(); setLook(st.look ? lookStyle('AP') : null);
    drawQ();
  }

  function start(pool, title) {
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
          <div class="qp-choices" role="radiogroup" aria-label="Answer choices">${q.choices.map((c, i) => {
            const cls = shown ? (i === q.answer ? 'right' : i === s.picked || i === s.firstWrong ? 'wrong' : '') : i === s.firstWrong ? 'wrong struck' : '';
            return `<div class="qp-ch-row"><button type="button" class="qp-ch ${cls}" role="radio" aria-checked="${i === s.picked}" ${shown ? `data-apeek="${i}" aria-expanded="${s.peek === i}"` : `data-pick="${i}"`} ${!shown && i === s.firstWrong ? 'disabled' : ''}><span class="qp-l">${L(i)}</span><span class="qp-t">${rich(c)}</span></button></div>${shown && s.peek === i ? `<div class="qp-opt ${i === q.answer ? 'right' : ''}"><div class="qp-why">${choiceNoteHTML(q, i, rich)}</div></div>` : ''}`;
          }).join('')}</div>
          ${s.hint && !shown ? `<div class="qp-sum"><b>Hint:</b> ${rich(q.hint)}</div>` : ''}
          ${retry ? `<div class="dc-fb no" role="status"><b>Not quite.</b> ${choiceNotes(q)[s.firstWrong].why ? rich(choiceNotes(q)[s.firstWrong].why) : 'Rule that one out and try once more.'}</div>` : ''}
          ${!shown ? `<p class="qp-note">Pick an answer. Keys A to ${L(q.choices.length - 1)} work too.</p>` : `<div class="qp-expl">
            <div class="qp-expl-h"><h3>Step-by-step explanation</h3><span role="status" class="${right ? 'ok' : 'no'}">${right ? `Right${s.firstWrong != null ? ' on the second try' : ''}.` : `The answer is ${L(q.answer)}.`}</span></div>
            <p class="qp-note">Tap any choice above to see why it's right or wrong.</p>
            ${ideaHTML(q, rich)}
            ${q.extra?.choices ? choicesXHTML(q, s.picked === q.answer ? s.firstWrong : s.picked, rich) : choiceFeedbackHTML(q, s.picked === q.answer ? s.firstWrong : s.picked, rich)}
            ${stepsXHTML(q, rich) ?? (() => { const steps = Array.isArray(q.steps) && q.steps.length ? q.steps : q.expl ? [q.expl] : []; return steps.length ? `<ol class="qp-steps">${steps.map((x, k) => `<li><span class="dot${k === steps.length - 1 ? ' last' : ''}" aria-hidden="true"></span><b>Step ${k + 1}${steps.length === 1 ? ': How to solve it' : ''}</b><div>${rich(x)}</div></li>`).join('')}</ol>` : ''; })()}
            ${Array.isArray(q.steps) && q.steps.length && q.expl ? `<div class="qp-sum"><b>In short:</b> ${rich(q.expl)}</div>` : ''}
            ${mistakesHTML(q, rich, mistakeAt(q, s.picked === q.answer ? s.firstWrong : s.picked))}
            ${moreHTML(q, rich)}
            ${q.extra?.template ? `<div class="qx-remix"><span><b>Want another like this?</b> Same idea, new numbers.</span><button type="button" class="go line" data-remix>Try a remix</button></div>` : ''}
            <p class="qp-end">End of explanation</p>
            ${s.picked !== q.answer || s.firstWrong != null ? whatWentWrongHTML('ap:' + q.id) : ''}
          </div>`}
        </section>
        <div class="qp-foot">
          <button type="button" class="go line" id="apBack2">Leave</button>
          <span class="qp-nav" aria-hidden="true">Question ${s.i + 1} of ${s.qs.length}</span>
          <button type="button" class="go${shown ? ' green' : ''}" id="apNext" ${shown ? '' : 'disabled'}>${s.i + 1 < s.qs.length ? 'Next question' : 'See results'}</button>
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

  function next() {
    const s = st.session;
    s.i++; s.picked = null; s.firstWrong = null; s.hint = false; s.peek = null;
    if (s.i < s.qs.length) return drawQ();
    setLook(null);
    const missed = s.log.filter((x) => !x.ok);
    const pctRight = Math.round((100 * s.right) / s.qs.length);
    host().innerHTML = `
      <nav class="sr-crumb" aria-label="Breadcrumb"><a href="#/ap">AP</a><span aria-hidden="true">/</span><button type="button" class="qp-crumb" id="apBack">${esc(course.title)}</button><span aria-hidden="true">/</span><span aria-current="page">Results</span></nav>
      <div class="sr-top">
        <div class="sr-main">
          <span class="sr-k">${esc(s.title)}</span>
          <h1 class="sr-h1">${s.right} of ${s.qs.length} correct</h1>
          <p class="sf-lead">${pctRight >= 80 ? '<b>Strong set.</b> ' : ''}${missed.length ? `Your ${missed.length} miss${missed.length === 1 ? ' is' : 'es are'} below, with every choice explained.` : 'No misses. <b>Nice work.</b>'}</p>
          <div class="sr-strip" aria-label="Each question, right or wrong">${s.log.filter((x, k, a) => a.findIndex((y) => y.q.id === x.q.id) === k).map((x, k) => `<span class="${s.log.some((y) => y.q.id === x.q.id && !y.ok) ? 'no' : 'ok'}">${k + 1}</span>`).join('')}</div>
        </div>
        <div class="sr-score"><span class="sr-k">Accuracy</span><b class="sr-big">${pctRight}%</b><p>A miss on the first try counts as a miss, even if you got it on the second.</p></div>
      </div>
      <div class="sr-ctas"><button type="button" class="go green lg" id="apAgain">Another set</button><button type="button" class="go lg" id="apBack3">Back to units</button></div>
      ${missed.length ? `<h2 class="qb-h2 ap-rev-h">What you missed</h2><div class="sr-list">${missed.map(({ q, a }) => `<details class="sr-item ap-miss"><summary class="sr-row"><span class="dot no"></span><span class="s">${esc(q.concept || q.unit)}<small>${esc(q.unit)}</small></span><span class="why">See why</span>${uiIcon('chevron-down')}</summary>
        <div class="sr-body">${stemFigureHTML(q)}<div class="qp-stem">${rich(q.stem)}</div>${tappableChoicesHTML(q, a, rich)}
        ${choiceFeedbackHTML(q, a, rich, { open: true })}
        <div class="expl"><b>Explanation.</b> ${rich(q.expl)}</div>${stepsHTML(q)}${whatWentWrongHTML('ap:' + q.id)}</div></details>`).join('')}</div>` : ''}`;
    st.lastPool = st.lastPool || null;
  }

  root.addEventListener('click', (e) => {
    const fg = e.target.closest('[data-frq-go]');
    if (fg) return drawFrq(fg.dataset.frqGo);
    if (e.target.closest('[data-frq-open]')) { st.open = st.open === 'frq' ? null : 'frq'; return drawIndex(); }
    if (e.target.closest('[data-frq-back]')) { st.open = 'frq'; drawIndex(); return scrollTo(0, 0); }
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
    const mk = e.target.closest('[data-mistake]');
    if (mk) { const qs = practiceFor(mk.dataset.mistake, 5); if (!qs.length) return toast('No practice for this one yet.'); st.lastPool = null; return begin(qs, `Practice: ${mistakeName(mk.dataset.mistake)}`); }
    const pk = e.target.closest('[data-apeek]');
    if (pk) { const i = +pk.dataset.apeek; st.session.peek = st.session.peek === i ? null : i; return drawQ(); }
    const t = e.target.closest('[data-quick],[data-count],[data-mode],[data-start],[data-open],[data-concept],[data-pick],#apNext,#apQuit,#apAgain,#apBack,#apBack2,#apBack3');
    if (!t) return;
    const units = host()?._units || [];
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
      return start(st.lastPool, c);
    }
    if (t.dataset.pick) return pick(+t.dataset.pick);
    if (t.id === 'apNext') return next();
    if (t.id === 'apAgain') return st.lastPool ? start(st.lastPool, st.lastTitle) : drawIndex();
    if (['apQuit', 'apBack', 'apBack2', 'apBack3'].includes(t.id)) { st.session = null; return drawIndex(); }
  });
  const onKey = (e) => {
    if (!st.session || e.target.matches('input,textarea') || e.metaKey || e.ctrlKey) return;
    const s = st.session;
    if (s.picked == null) { const i = 'abcde'.indexOf(e.key.toLowerCase()); if (i >= 0 && i < s.qs[s.i].choices.length) pick(i); }
    else if (e.key === 'Enter' && e.target.id !== 'apNext') next();
  };
  addEventListener('keydown', onKey);

  apQuestions(cid).then((qs) => {
    st.qs = qs;
    if (!host()) return;
    if (!qs.length) host().innerHTML = `<a class="small" href="#/ap">${icon('left')} All AP classes</a><h1>${esc(course.title)}</h1><div class="card empty-note"><p class="muted">No questions for this class yet.</p></div>`;
    else {
      // ?unit=9 (from a lesson or the Lessons tab) opens that unit.
      const want = official?.find((u) => u.n === +new URLSearchParams(location.hash.split('?')[1]).get('unit'));
      if (want) st.open = unitLabel(want);
      drawIndex();
      if (want) root.querySelectorAll('.ap-units2 > .ap-u')[official.indexOf(want)]?.scrollIntoView({ block: 'center' });
    }
  });
  return () => { closeFrq(); setLook(null); removeEventListener('keydown', onKey); };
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
