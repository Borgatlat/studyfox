// /dev/motion: every animation on its own, with replay buttons and a reduced-motion toggle.
// Development only (mock mode). This is how motion gets reviewed (docs/STUDYFOX_ANIMATIONS.md).
import { goBtn } from '../ui/button.js';
import { foxSVG } from '../avatar.js';
import { data } from '../data/index.js';
import { duoIcon } from '../ui/duo-icons.js';
import { peekFoxHTML, bindPeekFox } from '../ui/peek-fox.js';
import { fillBar, runFills } from '../ui/fill.js';
import { reveal } from '../ui/reveal.js';
import { forceReducedMotion, isForcedReduced, motionOk, whileVisible } from '../ui/motion.js';

const DEMOS = [
  ['reveal', 'Section reveal', 'Fades up 24 px over 600 ms, once. Content already on screen at load shows without it.',
    () => `<div class="dm-stage"><div class="sf-card dm-card reveal">A section</div><div class="sf-card dm-card reveal" data-delay="60">Staggered 60 ms</div><div class="sf-card dm-card reveal" data-delay="120">Staggered 120 ms</div></div>`,
    (el) => { el.querySelectorAll('.reveal').forEach((r) => r.classList.remove('is-in', 'instant')); requestAnimationFrame(() => requestAnimationFrame(() => el.querySelectorAll('.reveal').forEach((r) => r.classList.add('is-in')))); }],
  ['hero', 'Hero entrance', 'Headline and subtext rise 16 px and fade in, 600 ms, staggered 60 ms. On load, not on scroll.',
    () => `<div class="dm-stage center"><h2 class="sf-h3 rise">Free SAT and ACT practice.</h2><p class="sf-lead rise d1">The subtext comes 60 ms later.</p><div class="rise d2">${goBtn('Start practicing', { tone: 'green' })}</div></div>`],
  ['underline', 'Hand-drawn underline', 'Draws in with stroke-dashoffset, 700 ms, 450 ms after load. Drawn already with reduced motion.',
    () => `<div class="dm-stage center"><h2 class="sf-h3"><span class="hm-free">Free<svg viewBox="0 0 200 16" aria-hidden="true"><path class="ul-draw" d="M4 11C55 4 130 3 196 8" pathLength="1" stroke="var(--fox)" stroke-width="8" stroke-linecap="round" fill="none"/></svg></span> practice</h2></div>`],
  ['floats', 'Floating cards', 'Each pops in once (12 px, scale .85 to 1, keeping its tilt), 550 ms, 60 ms apart. No bobbing.',
    () => `<div class="hm-try-band dm-band"><div class="sf-float f1" style="--r:-3deg">${duoIcon('correct', 30)}<span>Every answer explained</span></div><div class="sf-float f2" style="--r:3deg">${duoIcon('streak', 30)}<span>Keep a daily streak</span></div><div class="sf-float f5" style="--r:2deg">${duoIcon('mistakes', 30)}<span>Misses saved to retry</span></div><div class="sf-float f6" style="--r:-2deg">${duoIcon('desmos', 30)}<span>Desmos calculator included</span></div></div>`,
    (el) => { const b = el.querySelector('.hm-try-band'); b.classList.remove('is-in'); void b.offsetWidth; b.classList.add('is-in'); }],
  ['buttons', 'Buttons', 'Hover or Tab to one: the corners go from round to 10 px and the arrow slides in, 320 ms. The label never shifts the layout.',
    () => `<div class="dm-stage row">${goBtn('Sign up free')}${goBtn('Start practicing', { tone: 'green', size: 'lg' })}<span class="dm-green">${goBtn('Start practicing', { tone: 'white' })}</span></div>`],
  ['header', 'Header scrolled state', 'The bottom line fades in over 150 ms once the page scrolls (a sentinel, not a scroll listener).',
    () => `<div class="dm-stage"><div class="sfh dm-header" id="dmHeader"><div class="sfh-in"><span class="sfh-logo">StudyFox</span></div></div></div>`,
    (el) => el.querySelector('#dmHeader').classList.toggle('is-scrolled'), 'Toggle'],
  ['pill', 'Student pill', 'Hover: the outer foxes spread 4 px (250 ms, fox easing) and the border darkens. The count keeps its width.',
    () => `<div class="dm-stage center"><a href="#/dev/motion" class="sf-join"><span class="sf-join-stack" aria-hidden="true">${data.sampleFoxes().slice(0, 3).map((a, i) => `<span class="fox-ring" style="z-index:${3 - i}">${foxSVG(a, { size: 44 })}</span>`).join('')}</span><span class="sf-join-t"><b class="sf-join-n">9,392</b><span class="sf-join-l">students already study here.</span></span></a></div>`],
  ['swap', 'Explanation swap', 'Picking an answer swaps the explanation in: 200 ms fade and scale .98 to 1. No shake on wrong answers.',
    () => `<div class="dm-stage"><div class="hm-q-expl dm-expl" id="dmSwap"><p class="hm-q-wait">Pick an answer. The explanation shows up here.</p></div></div>`,
    (el) => { const x = el.querySelector('#dmSwap'); x.innerHTML = `<div class="swap-in"><p class="hm-q-res bad">Not quite. The answer is D.</p><p class="hm-expl">Distribute the 3, then solve for x.</p></div>`; }, 'Answer'],
  ['lang', 'Language menu', 'Opens with a 150 ms fade; the chevron turns 180°. Closes on Escape, an outside click, or a pick.',
    () => `<div class="dm-stage"><details class="sf-lang dm-lang"><summary class="sfh-pill">English<svg class="sf-lang-chev" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></summary><div class="sf-lang-menu" style="left:0;right:auto"><button type="button" class="sf-lang-item">Español</button><button type="button" class="sf-lang-item">中文</button></div></details></div>`],
  ['fox', 'The peeking fox', 'Peeks up once (600 ms, fox easing). Blinks every 5.5 s while on screen. Hover rises 12 px (mouse only). Drag it sideways; a vertical swipe still scrolls.',
    () => `<div class="dm-foxwrap"><div class="hm-band dm-foxband">${peekFoxHTML()}</div></div>`,
    (el) => { const f = el.querySelector('.sf-fox'); f.classList.remove('is-peeked'); void f.offsetWidth; requestAnimationFrame(() => f.classList.add('is-peeked')); }],
  ['fill', 'Progress fill', 'scaleX from the start value to the end value, 900 ms after 250 ms, once. Never animates width.',
    () => `<div class="dm-stage"><div class="hm-skill"><div class="hm-skill-h"><span>Linear equations</span><b>70%</b></div><div class="hm-skill-bar">${fillBar(40, 70)}</div></div></div>`,
    (el) => { el.querySelector('.hm-skill-bar').innerHTML = fillBar(40, 70); runFills(el); }],
  ['marquee', 'Subject marquee', 'Two identical copies, 0 to -50%, 50 s. Pauses on hover, focus, off-screen and in a hidden tab. Static with reduced motion.',
    () => `<nav class="sf-marquee" aria-label="Demo"><div class="sf-track">${[0, 1].map((k) => `<div class="sf-group${k ? ' sf-dup' : ''}"${k ? ' aria-hidden="true"' : ''}>${['SAT', 'ACT', 'AP Biology', 'Algebra 1', 'Chemistry', 'Physics', 'Statistics'].map((n) => `<span class="sf-chip">${n}</span>`).join('')}</div>`).join('')}</div></nav>`],
];

const LATER = [
  ['Dialogs (Share, sign-in prompts)', 'Slice 1, with the Share dialog'], ['Holographic foil cards', 'Slice 1, Make your fox and Share'],
  ['Make your fox part crossfade', 'Slice 1'], ['Earned item unlocked', 'Slice 1'], ['Question player answer state', 'Slice 2'],
  ['Explanation tabs crossfade', 'Slice 2'], ['Lesson step-by-step', 'Slice 3'], ['Lesson simulations', 'Slice 3'],
  ['Flashcard flip', 'Slice 3'], ['Route change', 'None by design'],
];

export function devMotionView(root) {
  const draw = () => {
    root.innerHTML = `<div class="sf-wrap dm">
      <header class="dm-top"><div><h1 class="sf-h3">Motion</h1><p class="sf-body">Every animation from <code>docs/STUDYFOX_ANIMATIONS.md</code> on its own. Development only.</p></div>
        <label class="dm-toggle"><input type="checkbox" id="dmReduce"${isForcedReduced() ? ' checked' : ''}> Force reduced motion</label></header>
      <p class="sf-small">Motion is <b class="sf-b">${motionOk() ? 'on' : 'off'}</b>${!motionOk() && !isForcedReduced() ? ' (your system or the StudyFox setting asks for reduced motion)' : ''}.</p>
      ${DEMOS.map(([id, title, spec, html, , replayLabel]) => `<section class="dm-demo" data-demo="${id}">
        <div class="dm-head"><div><h2>${title}</h2><p>${spec}</p></div><button type="button" class="go dm-replay" data-replay="${id}"><span class="go-l">${replayLabel || 'Replay'}</span></button></div>
        <div class="dm-body">${html()}</div></section>`).join('')}
      <section class="dm-demo"><h2>Not built yet</h2><ul class="dm-later">${LATER.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul></section>
    </div>`;
    reveal(root);
    runFills(root);
    root.querySelectorAll('.hm-try-band').forEach((b) => b.classList.add('is-in'));
    const fox = root.querySelector('.sf-fox');
    stops.forEach((s) => s()); stops = [bindPeekFox(fox), whileVisible(fox, (on) => fox.classList.toggle('blink-on', on))];
    requestAnimationFrame(() => fox.classList.add('is-peeked'));
    const mq = root.querySelector('.sf-marquee'); stops.push(whileVisible(mq, (on) => mq.classList.toggle('is-paused', !on)));
  };
  let stops = [];
  const replay = (id) => {
    const demo = DEMOS.find((d) => d[0] === id), sec = root.querySelector(`[data-demo="${id}"] .dm-body`);
    if (demo[4]) return demo[4](sec);
    sec.innerHTML = demo[3](); // re-inserting restarts CSS animations
  };
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-replay]'); if (b) replay(b.dataset.replay); });
  root.addEventListener('change', (e) => { if (e.target.id === 'dmReduce') { forceReducedMotion(e.target.checked); draw(); } });
  draw();
  return () => stops.forEach((s) => s());
}
