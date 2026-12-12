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
export const physicsCCourseView = (root) => coursePage(root, 'c');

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
