// Homepage for visitors (canvas: Main, Phone). Signed-in students land on their dashboard instead.
// Live numbers come from the data layer; the sample question is the real SAT question of the day.
import { tex, esc, checkSpr } from '../util.js';
import { store } from '../store.js';
import { foxSVG } from '../avatar.js';
import { questionOfTheDay } from '../gen/index.js';
import { COURSES } from '../content/courses.js';
import { CREATOR } from '../config.js';
import { data } from '../data/index.js';
import { goBtn, arrowIcon } from '../ui/button.js';
import { sfIcon } from '../ui/icon.js';
import { loadDesmos } from '../ui/desmos.js';
import { dither } from '../ui/dither.js';
import { bindPeekFox, peekFoxHTML } from '../ui/peek-fox.js';
import { whileVisible, onceVisible } from '../ui/motion.js';
import { fillBar, runFills } from '../ui/fill.js';

const L = (i) => 'ABCDE'[i];
/** Course count, read from the course list so it can't drift. */
export const courseCount = () => COURSES.length;

// "What are you studying for?" chips: name, icon, where it goes.
const SUBJECTS = [['SAT', 'sat'], ['ACT', 'test'], ['AP Biology', 'biology'], ['AP U.S. History', 'scroll'], ['AP Calculus AB', 'calculus'],
  ['AP Chemistry', 'chemistry'], ['Algebra 1', 'formulas'], ['Algebra 2', 'formulas'], ['Geometry', 'formulas'],
  ['Precalculus', 'precalc'], ['Statistics', 'statistics'], ['Chemistry', 'chemistry'], ['Physics', 'physics'], ['Biology', 'biology']];
function subjectHref(name) {
  if (name === 'SAT' || name === 'ACT') return '#/practice';
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const c = COURSES.find((x) => norm(x.title) === norm(name)) || COURSES.find((x) => norm(x.title).startsWith(norm(name)));
  return c ? `#/learn/${c.id}` : name.startsWith('AP ') ? '#/ap' : '#/learn';
}

const FAQS = [
  ['Is it really free?', 'Yes. Every course, flashcard set, practice question, and practice test is free. There are no ads, no premium tier, and no limits.'],
  ['Do I need an account?', 'Yes, a free one, so your progress gets saved. Sign in with Google, Apple, or Microsoft to sync across devices, or use email to keep it on this device.'],
  ['What subjects are covered?', 'Math from Algebra 1 through Calculus and Statistics, Biology, Chemistry, Physics, English, history, study skills, every AP course, and SAT and ACT prep.'],
  ['Where do the SAT and ACT questions come from?', 'Math and science questions are generated from templates that follow each official skill. Reading and writing questions come from an original, hand-written bank. Nothing is copied from official tests, and scores are estimates.'],
  ['Where is my data stored?', 'Every account, email, Google, or Apple, saves your progress to the cloud, so it syncs across your devices and the StudyFox app. You can also export a backup any time from Settings.'],
];

const CHECK = '<svg width="16" height="16" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2 5 8.6l4.5-5" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CROSS = '<svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3 3 9" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>';
const CALC = '<svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true"><rect x="3.5" y="1.5" width="11" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="6" y="4" width="6" height="3" fill="currentColor"/><circle cx="6.5" cy="10" r=".9" fill="currentColor"/><circle cx="9" cy="10" r=".9" fill="currentColor"/><circle cx="11.5" cy="10" r=".9" fill="currentColor"/><circle cx="6.5" cy="13" r=".9" fill="currentColor"/><circle cx="9" cy="13" r=".9" fill="currentColor"/><circle cx="11.5" cy="13" r=".9" fill="currentColor"/></svg>';
const PLUS = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v14M3 10h14" stroke="var(--green)" stroke-width="2.2" stroke-linecap="round"/></svg>';
const NOTE_ARROW = '<svg width="70" height="34" viewBox="0 0 84 40" aria-hidden="true" style="display:block;flex:none;transform:scaleX(-1)"><path d="M78 6C62 30 32 36 8 26" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M17 20 8 26l9 6" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const bankCounts = () => { let s = null; try { s = JSON.parse(localStorage.getItem('sf_bank_counts')); } catch {} return { sat: s?.sat || 1754, act: s?.act || 2312 }; };

function joinPill(n) {
  const foxes = data.sampleFoxes().slice(0, 3).map((a, i) => `<span class="fox-ring" style="z-index:${3 - i}">${foxSVG(a, { size: 44 })}</span>`).join('');
  return `<a href="#/signup" class="sf-join rise d2${n ? '' : ' is-loading'}" data-live="students-count"${n ? '' : ' aria-hidden="true" tabindex="-1"'}>
    <span class="sf-join-stack" aria-hidden="true">${foxes}</span>
    <span class="sf-join-t"><b class="sf-join-n">${n.toLocaleString()}</b><span class="sf-join-l">students already study here. You’re next.</span></span></a>`;
}

const chip = ([name, ic], hidden) => `<a href="${subjectHref(name)}" class="sf-chip"${hidden ? ' tabindex="-1"' : ''}>${sfIcon(ic, 24)}${esc(name)}</a>`;

function float(cls, r, ic, text, id = '') {
  return `<div class="sf-float ${cls}"style="--r:${r}deg"${id ? ` id="${id}"` : ''}>${sfIcon(ic, 32)}<span>${text}</span></div>`;
}

function stepCard(ic, n, title, body, art, tint) {
  return `<div class="hm-step reveal" data-delay="${(n - 1) * 60}"><div class="hm-step-art" style="--tint:var(--tint-${tint})">${art}</div>
    <div class="hm-step-t"><div class="hm-step-k">${sfIcon(ic, 32)}<span>Step ${n}</span></div><h3>${title}</h3><p>${body}</p></div></div>`;
}

function feature({ ic, eyebrow, title, body, note, cta, href, tint, ink, shot, top }) {
  return `<div class="hm-feat" style="top:${top}px">
    <div class="hm-feat-t">
      <div><div class="eyebrow">${sfIcon(ic, 32)}${eyebrow}</div><h2 class="sf-h3">${title}</h2></div>
      <p class="sf-body">${body}</p>
      ${note ? `<div class="hm-note">${`<span>${note}</span>`}${NOTE_ARROW}</div>` : ''}
      <div>${goBtn(cta, { href })}</div>
    </div>
    <div class="shot-panel${shot.center ? ' center' : ''}" style="--tint:var(--tint-${tint});--ink:var(--tint-${ink || tint}-ink)">${shot.html}</div>
  </div>`;
}
const win = (src, alt) => `<div class="shot-win"><img src="${src}" alt="${esc(alt)}" loading="lazy" decoding="async"></div>`;

const DESMOS_ART = `<div class="hm-desmos" role="img" aria-label="Desmos graph: y = 3(x − 2) and y = 2x + 7 cross at the point 13, 33">
  <div class="hm-desmos-row"><i style="background:var(--desmos-red)"></i><span class="m"><i>y</i> = 3(<i>x</i> − 2)</span></div>
  <div class="hm-desmos-row"><i style="background:var(--desmos-blue)"></i><span class="m"><i>y</i> = 2<i>x</i> + 7</span></div>
  <svg viewBox="0 0 560 300" aria-hidden="true"><g stroke="var(--line-3)" stroke-width="1.5">${[0, 112, 168, 224, 280, 336, 392, 448, 504].map((x) => `<line x1="${x}" y1="0" x2="${x}" y2="300"/>`).join('')}${[272.7, 218.2, 190.9, 163.6, 136.4, 109.1, 81.8, 54.5, 27.3].map((y) => `<line x1="0" y1="${y}" x2="560" y2="${y}"/>`).join('')}</g>
  <line x1="56" y1="0" x2="56" y2="300" stroke="var(--gray-2)" stroke-width="2"/><line x1="0" y1="245.5" x2="560" y2="245.5" stroke="var(--gray-2)" stroke-width="2"/>
  <g font-family="Arial, sans-serif" font-size="13" fill="var(--gray)"><text x="168" y="263" text-anchor="middle">4</text><text x="280" y="263" text-anchor="middle">8</text><text x="392" y="263" text-anchor="middle">12</text><text x="504" y="263" text-anchor="middle">16</text><text x="49" y="195" text-anchor="end">10</text><text x="49" y="141" text-anchor="end">20</text><text x="49" y="86" text-anchor="end">30</text><text x="49" y="32" text-anchor="end">40</text></g>
  <line x1="0" y1="310.9" x2="560" y2="-16.4" stroke="var(--desmos-red)" stroke-width="4"/><line x1="0" y1="229.1" x2="560" y2="10.9" stroke="var(--desmos-blue)" stroke-width="4"/>
  <circle cx="420" cy="65.5" r="7" fill="var(--gray)" stroke="var(--card)" stroke-width="2.5"/><rect x="432" y="78" width="104" height="32" rx="6" fill="var(--card)" stroke="var(--line-2)"/><text x="484" y="99" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="var(--ink)">(13, 33)</text></svg></div>`;

export function homeView(root) {
  const { sat, act } = bankCounts();
  const nCourses = courseCount();
  const nStu = data.cachedStudentsCount();
  const signedIn = !!store.user();
  const streak = signedIn ? data.unlockProgress().streak : 0;
  const fromShell = root.dataset.shell === 'home';

  root.innerHTML = `<div class="hm">
  <section class="sf-wrap hm-hero">
    <h1 class="sf-h1 rise"><span class="hm-free">Free<svg viewBox="0 0 200 16" aria-hidden="true"><path class="ul-draw" d="M4 11C55 4 130 3 196 8" pathLength="1" stroke="var(--fox)" stroke-width="8" stroke-linecap="round" fill="none"/></svg></span> SAT and ACT practice that actually explains the answers.</h1>
    <p class="sf-lead hm-sub rise d1"><b>${(sat + act).toLocaleString()} questions</b> in the real test format, plus AP classes and a Desmos course, without ads or paywall.</p>
    <div class="hm-ctas rise d2">${goBtn('Start practicing', { href: signedIn ? '#/practice' : '#/signup', tone: 'green', size: 'lg' })}<a class="go lg hm-line" href="#/finals">Plan my finals</a>
      <button type="button" class="go ghost lg" id="toTry">Try the question below<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style="margin-left:6px"><path d="M8 2.5V13M3.5 8.5 8 13l4.5-4.5" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
    <p class="sf-small hm-acct rise d2">Free account. Sign up with <b class="sf-b">Google, Apple, or Microsoft</b>.</p>
    ${joinPill(nStu)}
    <div class="hm-subjects rise d3">
      <div class="hm-subjects-k">What are you studying for?</div>
      <nav class="sf-marquee" aria-label="Pick what you're studying for"><div class="sf-track">
        <div class="sf-group">${SUBJECTS.map((s) => chip(s)).join('')}</div>
        <div class="sf-group sf-dup" aria-hidden="true">${SUBJECTS.map((s) => chip(s, true)).join('')}</div>
      </div></nav>
      <a href="#/learn" class="link-go">See all ${nCourses} courses${arrowIcon()}</a>
    </div>
  </section>

  <section class="sf-wrap hm-fin" aria-labelledby="hmFin">
    <div class="hm-fin-in">
      <div class="hm-fin-t"><div class="eyebrow">${sfIcon('calendar', 32)}Finals study planner</div><h2 class="sf-h2" id="hmFin">Studying for finals?</h2>
        <p class="sf-body">Add your finals and your grades. See <b>the score you need</b> on each one, and <b>what to study each day</b> until then.</p>
        <div class="hm-fin-b">${goBtn('Plan my finals', { href: '#/finals', tone: 'green' })}<a class="go hm-line" href="#/practice-test">Build a practice test</a></div>
        <p class="sf-small">Practice tests are for AP Physics C: Mechanics, E&amp;M, or both. Pick your units, the number of questions and the time.</p></div>
      <ol class="hm-fin-d" aria-label="Example of a finals plan">
        <li><b>Mon</b><span><b>Learn</b> Electric flux and Gauss’s law, 30 min</span></li><li><b>Tue</b><span><b>Practice</b> Units 8 and 9, 45 min</span></li><li><b>Wed</b><span><b>Practice test</b> 15 multiple choice, 1 free response</span></li><li><b>Thu</b><span><b>Light review</b> What you missed, 20 min</span></li><li class="x"><b>Fri</b><span><b>Physics C final</b> You need 84%</span></li></ol>
    </div>
  </section>

  <section id="try" class="hm-try">
    <div class="hm-try-band">
      <div class="dither-host" aria-hidden="true"></div>
      ${float('f1', -3, 'correct', 'Every answer explained')}
      ${float('f2', 3, 'streak', streak ? `${streak}-day streak` : 'Keep a daily streak', 'streakFloat')}
      ${float('f5', 2, 'mistakes', 'Misses saved to retry')}
      ${float('f6', -2, 'desmos', 'Desmos calculator included')}
      <div class="hm-glass"><div class="hm-q" id="qotd"></div></div>
    </div>
  </section>

  <section class="sf-wrap hm-sec">
    <h2 class="sf-h2 center reveal">Pick a test. Practice. Fix your misses.</h2>
    <p class="sf-lead center hm-sec-sub reveal">Works the same whether it's the SAT, the ACT, or AP Bio.</p>
    <div class="hm-steps">
      ${stepCard('sat', 1, 'Pick your test', `The SAT, the ACT, or any of our <b>${nCourses} courses</b>, all free.`, `<div class="hm-mini"><div class="hm-mini-k">What are you studying for?</div><div class="hm-mini-chips"><span class="on">${CHECK}SAT</span><span>ACT</span><span>AP Biology</span><span>AP U.S. History</span></div></div>`, 'green')}
      ${stepCard('correct', 2, 'Practice and see why', 'Every answer comes with <b>a short explanation</b>, right or wrong.', `<div class="hm-mini hm-mini-ans"><div class="bad"><span>${CROSS}</span><span class="m">9</span></div><div class="ok"><span>${CHECK}</span><span class="m">13</span></div><div class="why"><b>Why:</b> distribute the 3 first, then solve.</div></div>`, 'yellow')}
      ${stepCard('mistakes', 3, 'Retry what you missed', 'Anything you get wrong lands in <b>a review set</b> so you can come back to it.', `<div class="hm-mini hm-mini-rev"><div class="hm-mini-h"><b>Review set</b><span>2 questions</span></div><div class="row"><i></i><b>#205</b><span>Ratios and rates</span></div><div class="row"><i></i><b>#212</b><span>Linear equations</span></div><span class="retry">Retry 2</span></div>`, 'pink')}
    </div>
  </section>

  <section class="hm-quote">
    <figure class="reveal">
      <blockquote>“I went from <b>1150 to 1540</b> on the SAT and kept straight A's doing it. I joined StudyFox so every student has access to high quality Test Preparation”</blockquote>
      <figcaption><img src="assets/shots/lucas-borgarello.jpg" alt="Lucas Borgarello" width="48" height="48" loading="lazy"><span><b>Lucas Borgarello</b><span>StudyFox team</span></span></figcaption>
    </figure>
  </section>

  <section class="sf-wrap hm-sec" aria-label="Features">
    ${feature({ ic: 'bank', eyebrow: 'Question bank', title: `${sat.toLocaleString()} SAT and ${act.toLocaleString()} ACT questions.`, body: 'Every one comes with <b>a worked explanation</b>, so you learn from your mistakes.', note: 'Even your wrong answer gets explained', cta: 'Start practicing', href: '#/practice', tint: 'green', top: 96, shot: { html: win('assets/shots/question-explained.jpg', 'StudyFox step-by-step explanation for a hard SAT question: why the picked answer, Exactly five, is tempting and why it is wrong, then the first step of the solution') } })}
    ${feature({ ic: 'test', eyebrow: 'Practice tests', title: 'Take a full test before test day.', body: '<b>Adaptive SAT modules</b> and <b>full ACT sections</b>, timed and scored.', cta: 'Start practicing', href: '#/exams', tint: 'yellow', top: 116, shot: { html: win('assets/shots/practice-test.jpg', 'A StudyFox SAT practice test: Reading and Writing, Module 1, question 1, with the timer and answer choices') } })}
    ${feature({ ic: 'desmos', eyebrow: 'Desmos for the SAT', title: 'Learn the calculator built into the SAT.', body: '<b>Eleven short lessons</b> on graphing your way through SAT math, so you can solve questions quickly.', note: 'Click where they cross', cta: 'Start the course', href: '#/calculator', tint: 'blue', top: 136, shot: { center: true, html: DESMOS_ART } })}
    ${feature({ ic: 'mistakes', eyebrow: 'Mistake log', title: "See where you're losing points.", body: 'Every miss gets saved, and you can check your <b>accuracy for each skill</b>.', cta: 'Start practicing', href: '#/review', tint: 'pink', top: 156, shot: { html: win('assets/shots/review-set.jpg', 'StudyFox review set: practice 5 mistakes, a list of missed questions, and accuracy by skill') } })}
  </section>

  <section class="sf-wrap hm-sec">
    <div class="hm-classes reveal">
      <div><div class="eyebrow">${sfIcon('courses', 32)}AP, courses, and flashcards</div><h2 class="sf-h2">Studying for a class too?</h2>${goBtn('Browse classes', { href: '#/learn', cls: 'hm-classes-go' })}</div>
      <p class="sf-lead"><b>${nCourses} courses</b> with short lessons, and <b>flashcards</b> made from your notes.</p>
    </div>
    <div class="shot-panel settle hm-video reveal" style="--tint:var(--tint-purple)"><div class="shot-win"><video src="assets/shots/circular-motion.mp4" poster="assets/shots/circular-motion-poster.jpg" autoplay muted loop playsinline preload="none" aria-label="The animated lesson video from AP Physics 1, 2.9 Circular Motion: a ball on a string moving in a circle at a steady speed, with its velocity arrow turning"></video></div></div>
  </section>

  <section class="sf-wrap hm-sec">
    <div class="hm-creator reveal">
      <img src="assets/shots/daniel-johnson.jpg" alt="${esc(CREATOR)}" width="120" height="120" loading="lazy">
      <figure><blockquote>"I started StudyFox because most of the good prep was behind a paywall. If something's missing or broken, message me and I'll fix it."</blockquote><figcaption>${esc(CREATOR)}, creator of StudyFox</figcaption></figure>
    </div>
  </section>

  <section class="sf-wrap hm-sec">
    <div class="hm-faq">
      <div class="reveal"><h2 class="sf-h2">Questions</h2><p class="sf-body">Something else on your mind? <a href="#/contact" class="hm-contact">Contact us</a></p></div>
      <div class="faq2 reveal">${FAQS.map(([q, a], i) => `<div><button type="button" aria-expanded="${i === 0}" aria-controls="faq${i}"><span>${q}</span>${PLUS}</button><p id="faq${i}"${i === 0 ? '' : ' hidden'}>${a}</p></div>`).join('')}</div>
    </div>
  </section>

  <section class="hm-band">
    ${peekFoxHTML()}
    <div class="sf-wrap hm-band-in reveal">
      <h2>Try 10 questions tonight.</h2>
      <p><b>Free</b>, with no ads and no paywall.</p>
      ${goBtn('Start practicing', { href: signedIn ? '#/practice' : '#/signup', tone: 'white', size: 'lg' })}
    </div>
  </section>
  </div>`;

  // First visit: index.html already painted the headline, subtext and button, so they don't animate in again.
  if (fromShell) root.querySelectorAll('.hm-hero h1.rise, .hm-hero .hm-sub, .hm-hero .hm-ctas').forEach((e) => e.classList.remove('rise', 'd1', 'd2'));
  // Live student count: the saved number shows at once, then the fresh one.
  data.studentsCount().then((n) => {
    const pill = root.querySelector('.sf-join');
    if (!pill || !(n > 0)) return;
    pill.querySelector('.sf-join-n').textContent = n.toLocaleString();
    pill.classList.remove('is-loading'); pill.removeAttribute('aria-hidden'); pill.removeAttribute('tabindex');
  });

  root.querySelector('#toTry').onclick = () => root.querySelector('#try').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  root.querySelector('.faq2').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const open = b.getAttribute('aria-expanded') !== 'true';
    root.querySelectorAll('.faq2 button').forEach((x) => { x.setAttribute('aria-expanded', 'false'); x.nextElementSibling.hidden = true; });
    b.setAttribute('aria-expanded', String(open)); b.nextElementSibling.hidden = !open;
  });

  const stopQ = sampleQuestion(root.querySelector('#qotd'), root);
  const stopDither = dither(root.querySelector('.dither-host'), { back: 'var(--green)', ink: 'var(--on-green)', mix: 0.26, shape: 'warp' });
  const fox = root.querySelector('.sf-fox'), band = root.querySelector('.hm-band'), tryBand = root.querySelector('.hm-try-band');
  const marquee = root.querySelector('.sf-marquee');
  const stops = [
    stopQ, stopDither, bindPeekFox(fox),
    // Marquee runs only while you can see it.
    whileVisible(marquee, (on) => marquee.classList.toggle('is-paused', !on)),
    // Floating cards pop in once, when the sample question comes into view.
    onceVisible(tryBand, () => tryBand.classList.add('is-in'), 0.3),
    // The fox peeks up once the closing band is 30% visible, and blinks only while on screen.
    onceVisible(band, () => fox.classList.add('is-peeked'), 0.3),
    whileVisible(fox, (on) => fox.classList.toggle('blink-on', on)),
  ];
  return () => stops.forEach((s) => s());
}

/** The real SAT question of the day, in the canvas's question card. */
function sampleQuestion(el, root) {
  const q = questionOfTheDay('SAT');
  const key = `${q.test}|${q.section}|${q.skill}`;
  let picked = null, calcOpen = false, calc = null, before = null;
  const skillPct = () => { const s = store.data().skillStats?.[key]; return s?.t ? Math.round((100 * s.c) / s.t) : null; };

  const draw = () => {
    const answered = picked != null;
    const right = answered && (q.type === 'spr' ? checkSpr(picked, q.accept) : picked === q.answer);
    const pct = skillPct();
    const choices = q.type === 'spr'
      ? `<form class="hm-spr" id="sprForm"><label class="vh" for="sprIn">Your answer</label><input id="sprIn" inputmode="decimal" autocomplete="off" placeholder="Your answer" value="${esc(picked ?? '')}"${answered ? ' disabled' : ''}>${goBtn('Check', { type: 'submit', tone: 'green', attrs: answered ? 'disabled' : '' })}</form>`
      : `<div class="hm-choices">${q.choices.map((c, i) => {
        const st = answered && i === q.answer ? 'right' : answered && i === picked ? 'wrong' : '';
        const badge = st === 'right' ? CHECK : st === 'wrong' ? CROSS : L(i);
        const sr = st === 'right' ? ' (correct answer)' : st === 'wrong' ? ' (your answer, wrong)' : '';
        return `<button type="button" class="hm-choice ${st}" data-c="${i}"${answered ? ' aria-disabled="true"' : ''}><span class="hm-badge">${badge}</span><span class="hm-ctext">${tex(c)}</span><span class="vh">${sr}</span></button>`;
      }).join('')}</div>`;
    const answerLabel = q.type === 'spr' ? tex(`$${q.answerDisplay}$`) : `${L(q.answer)}`;
    el.innerHTML = `
      <div class="hm-q-bar"><b>${esc(q.domain)}</b><span>SAT ${q.section === 'math' ? 'Math' : 'Reading and Writing'}, ${esc(q.skill)}</span>
        <button type="button" class="hm-qbtn${calcOpen ? ' on' : ''}" id="calcBtn" aria-pressed="${calcOpen}">${CALC}${calcOpen ? 'Hide calculator' : 'Calculator'}</button></div>
      <div class="hm-q-body">
        ${calcOpen ? `<div class="hm-calc"><div class="hm-calc-tip">Desmos is the same calculator you get on the digital SAT.</div><div class="hm-calc-host" id="calcHost"></div><div class="hm-calc-fail" id="calcFail" hidden>Desmos couldn’t load here. <a href="https://www.desmos.com/calculator" target="_blank" rel="noopener">Open desmos.com/calculator</a>.</div></div>` : ''}
        <div class="hm-q-main">
          ${q.passage ? `<div class="hm-passage">${tex(q.passage)}</div>` : ''}${q.figure || ''}
          <div class="hm-stem">${tex(q.stem)}</div>${choices}
        </div>
        <div class="hm-q-expl" aria-live="polite">
          <div class="hm-q-k">EXPLANATION</div>
          ${!answered ? '<p class="hm-q-wait">Pick an answer. The explanation shows up here.</p>' : `<div class="swap-in">
            <p class="hm-q-res ${right ? 'ok' : 'bad'}">${right ? CHECK : CROSS} ${right ? `Correct. The answer is ${answerLabel}.` : `Not quite. The answer is ${answerLabel}.`}</p>
            ${pct != null ? `<div class="hm-skill"><div class="hm-skill-h"><span>${esc(q.skill)}</span><b>${pct}%</b></div><div class="hm-skill-bar">${fillBar(before ?? pct, pct, `var(${right ? '--green' : '--red'})`)}</div>
              <div class="hm-skill-n">${before == null ? (store.user() ? 'Your accuracy on this skill.' : 'Sign up to keep this and track every skill.') : right ? `Up from ${before}%.` : `Down from ${before}%. ${store.user() ? 'Saved to your review set.' : ''}`}</div></div>` : ''}
            <div class="hm-expl">${tex(q.expl)}</div>
            <button type="button" class="hm-again" id="again">Try it again</button></div>`}
        </div>
      </div>`;
    if (calcOpen) mountCalc();
    runFills(el);
  };
  const mountCalc = () => {
    const host = el.querySelector('#calcHost');
    loadDesmos().then((D) => { if (!host.isConnected) return; calc?.destroy?.(); calc = D.GraphingCalculator(host, { keypad: true, settingsMenu: false, border: false, zoomButtons: true }); })
      .catch(() => { const f = el.querySelector('#calcFail'); if (f) { f.hidden = false; host.hidden = true; } });
  };
  const answer = (v) => {
    if (picked != null) return;
    before = skillPct();
    picked = v;
    const right = q.type === 'spr' ? checkSpr(v, q.accept) : v === q.answer;
    store.recordAnswer(q, right); store.save();
    if (store.user()) { const s = root.querySelector('#streakFloat span'); const n = data.unlockProgress().streak; if (s && n) s.textContent = `${n}-day streak`; }
    draw();
  };
  el.addEventListener('click', (e) => {
    const c = e.target.closest('[data-c]'); if (c) return answer(+c.dataset.c);
    if (e.target.closest('#calcBtn')) { calcOpen = !calcOpen; if (!calcOpen) { calc?.destroy?.(); calc = null; } draw(); return; }
    if (e.target.closest('#again')) { picked = null; before = null; draw(); }
  });
  el.addEventListener('submit', (e) => { e.preventDefault(); const v = el.querySelector('#sprIn').value.trim(); if (v) answer(v); });
  draw();
  return () => { calc?.destroy?.(); };
}
