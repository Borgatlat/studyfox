// Physics (canvas: PhysicsCourse, PhysicsCCourse, LessonProjectile and the other engine lessons, Lab).
// Lessons and the lab run on the canvas's own "PL" engine, copied into js/physics/<key>.js by
// tools/build-physics.mjs and loaded only when a lesson opens.
import { esc } from '../util.js';
import { store } from '../store.js';
import { sfIcon, uiIcon } from '../ui/icon.js';
import { PHYSICS_1, PHYSICS_C } from '../content/physics-courses.js';
import { mountCanvasPage } from '../ui/dc-runtime.js';
import { examBox } from './ap.js';
import { SIMS, mountSim } from '../ui/sims/index.js';
import { getCourse } from '../content/courses.js';
import { UNIT_COURSES, unitLabel, courseTabs } from '../content/physics-units.js';
import { loadFrqs } from '../content/frq.js';
import { frqRows } from '../ui/frq.js';

// Built lessons: key -> where it sits in the courses. `topics` are "unit.topic" numbers it covers.
export const PHYSICS_LESSONS = {
  proj2d: { title: 'Vectors and Motion in Two Dimensions', course: 'p1', topics: ['1.5'], note: 'Projectile launcher with velocity and acceleration arrows, a shortcuts table, 11 multiple-choice and 3 free-response questions.' },
  circular: { title: 'Circular Motion', course: 'p1', topics: ['2.9'], note: 'Circular motion simulation, the period formulas and step-by-step mode.' },
  rolling: { title: 'Rolling', course: 'p1', topics: ['6.5'], note: 'A rolling race down a ramp: block, spheres, cylinder and hoop.' },
  torquec: { title: 'Torque and Rotational Dynamics (calculus)', course: 'c', topics: ['5.3', '5.4', '5.5', '5.6'], note: 'Rotational inertia by integration, a rod on a pivot, worked free response.' },
  angmomc: { title: 'Angular Momentum (calculus)', course: 'c', topics: ['6.1', '6.2', '6.3', '6.4'], note: 'Angular impulse with forces that change over time, the turntable simulation.' },
  plates: { title: 'Charged Plates', course: 'e', topics: [], note: 'Electric fields between charged plates, with charged particles you can launch.' },
  // Built from canvas templates (js/canvas/, rendered by js/ui/dc-runtime.js) instead of the engine.
  collisions: { title: 'Elastic and Inelastic Collisions', course: 'p1', topics: ['4.4'], canvas: true, note: 'Collision carts with momentum and energy bars, and a worked free response.' },
  rotation: { title: 'Connecting Linear and Rotational Motion', course: 'p1', topics: ['5.2'], canvas: true, note: 'A spinning disk and a rolling wheel, with a worked free response.' },
};
const COURSES = {
  p1: { title: 'AP Physics 1', route: '#/physics', units: PHYSICS_1, blurb: (n) => `<b>${PHYSICS_1.length} units</b>, ${n} lessons, in the order of the official course. Lessons have diagrams, and most have a simulation you can change.` },
  c: { title: 'AP Physics C: Mechanics', route: '#/physics-c', units: PHYSICS_C, blurb: () => `The calculus-based course: <b>${PHYSICS_C.length} units</b> in the order of the official course, with rotational inertia by integration and exam-format free-response questions.` },
};
const lessonFor = (course, num) => Object.entries(PHYSICS_LESSONS).find(([, l]) => l.course === course && l.topics.includes(num))?.[0];
const seen = () => (store.data().physicsSeen ||= {});

// ---------- course pages ----------
function coursePage(root, key) {
  const C = COURSES[key];
  const total = C.units.reduce((a, u) => a + u[2].length, 0);
  const built = Object.entries(PHYSICS_LESSONS).filter(([, l]) => l.course === key);
  const open = new Set(C.units.map((u, i) => i).filter((i) => C.units[i][2].some((_, ti) => lessonFor(key, `${i + 1}.${ti + 1}`))));
  function draw() {
    const opened = built.filter(([k]) => seen()[k]).length;
    const next = built.find(([k]) => !seen()[k]) || built[0];
    root.innerHTML = `
    <div class="ph sf-wrap">
      <nav class="sr-crumb" aria-label="Breadcrumb"><a href="#/ap">AP</a><span aria-hidden="true">/</span><span aria-current="page">${C.title}</span></nav>
      <div class="cp-head">
        <div class="cp-t"><div class="cp-title">${sfIcon('physics', 48)}<h1 class="qb-h1">${C.title}</h1></div><p class="sf-lead">${C.blurb(total)}</p>${examBox(key === 'p1' ? 'ap-physics-1' : 'ap-physics-c-mech')}</div>
        <div class="ph-cta">
          <div class="cp-prog"><span class="hd-bar"><i style="width:${built.length ? (100 * opened) / built.length : 0}%"></i></span><span><b>${opened} of ${built.length}</b> full lessons opened</span></div>
          ${next ? `<a class="go green lg" href="#/physics/${next[0]}">${opened ? 'Continue' : 'Start'}: ${esc(PHYSICS_LESSONS[next[0]].title)}</a><a class="ph-step" href="#/physics/${next[0]}?step">Step by step ${uiIcon('chevron-forward')}</a>` : ''}
        </div>
      </div>
      <div class="ph-legend"><span>In each lesson:</span><span class="ph-k">Simulation</span><span class="ph-k">Diagrams</span><span class="ph-k">Worked FRQ</span><button type="button" class="ph-all" id="phAll">${open.size === C.units.length ? 'Close all units' : 'Open all units'}</button></div>
      <div class="cp-cols">
        <div class="ph-units">
          ${C.units.map(([name, weight, topics], ui) => {
            const ready = topics.filter((_, ti) => lessonFor(key, `${ui + 1}.${ti + 1}`)).length;
            return `<section class="ph-u${open.has(ui) ? ' open' : ''}">
              <button type="button" class="ph-u-btn" data-u="${ui}" aria-expanded="${open.has(ui)}">
                <span><b>Unit ${ui + 1}: ${esc(name)}</b><span>${topics.length} topics · ${topics.filter((t) => t[1]).length} simulations · ${esc(weight.replace(' [CHECK]', ''))} of the exam${ready ? ` · <em>${ready} ready</em>` : ''}</span></span>
                <span class="ph-sign" aria-hidden="true">${open.has(ui) ? '−' : '+'}</span>
              </button>
              ${open.has(ui) ? `<div class="ph-topics">${topics.map(([t, sim], ti) => {
                const num = `${ui + 1}.${ti + 1}`, lk = lessonFor(key, num);
                const inner = `<span class="ph-dot${lk && seen()[lk] ? ' done' : ''}" aria-hidden="true"></span><span class="ph-t">${num} ${esc(t)}</span><span class="ph-tags">${sim ? `<span>Sim: ${esc(sim)}</span>` : ''}${lk ? '<span class="ready">Ready</span>' : '<span class="soon">Coming soon</span>'}</span>`;
                return lk ? `<a class="ph-row" href="#/physics/${lk}">${inner}</a>` : `<div class="ph-row off">${inner}</div>`;
              }).join('')}</div>` : ''}
            </section>`;
          }).join('')}
          <p class="ph-foot">Unit and topic names follow the official AP course framework. Topics marked Ready have full lessons; the rest are on the way. Practice questions for every unit are on the <a href="#/ap/${key === 'p1' ? 'ap-physics-1' : 'ap-physics-c-mech'}">${C.title} question bank</a>.</p>
        </div>
        <aside class="cp-side ph-side">
          <a class="cp-link big ph-lab" href="#/lab">${sfIcon('physics', 40)}<span><b>Physics lab</b><span>Collisions, ramps, pendulums, charges and more. Change anything and watch the formulas and arrows update.</span></span></a>
          ${Object.entries(PHYSICS_LESSONS).filter(([, l]) => l.course !== key).map(([k, l]) => `<a class="cp-link" href="#/physics/${k}"><span><b>${esc(l.title)}</b><span>${l.course === 'e' ? 'Electricity and magnetism' : COURSES[l.course].title}. ${esc(l.note)}</span></span></a>`).join('')}
          <a class="cp-link" href="${key === 'p1' ? '#/physics-c' : '#/physics'}"><span><b>${key === 'p1' ? 'AP Physics C: Mechanics' : 'AP Physics 1'}</b><span>${key === 'p1' ? 'The calculus-based course.' : 'The algebra-based course.'}</span></span></a>
        </aside>
      </div>
    </div>`;
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-u],#phAll');
    if (!b) return;
    if (b.id === 'phAll') { const all = open.size === C.units.length; open.clear(); if (!all) C.units.forEach((_, i) => open.add(i)); }
    else { const i = +b.dataset.u; open.has(i) ? open.delete(i) : open.add(i); }
    draw();
  });
  draw();
}
export const physicsCourseView = (root) => coursePage(root, 'p1');
export const physicsCCourseView = (root) => unitCoursePage(root, 'ap-physics-c-mech');
export const physicsEMCourseView = (root) => unitCoursePage(root, 'ap-physics-c-em');

// The two AP Physics C courses: a Lessons tab grouped by exam unit, next to the Practice tab (js/views/ap.js).
// Three kinds of lesson sit in a unit: full course lessons (E&M), engine lessons above (Mechanics), and older one-page lessons.
function unitCoursePage(main, cid) {
  main.replaceChildren();
  const root = main.appendChild(document.createElement('div'));
  const { units } = UNIT_COURSES[cid], course = getCourse(cid), em = cid === 'ap-physics-c-em';
  const ids = new Map(course.lessons.map((l) => [l.id, l]));
  const courseRow = (id, short) => { const l = ids.get(id); return l && { href: `#/learn/${cid}/${id}`, key: id, title: l.title, mins: l.mins, done: !!store.data().learned[`${cid}/${id}`], short: short || !l.blocks }; };
  const engineRow = (n, ti) => { const k = em ? null : lessonFor('c', `${n}.${ti + 1}`); return k && { href: `#/physics/${k}`, key: k, title: PHYSICS_LESSONS[k].title, done: !!seen()[k] }; };
  const listed = new Set(units.flatMap((u) => [u.short, ...u.topics.flatMap((t) => t[1])]));
  // A course lesson no unit lists (added later in the database) still has to be reachable.
  const extra = course.lessons.filter((l) => !listed.has(l.id)).map((l) => courseRow(l.id));
  const rowsOf = (u) => u.topics.map(([name, lessons, also, sim], ti) => ({
    num: `${u.n}.${ti + 1}`, name, sim, rows: [...lessons.map((id) => courseRow(id)), engineRow(u.n, ti)].filter(Boolean), also: also && ids.has(also) ? courseRow(also) : null,
  }));
  const unique = (rows) => [...new Map(rows.map((r) => [r.key, r])).values()];
  const lessonsOf = (u) => unique([u.short && courseRow(u.short, true), ...rowsOf(u).flatMap((t) => t.rows)].filter(Boolean));
  const left = (u) => lessonsOf(u).some((r) => !r.done);
  const open = new Set([units.find((u) => left(u)) || units[0]].map((u) => u.n));

  let frqs = [];
  const word = em ? 'done' : 'opened'; // Mechanics' engine lessons only record that they were opened
  function draw() {
    const all = unique([...units.flatMap(lessonsOf), ...extra]), done = all.filter((r) => r.done).length;
    // Lesson order: the course's own for E&M; Mechanics goes unit by unit.
    const order = em ? course.lessons.map((l) => all.find((r) => r.key === l.id)).filter(Boolean) : all;
    const next = order.find((r) => !r.done) || order[0];
    const full = all.filter((r) => !r.short).length;
    root.innerHTML = `
    <div class="ph sf-wrap">
      <nav class="sr-crumb" aria-label="Breadcrumb"><a href="#/ap">AP</a><span aria-hidden="true">/</span><span aria-current="page">${esc(course.title)}</span></nav>
      <div class="cp-head">
        <div class="cp-t"><div class="cp-title">${sfIcon('physics', 48)}<h1 class="qb-h1">${esc(course.title)}</h1></div>
          <p class="sf-lead"><b>${units.length} units</b>, the same ones as on the AP exam. <b>${full} full lessons</b> so far${all.length > full ? `, plus ${all.length - full} short ones` : ''}.</p>${examBox(cid)}</div>
        <div class="ph-cta">
          <div class="cp-prog"><span class="hd-bar"><i style="width:${all.length ? (100 * done) / all.length : 0}%"></i></span><span><b>${done} of ${all.length}</b> lessons ${word}</span></div>
          ${next ? `<a class="go green lg" href="${next.href}">${done === all.length ? 'Review' : done ? 'Continue' : 'Start'}: ${esc(next.title)}</a>${next.href.startsWith('#/physics/') ? `<a class="ph-step" href="${next.href}?step">Step by step ${uiIcon('chevron-forward')}</a>` : ''}` : ''}
        </div>
      </div>
      ${courseTabs(cid, 'lessons')}
      <div class="ph-legend"><span>Open a unit to see its topics.</span><button type="button" class="ph-all" id="phAll">${open.size === units.length ? 'Close all units' : 'Open all units'}</button></div>
      <div class="cp-cols">
        <div class="ph-units">
          ${units.map((u) => {
            const ls = lessonsOf(u), d = ls.filter((r) => r.done).length, isOpen = open.has(u.n), short = u.short && ids.has(u.short), fullHere = ls.some((r) => !r.short);
            return `<section class="ph-u${isOpen ? ' open' : ''}">
              <button type="button" class="ph-u-btn" data-u="${u.n}" aria-expanded="${isOpen}">
                <span><b>${esc(unitLabel(u))}</b><span>${[`${u.topics.length} topics`, u.weight && `${u.weight} of the exam`].filter(Boolean).join(' · ')}${ls.length ? ` · <em>${d} of ${ls.length} ${ls.length === 1 ? 'lesson' : 'lessons'} ${word}</em>` : ''}</span></span>
                <span class="ph-sign" aria-hidden="true">${isOpen ? '−' : '+'}</span>
              </button>
              ${isOpen ? `<div class="ph-topics">
                ${short ? (() => { const r = courseRow(u.short, true); return `<a class="ph-row" href="${r.href}">${dot(r.done)}<span class="ph-t">${esc(r.title)}<small>${r.mins} min${fullHere ? '' : '. A quick overview for now. Fuller lessons are coming.'}</small></span><span class="ph-tags"><span>Short lesson</span>${r.done ? '<span class="ready">Done</span>' : ''}</span></a>`; })() : ''}
                ${rowsOf(u).map((t) => {
                  const name = `${t.num} ${esc(t.name)}`, sim = t.sim ? `<span>Sim: ${esc(t.sim)}</span>` : '';
                  if (t.rows.length) return t.rows.map((r) => `<a class="ph-row" href="${r.href}">${dot(r.done)}<span class="ph-t">${name}<small>${esc(r.title)}${r.mins ? ` · ${r.mins} min` : ''}</small></span><span class="ph-tags">${sim}<span class="ready">${r.done ? (em ? 'Done' : 'Opened') : 'Ready'}</span></span></a>`).join('');
                  if (t.also) return `<a class="ph-row" href="${t.also.href}">${dot(t.also.done)}<span class="ph-t">${name}<small>Part of: ${esc(t.also.title)}</small></span><span class="ph-tags"><span class="ready">${t.also.done ? 'Done' : 'Ready'}</span></span></a>`;
                  return `<div class="ph-row off">${dot(false)}<span class="ph-t">${name}</span><span class="ph-tags">${sim}<span class="soon">Coming soon</span></span></div>`;
                }).join('')}
                ${frqs.some((f) => f.unit === u.n) ? `<div class="fq-rows"><h3>Free response</h3>${frqRows(cid, frqs.filter((f) => f.unit === u.n))}</div>` : ''}
                <div class="ph-u-foot"><a class="go line sm" href="#/ap/${cid}?unit=${u.n}">Practice Unit ${u.n}</a></div>
              </div>` : ''}
            </section>`;
          }).join('')}
          ${extra.length ? `<section class="ph-u open"><div class="ph-u-btn"><span><b>${em ? 'More lessons' : 'For all units'}</b></span></div><div class="ph-topics">${extra.map((r) => `<a class="ph-row" href="${r.href}">${dot(r.done)}<span class="ph-t">${esc(r.title)}<small>${r.mins} min</small></span></a>`).join('')}</div></section>` : ''}
          <p class="ph-foot">Units and topics follow the AP course outline. Ready means there's a full lesson.</p>
        </div>
        <aside class="cp-side ph-side">
          <a class="cp-link big ph-lab" href="#/lab">${sfIcon('physics', 40)}<span><b>Physics lab</b><span>${em ? 'Charges, fields, circuits and capacitors. Change anything and watch what happens.' : 'Collisions, ramps, pendulums and more. Change anything and watch the formulas and arrows update.'}</span></span></a>
          ${Object.entries(PHYSICS_LESSONS).filter(([, l]) => (em ? l.course === 'e' : l.course === 'p1')).map(([k, l]) => `<a class="cp-link" href="#/physics/${k}"><span><b>${esc(l.title)}</b><span>${em ? '' : 'AP Physics 1. '}${esc(l.note)}</span></span></a>`).join('')}
          <a class="cp-link" href="${em ? '#/physics-c' : '#/learn/ap-physics-c-em'}"><span><b>${em ? 'AP Physics C: Mechanics' : 'AP Physics C: Electricity and Magnetism'}</b><span>The other half of AP Physics C.</span></span></a>
          ${em ? '' : '<a class="cp-link" href="#/physics"><span><b>AP Physics 1</b><span>The algebra-based course.</span></span></a>'}
        </aside>
      </div>
    </div>`;
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-u],#phAll');
    if (!b) return;
    if (b.id === 'phAll') { const all = open.size === units.length; open.clear(); if (!all) units.forEach((u) => open.add(u.n)); }
    else { const n = +b.dataset.u; open.has(n) ? open.delete(n) : open.add(n); }
    draw();
    (b.id ? root.querySelector('#phAll') : root.querySelector(`[data-u="${b.dataset.u}"]`))?.focus({ preventScroll: true });
  });
  draw();
  loadFrqs(cid).then((l) => { if (l.length && root.isConnected) { frqs = l; draw(); } }).catch((e) => console.warn(e));
}
const dot = (done) => `<span class="ph-dot${done ? ' done' : ''}" aria-hidden="true"></span>`;

// ---------- loading the engine ----------
const loading = {};
function loadEngine(key) {
  if (window.SF_PHYSICS?.[key]) return Promise.resolve(window.SF_PHYSICS[key]);
  loading[key] ||= new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = `js/physics/${key}.js`;
    s.onload = () => (window.SF_PHYSICS?.[key] ? ok(window.SF_PHYSICS[key]) : no(new Error('The lesson did not start.')));
    s.onerror = () => no(new Error('The lesson could not load. Check your connection and try again.'));
    document.head.appendChild(s);
  }).catch((e) => { delete loading[key]; throw e; });
  return loading[key];
}
const failHTML = (msg) => `<div class="ph-fail"><p>${esc(msg)}</p><a class="go line" href="javascript:location.reload()">Try again</a></div>`;

// ---------- a lesson ----------
export function physicsLessonView(root, { lesson }) {
  const L = PHYSICS_LESSONS[lesson];
  if (!L) { location.hash = '#/physics'; return; }
  const C = COURSES[L.course];
  seen()[lesson] = Date.now(); store.save();
  if (L.canvas) {
    root.innerHTML = '<div class="ph-host ph-canvas" id="phHost"><p class="hd-empty">Loading the lesson…</p></div>';
    const host = root.querySelector('#phHost');
    let stop = null, gone = false;
    import(`../canvas/${lesson}.js`).then((page) => { if (!gone && host.isConnected) stop = mountCanvasPage(host, page); })
      .catch(() => { if (host.isConnected) host.innerHTML = failHTML('The lesson could not load. Check your connection and try again.'); });
    return () => { gone = true; stop?.(); };
  }
  root.innerHTML = `<div class="ph-lesson">
    <nav class="sr-crumb sf-wrap" aria-label="Breadcrumb"><a href="#/ap">AP</a><span aria-hidden="true">/</span><a href="${C ? C.route : '#/physics'}">${C ? C.title : 'Physics'}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(L.title)}</span></nav>
    <div class="ph-host" id="phHost"><p class="hd-empty">Loading the lesson…</p></div>
  </div>`;
  const host = root.querySelector('#phHost');
  loadEngine(lesson).then((PL) => {
    if (!host.isConnected) return;
    window.PL = PL; // parts of the engine look itself up here
    host.innerHTML = '';
    PL.lesson(host, PL.LESSONS[lesson]);
  }).catch((e) => { if (host.isConnected) host.innerHTML = failHTML(e.message); });
}

// ---------- the lab ----------
// Electricity simulations under the engine's lab (js/ui/sims/electro.js). #/lab?em=<kind> opens one directly.
const LAB_EM = [
  ['induction', 'Try to leave the sphere positive, then negative, without changing the rod. Can you do both?'],
  ['charge-share', 'Start with 8, −4 and 0 nC. In how few touches can you leave C with +2 nC?'],
  ['field-map', 'Find a spot where the field is zero but the potential isn’t. Then find one where the potential is zero but the field isn’t.'],
  ['plate-energy', 'Run a proton, then an electron, at the same voltage. Same energy? Same speed?'],
  ['capacitor-lab', 'Double the gap with the battery connected, then reset it, disconnect, and double it again. Compare the energy.'],
];
export function labView(root) {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  root.innerHTML = `<div class="ph-lab-page">
    <div class="sf-wrap ph-lab-head">
      <div class="cp-title">${sfIcon('physics', 48)}<div><h1 class="qb-h1">Physics lab</h1><p class="sf-lead">Move the sliders. Watch what changes, and by how much.</p></div></div>
      <div class="ph-sims" id="phSims" role="tablist" aria-label="Experiments"></div>
    </div>
    <div class="ph-host" id="phHost"><p class="hd-empty">Loading the lab…</p></div>
    <section class="sf-wrap ph-em" id="phEm" aria-labelledby="phEmH">
      <h2 id="phEmH">Electricity</h2><p class="sf-lead">Charge things up, map a field, and take a capacitor apart.</p>
      <div class="ph-sims" role="group" aria-label="Electricity simulations">${LAB_EM.map(([k]) => `<button type="button" class="qb-chip" data-em="${k}" aria-pressed="false">${esc(SIMS[k].title)}</button>`).join('')}</div>
      <div class="ph-em-host" id="phEmHost"></div>
    </section>
  </div>`;
  const host = root.querySelector('#phHost'), tabs = root.querySelector('#phSims');
  const em = root.querySelector('#phEm'), emHost = root.querySelector('#phEmHost');
  let stopEm = null;
  const openEm = (kind) => {
    stopEm?.();
    em.querySelectorAll('[data-em]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.em === kind));
    emHost.innerHTML = '<div></div>';
    stopEm = mountSim(emHost.firstChild, { kind, try: LAB_EM.find(([k]) => k === kind)[1] });
  };
  em.addEventListener('click', (e) => { const b = e.target.closest('[data-em]'); if (b) openEm(b.dataset.em); });
  const want = LAB_EM.some(([k]) => k === q.get('em')) ? q.get('em') : '';
  openEm(want || LAB_EM[0][0]);
  loadEngine('lab').then((PL) => {
    if (!host.isConnected) return;
    window.PL = PL;
    // The engine draws its own list of simulations; ?sim=<key> (e.g. #/lab?sim=pendulum) opens one directly.
    const SIMS = window.SF_PHYSICS_SIMS || {};
    const keys = Object.values(SIMS);
    host.innerHTML = '';
    PL.mount(host, { sim: keys.includes(q.get('sim')) ? q.get('sim') : keys[0] });
    tabs.remove();
    if (want) em.scrollIntoView();
  }).catch((e) => { if (host.isConnected) host.innerHTML = failHTML(e.message); });
  return () => stopEm?.();
}
