// Free courses: course list, course outline, and lesson pages with quick checks.
import { icon, courseIcon } from '../ui/icon-map.js';
import { $, esc, tex } from '../util.js';
import { store } from '../store.js';
import { COURSES, SUBJECTS, getCourse } from '../content/courses.js';
import { keysFor } from '../gen/index.js';
import { mountLessonPlayer } from './lesson-player.js';
import { weakPoints, weakPointsHTML } from './review.js';
import { blocksFor } from '../content/blocks.js';
import { withSims } from '../content/physics-sims.js';
import { saveLessonDone } from '../next-lesson.js';
import { launchPractice } from './practice.js';
import { classesBar, myStudying } from '../studying.js';
import { BUILTIN_DECKS } from '../content/decks.js';
import { sfIcon, uiIcon } from '../ui/icon.js';
import { UNIT_COURSES, unitOfLesson } from '../content/physics-units.js';
import { FRQ_UNITS } from '../content/frq.js';
import { toggleCalculator, openReference } from '../tools.js';

const learned = () => store.data().learned;
const doneCount = (c) => c.lessons.filter((l) => learned()[`${c.id}/${l.id}`]).length;
const totalMins = (c) => c.lessons.reduce((s, l) => s + (l.mins || 0), 0);

const SUBJECT_SF = { Math: 'calculus', Science: 'chemistry', English: 'pen', History: 'scroll', 'Social Science': 'capitol', 'Computer Science': 'code', Arts: 'pen', 'World Languages': 'language', 'Study Skills': 'brain', 'SAT & ACT': 'sat' };
const nextLesson = (c) => c.lessons.findIndex((l) => !learned()[`${c.id}/${l.id}`]);
const decksFor = (c) => BUILTIN_DECKS.filter((d) => [d.tag, d.title].some((x) => x && (x === c.title || x.includes(c.title.replace(/^AP /, '')))));

/** The course's overview at the top of its page (SAT Math: how the section works, and Desmos). '' when it has none. */
function overviewHTML(c) {
  const o = c.overview;
  if (!o) return '';
  const list = (ps) => `<ul>${ps.map((p) => `<li>${p}</li>`).join('')}</ul>`;
  return `<div class="cp-over">
      <section class="cp-box"><b>${esc(o.title)}</b>${list(o.points)}</section>
      ${o.desmos ? `<section class="cp-box cp-desmos"><b>${sfIcon('desmos', 24)} ${esc(o.desmos.title)}</b>${list(o.desmos.points)}
        <a class="cp-link" href="#/desmos">${sfIcon('desmos', 32)}<span><b>New to Desmos?</b><span>Desmos for the SAT: <b>eleven short lessons</b> on solving by graphing.</span></span></a></section>` : ''}
    </div>`;
}

// A course tile (canvas: Courses).
export const courseCard = (c) => {
  const n = doneCount(c), pct = Math.round((100 * n) / c.lessons.length);
  return `<a class="cr-card" href="#/learn/${c.id}">
    ${icon(courseIcon(c), { size: 32 })}
    <span class="cr-t"><b>${esc(c.title)}</b><span>${c.lessons.length} lessons · ${esc(c.level)}</span></span>
    <span class="cr-p"><span class="hd-bar"><i style="width:${pct}%"></i></span><span class="${n ? 'on' : ''}">${n === c.lessons.length ? 'Done' : n ? `${n} of ${c.lessons.length} done` : 'Not started'}</span></span>
  </a>`;
};

// Searchable text for a course: title, blurb, level, and lesson titles.
const haystack = (c) => [c.title, c.blurb, c.level, c.subject, ...c.lessons.map((l) => l.title)].join(' ').toLowerCase();

export function learnHubView(root) {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  const FILTERS = ['All', 'AP', ...SUBJECTS];
  let subject = FILTERS.includes(q.get('s')) ? q.get('s') : 'All';
  let query = '';
  const mine = myStudying().map(getCourse).filter(Boolean);
  // The course worked on most recently that still has lessons left.
  const lastT = (c) => Math.max(0, ...c.lessons.map((l) => learned()[`${c.id}/${l.id}`] || 0));
  const cont = COURSES.filter((c) => doneCount(c) && doneCount(c) < c.lessons.length).sort((a, b) => lastT(b) - lastT(a))[0];
  const ni = cont ? nextLesson(cont) : -1;
  root.innerHTML = `
  <div class="cr sf-wrap">
    <h1 class="qb-h1">Courses</h1>
    <p class="sf-lead"><b>${COURSES.length} courses</b>, all free. Short lessons you can finish between classes.</p>
    <div class="cr-top">
      ${cont ? `<div class="cr-cont">
        <div><span class="cr-k">Continue where you left off</span><b class="cr-name">${esc(cont.title)}</b><span class="cr-sub">Lesson ${ni + 1} of ${cont.lessons.length}: ${esc(cont.lessons[ni].title)}</span>
          <span class="hd-bar cr-bar"><i style="width:${(100 * doneCount(cont)) / cont.lessons.length}%"></i></span>
          <span class="cr-sub sm"><b>${doneCount(cont)} of ${cont.lessons.length}</b> lessons done. Lesson ${ni + 1} takes about ${cont.lessons[ni].mins || 10} min.</span></div>
        <a class="go green lg" href="#/learn/${cont.id}/${cont.lessons[ni].id}">Continue</a>
      </div>` : `<div class="cr-cont">
        <div><span class="cr-k">Start here</span><b class="cr-name">Pick your first course</b><span class="cr-sub">Every lesson has worked examples and a quick check. Most take about <b>10 minutes</b>.</span></div>
        <a class="go green lg" href="#/learn?s=Math">Browse Math</a>
      </div>`}
      <a class="cr-desmos" href="#/desmos"><span class="cr-k">${sfIcon('desmos', 32)} Free course</span><b class="cr-name">Desmos for the SAT</b><span class="cr-sub"><b>Eleven short lessons</b> on graphing your way through SAT math.</span><em>Start the course</em></a>
    </div>
    ${classesBar('learn')}
    ${mine.length ? `<section class="cr-sec"><h2>Your classes</h2><div class="cr-grid">${mine.map(courseCard).join('')}</div></section>` : ''}
    <div class="cr-filters">
      <div class="qb-chipsrow" role="group" aria-label="Filter by subject">${FILTERS.map((s) => `<button type="button" class="qb-chip" data-s="${esc(s)}" aria-pressed="${s === subject}">${s === 'AP' ? 'AP courses' : esc(s)}</button>`).join('')}</div>
      <label class="cr-search">${uiIcon('search')}<input id="courseSearch" type="search" placeholder="Search courses and lessons" aria-label="Search courses"></label>
    </div>
    <div id="courseList"></div>
  </div>`;
  const draw = () => {
    root.querySelectorAll('[data-s]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.s === subject));
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const match = (c) => (subject !== 'AP' || c.ap) && words.every((w) => haystack(c).includes(w));
    const list = subject === 'All' || subject === 'AP' ? SUBJECTS : [subject];
    const html = list.map((s) => {
      const cs = COURSES.filter((c) => c.subject === s && match(c));
      return cs.length ? `<section class="cr-sec"><h2>${sfIcon(SUBJECT_SF[s] || 'courses', 24)}${esc(s)}<span>${cs.length}</span></h2><div class="cr-grid">${cs.map(courseCard).join('')}</div></section>` : '';
    }).join('');
    $('#courseList', root).innerHTML = html || `<p class="hd-empty">No courses match "${esc(query)}". Try a shorter word, or pick <b>All</b>.</p>`;
  };
  draw();
  $('#courseSearch', root).addEventListener('input', (e) => { query = e.target.value; draw(); });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-s]');
    if (!b) return;
    subject = b.dataset.s;
    history.replaceState(null, '', subject === 'All' ? '#/learn' : `#/learn?s=${encodeURIComponent(subject)}`);
    draw();
  });
}

export function courseView(root, { course }) {
  const c = getCourse(course);
  if (!c) { location.hash = '#/learn'; return; }
  // AP Physics C is grouped by exam unit, with a Practice tab.
  if (UNIT_COURSES[c.id]) {
    const at = location.hash;
    import('./physics.js').then((m) => { if (location.hash === at) (c.id === 'ap-physics-c-em' ? m.physicsEMCourseView : m.physicsCCourseView)(root); });
    root.innerHTML = '<p class="hd-empty sf-wrap">Loading the course…</p>';
    return;
  }
  const n = doneCount(c), ni = nextLesson(c), next = c.lessons[ni >= 0 ? ni : 0];
  const decks = decksFor(c);
  const practiced = c.lessons.find((l) => l.practice);
  root.innerHTML = `
  <div class="cp sf-wrap">
    <nav class="sr-crumb" aria-label="Breadcrumb"><a href="#/learn">Courses</a><span aria-hidden="true">/</span><a href="#/learn?s=${encodeURIComponent(c.subject)}">${esc(c.subject)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(c.title)}</span></nav>
    <div class="cp-head">
      <div class="cp-t">
        <div class="cp-title">${icon(courseIcon(c), { size: 40 })}<h1 class="qb-h1">${esc(c.title)}</h1></div>
        <p class="sf-lead"><b>${c.lessons.length} short lessons</b>, about ${totalMins(c)} minutes in all. ${esc(c.blurb)}</p>
        <div class="cp-prog"><span class="hd-bar"><i style="width:${(100 * n) / c.lessons.length}%"></i></span><span><b>${n} of ${c.lessons.length}</b> lessons done</span></div>
      </div>
      <div class="cp-cta"><a class="go green lg" href="#/learn/${c.id}/${next.id}">${n === c.lessons.length ? 'Review lesson 1' : n ? `Continue lesson ${ni + 1}` : 'Start lesson 1'}</a><span>About ${next.mins || 10} min</span></div>
    </div>
    ${overviewHTML(c)}
    <div class="cp-cols">
      <section class="cp-unit">
        <div class="cp-unit-h"><div><span class="cr-k gray">ALL LESSONS · ${esc(c.level)}</span><h2>${esc(c.title)}</h2></div>
          <div class="cp-unit-p"><span class="hd-bar"><i style="width:${(100 * n) / c.lessons.length}%"></i></span><span>${n} of ${c.lessons.length} done</span></div></div>
        ${c.lessons.map((l, i) => {
          const done = learned()[`${c.id}/${l.id}`], cur = i === ni;
          return `<a class="cp-row${cur ? ' cur' : ''}" href="#/learn/${c.id}/${l.id}">
            <span class="cp-st ${done ? 'done' : cur ? 'cur' : ''}" role="img" aria-label="${done ? 'Done' : cur ? 'Up next' : 'Not started'}">${done ? '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2 L5 8.6 L9.5 3.6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' : cur ? '<i></i>' : ''}</span>
            <span class="cp-n">${i + 1}</span>
            <span class="cp-l"><b>${esc(l.title)}</b><span>${l.mins} min${l.blocks ? ' · interactive' : l.check ? ' · quick check' : ''}${l.desmos ? ' · graphing' : ''}${l.blocks?.some((b) => b.type === 'desmos') ? ' · Desmos way' : ''}</span></span>
            <em class="${cur ? 'on' : ''}">${done ? 'Review' : cur ? (n ? 'Continue' : 'Start') : 'Open'}</em>
          </a>`;
        }).join('')}
      </section>
      <aside class="cp-side" aria-label="More for this course">
        <div class="cp-box">
          <b>Practice this course</b>
          <a class="cp-link" href="${decks[0] ? `#/flashcards/${encodeURIComponent(decks[0].id)}` : '#/flashcards/new'}">${sfIcon('flashcards', 32)}<span><b>Flashcards</b><span>${decks[0] ? `${esc(decks[0].title)}, ${decks[0].cards.length} cards` : 'Make a set from your notes'}</span></span></a>
          ${practiced ? `<button type="button" class="cp-link" data-practice="${esc(practiced.id)}">${sfIcon('bank', 32)}<span><b>Practice questions</b><span>10 ${esc(practiced.practice.test)} questions, every answer explained</span></span></button>` : `<a class="cp-link" href="${c.ap ? `#/ap/${c.id}` : '#/practice'}">${sfIcon('bank', 32)}<span><b>Practice questions</b><span>${c.ap ? 'AP-style questions for this class' : 'SAT and ACT question bank'}</span></span></a>`}
        </div>
        ${c.overview?.desmos ? '' : `<a class="cp-link big" href="#/desmos">${sfIcon('desmos', 32)}<span><b>Taking the SAT too?</b><span>Desmos for the SAT is <b>eleven short lessons</b> on solving by graphing.</span></span></a>`}
      </aside>
    </div>
  </div>`;
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-practice]');
    if (!b) return;
    const p = c.lessons.find((l) => l.id === b.dataset.practice).practice;
    launchPractice({ test: p.test, section: p.section, keys: keysFor(p.test, p.section, null, p.skills), count: 10, title: c.title });
  });
}
export function lessonView(root, { course, lesson }) {
  const c = getCourse(course);
  const idx = c ? c.lessons.findIndex((l) => l.id === lesson) : -1;
  if (idx < 0) { location.hash = c ? `#/learn/${c.id}` : '#/learn'; return; }
  const l = c.lessons[idx], prev = c.lessons[idx - 1], next = c.lessons[idx + 1];
  const key = `${c.id}/${l.id}`;
  const interactive = Array.isArray(l.blocks) && l.blocks.length;
  const practice = l.practice ? `<div class="ls-practice"><span>${sfIcon('bank', 32)}<span><b>Practice this skill</b><span>${esc(l.practice.skills ? l.practice.skills.join(', ') : 'Mixed questions from this section')} · ${l.practice.test}</span></span></span><button type="button" class="go" data-practice>Start 10 questions</button></div>` : '';
  const unit = unitOfLesson(c.id, l.id);
  const unitPractice = unit ? `<div class="ls-practice"><span>${sfIcon('bank', 32)}<span><b>Practice Unit ${unit.n}</b><span>AP-style questions, every answer explained${FRQ_UNITS[c.id]?.includes(unit.n) ? '. Optional: free-response questions too.' : ''}</span></span></span><a class="go" href="#/ap/${c.id}?unit=${unit.n}">Open practice</a></div>` : '';
  const finishHTML = `<p class="ls-done-sub">That's <b>${doneCount(c) + (learned()[key] ? 0 : 1)} of ${c.lessons.length}</b> in ${esc(c.title)}.${next ? ` Up next: lesson ${idx + 2}, ${esc(next.title)}.` : ' You finished the course.'}</p>
    <div class="ls-done-b">${next ? `<a class="go green lg" href="#/learn/${c.id}/${next.id}">Start lesson ${idx + 2}</a>` : `<a class="go green lg" href="#/learn">Find your next course</a>`}<a class="go ghost lg" href="#/learn/${c.id}">Back to ${esc(c.title)}</a></div>${unitPractice}${practice}`;

  // Focus page (canvas: Lesson): its own minimal header, no site nav. Close goes back to the course.
  document.body.classList.add('focus-page');
  root.innerHTML = `
  <div class="ls">
    <header class="ls-top"><div class="ls-top-in">
      <a class="ls-x" href="#/learn/${c.id}" aria-label="Close lesson and go back to ${esc(c.title)}">${uiIcon('close', 20)}</a>
      <div class="ls-t"><span>${esc(c.title)} <span aria-hidden="true">·</span> Lesson ${idx + 1} of ${c.lessons.length}</span><b>${esc(l.title)}</b></div>
      <div class="ls-prog" id="lsProg" role="progressbar" aria-label="Lesson progress"></div>
      <span class="ls-step" id="lsStep"></span>
      ${l.calculator ? `<div class="ls-tools" role="group" aria-label="Test tools"><button type="button" class="ls-tool" data-tool="calc" aria-pressed="false">${sfIcon('desmos', 24)}<span>Desmos</span></button><button type="button" class="ls-tool" data-tool="ref">${sfIcon('formulas', 24)}<span>Reference</span></button></div>` : ''}
    </div></header>
    <main class="ls-main">
      <div id="player"></div>
      <nav class="ls-skip" aria-label="Other lessons">
        ${prev ? `<a href="#/learn/${c.id}/${prev.id}">${uiIcon('chevron-back')} Lesson ${idx}: ${esc(prev.title)}</a>` : '<span></span>'}
        ${next ? `<a href="#/learn/${c.id}/${next.id}">Lesson ${idx + 2}: ${esc(next.title)} ${uiIcon('chevron-forward')}</a>` : '<span></span>'}
      </nav>
    </main>
  </div>`;

  const onProgress = (cur, total, steps) => {
    const bar = $('#lsProg', root), step = $('#lsStep', root);
    if (!bar) return;
    bar.hidden = !steps || total < 2;
    bar.setAttribute('aria-valuemin', 1); bar.setAttribute('aria-valuemax', total); bar.setAttribute('aria-valuenow', Math.min(total, cur + 1));
    bar.innerHTML = Array.from({ length: total }, (_, k) => `<i class="${k <= cur ? 'on' : ''}"></i>`).join('');
    step.textContent = !steps || total < 2 ? `${l.mins} min` : cur >= total ? 'Done' : `Step ${cur + 1} of ${total}`;
  };
  const mech = c.id === 'ap-physics-c-mech', blocks = withSims(blocksFor(l), c.id, l.id);
  // Optional practice after a Mechanics lesson: just the missed skills, or everything up to this unit (js/content/quizzes.js).
  const pickNext = (ts) => `<div class="np"><h3>Want more practice?</h3><p>This part is optional. Pick one.</p><div class="np-b">
    ${ts.length ? `<a class="qz-card" href="#/ap/${c.id}?quiz=fix&t=${ts.join(',')}"><b>Practice my weak points</b><span>5 new questions on ${ts.length === 1 ? 'the skill' : `the ${ts.length} skills`} you missed</span></a>` : ''}
    ${unit ? '' : `<a class="qz-card" href="#/ap/${c.id}?quiz=graphs"><b>Graphs only</b><span>15 graph questions from all units</span></a>`}<a class="qz-card" href="#/ap/${c.id}?quiz=mixed${unit ? `&to=${unit.n}` : ''}"><b>Mixed practice</b><span>10 questions from ${!unit ? 'all units' : unit.n > 1 ? `Units 1 to ${unit.n}` : 'Unit 1'}</span></a></div></div>`;
  let stop = () => {}, gone = false;
  const mount = (check = null, full = blocks) => {
    stop = mountLessonPlayer($('#player', root), {
      lesson: l, blocks: full, key, finishHTML, onProgress, styleSwitch: true, check,
      review: (rows) => weakPointsHTML(rows, () => '') + (mech ? pickNext(weakPoints(rows).templates) : ''),
      onFinish: (score) => saveLessonDone(key, score),
      onReplay: () => { stop(); delete store.data().lessonState?.[key]; store.save(); start(); scrollTo(0, 0); },
    });
  };
  // Mechanics lessons end with a final check. Its questions come from the question bank, which loads only here.
  const seedNow = () => store.data().lessonState?.[key]?.seed ?? Math.floor(Math.random() * 1e6);
  const start = () => (l.satCheck ? import('../content/sat/check.js').then((m) => {
    // SAT Math lessons end with 5 new questions from the skill's question generator.
    if (gone) return;
    const seed = seedNow();
    mount({ seed, blocks: m.satCheck(l.satCheck, seed) });
  }, (e) => { console.warn(e); if (!gone) mount(); }) : !mech ? mount() : import('../content/em/similar.js').then((m) => {
    if (gone) return;
    const seed = seedNow();
    mount({ seed, blocks: m.finalCheck(blocks, seed) }, m.fullBlocks(blocks));
  }, (e) => { console.warn(e); if (!gone) mount(); }));
  start();
  // SAT Math lessons: Desmos and the formula sheet sit at the top right, as on the real test.
  const calcBtn = $('[data-tool="calc"]', root);
  const onCalcClosed = () => calcBtn?.setAttribute('aria-pressed', 'false');
  document.addEventListener('calc-closed', onCalcClosed);
  const onClick = (e) => {
    const tool = e.target.closest('[data-tool]')?.dataset.tool;
    if (tool === 'calc') return calcBtn.setAttribute('aria-pressed', String(toggleCalculator('graphing', { dock: true })));
    if (tool === 'ref') return openReference();
    if (!e.target.closest('[data-practice]')) return;
    const p = l.practice;
    launchPractice({ test: p.test, section: p.section, keys: keysFor(p.test, p.section, null, p.skills), count: 10, title: l.title });
  };
  root.addEventListener('click', onClick);
  return () => { gone = true; stop(); root.removeEventListener('click', onClick); document.removeEventListener('calc-closed', onCalcClosed); document.body.classList.remove('focus-page'); };
}
