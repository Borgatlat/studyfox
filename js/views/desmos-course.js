// Desmos course (canvas: DesmosCourse, DesmosCoursePhone). Each lesson's problems are solved three ways:
// Desmos steps (each step types its line into the real calculator), By hand, and a Video that plays the
// steps on its own. Content lives in js/content/desmos-course.js.
import { DESMOS_LESSONS } from '../content/desmos-course.js';
import { tex, esc } from '../util.js';
import { loadDesmos } from '../ui/desmos.js';
import { sfIcon, uiIcon } from '../ui/icon.js';
import { store } from '../store.js';

const COLORS = ['#1f6b47', '#c2860b', '#2d70b3', '#b42318'];
const SEC = 5; // seconds per step in the video
// Subtitle languages for the lesson videos (assets/desmos/<video>.<lang>.vtt, made by video/render.py).
const SUBS = [['en', 'English'], ['es', 'Español'], ['zh', '中文'], ['vi', 'Tiếng Việt'], ['ko', '한국어'], ['ar', 'العربية'], ['hi', 'हिन्दी']];
// **bold** plus $math$ (rendered by tex). Bold can hold math.
const rich = (s) => String(s ?? '').replace(/\*\*([^*]+)\*\*/g, '\u0001$1\u0002').split(/(\$[^$]+\$)/)
  .map((p) => (p.length > 2 && p[0] === '$' && p.endsWith('$') ? tex(p) : esc(p))).join('')
  .replace(/\u0001/g, '<b>').replace(/\u0002/g, '</b>');
const plain = (s) => String(s ?? '').replace(/\*\*/g, '').replace(/\$([^$]+)\$/g, '$1').replace(/\\[a-z]+\{?|[{}]/gi, '');

export function desmosCourseView(root) {
  const groups = [...new Set(DESMOS_LESSONS.map((l) => l.g))];
  const st = { basics: false, watch: null, li: 0, prob: 0, step: 0, hstep: 0, pick: null, mode: 'steps', playing: false, t: 0, calc: null, fail: false };
  let timer = null;
  const cur = () => { const L = DESMOS_LESSONS[st.li]; return { L, P: L.probs[Math.min(st.prob, L.probs.length - 1)] }; };

  function sync() {
    const { calc } = st; if (!calc) return;
    const { P } = cur();
    const upto = Math.min(st.step, P.steps.length - 1);
    try {
      calc.setBlank();
      for (let k = 0; k <= upto; k++) {
        const S = P.steps[k];
        if (S.isTable && P.table) calc.setExpression({ id: 't', type: 'table', columns: [{ latex: 'x_{1}', values: P.table.xs.map(String) }, { latex: 'y_{1}', values: P.table.ys.map(String), color: '#111613' }] });
        else if (S.latex) calc.setExpression({ id: S.slot || 'e' + k, latex: S.latex, color: COLORS[k % 4] }); // a step with a slot replaces that line, so a list can grow one sentence at a time
      }
      if (P.win) calc.setMathBounds({ left: P.win[0], right: P.win[1], bottom: P.win[2], top: P.win[3] });
    } catch { /* a bad line shouldn't break the page */ }
  }
  function stop() { if (timer) clearInterval(timer); timer = null; st.playing = false; }
  function setL(o) { stop(); if ('li' in o) st.basics = false; Object.assign(st, { step: 0, hstep: 0, pick: null, t: 0 }, o); draw(); sync(); }
  // "Watch this first": one Manim video per lesson (video/ in the repo renders them), plus the basics video.
  const vidKey = () => (st.basics ? 'basics' : `l${String(st.li + 1).padStart(2, '0')}`);
  function mountWatch() {
    const host = root.querySelector('#dcWatch');
    if (!host) return;
    const key = vidKey();
    if (st.watch?.dataset.key === key) { host.replaceWith(st.watch); return; } // keep it playing across redraws
    const v = document.createElement('video');
    Object.assign(v, { controls: true, preload: 'metadata', playsInline: true, muted: true, poster: `assets/desmos/${key}.jpg`, src: `assets/desmos/${key}.mp4` });
    v.className = 'dc-video';
    v.dataset.key = key;
    v.setAttribute('aria-label', st.basics ? 'Video: how to use Desmos' : `Video: ${DESMOS_LESSONS[st.li].title}`);
    // Subtitles on by default, in the student's language when there's a file for it (CC button switches).
    const mine = (store.data().settings.lang || 'en').slice(0, 2);
    const on = SUBS.some(([c]) => c === mine) ? mine : 'en';
    for (const [code, label] of SUBS) {
      const t = document.createElement('track');
      Object.assign(t, { kind: 'subtitles', srclang: code, label, src: `assets/desmos/${key}.${code}.vtt`, default: code === on });
      v.appendChild(t);
    }
    v.addEventListener('loadedmetadata', () => { for (const t of v.textTracks) t.mode = t.language === on ? 'showing' : 'disabled'; }, { once: true });
    host.replaceWith(v);
    st.watch = v;
  }

  function draw() {
    const { L, P } = cur();
    const total = DESMOS_LESSONS.length;
    const last = P.steps.length - 1, si = Math.min(st.step, last);
    const H = P.hand || [], hlast = H.length - 1, hi = Math.min(st.hstep, Math.max(0, hlast));
    const moreProbs = L.probs.length > st.prob + 1, moreLessons = st.li < total - 1;
    const nextLabel = moreProbs ? 'Next problem' : moreLessons ? 'Next lesson' : 'Done';
    const showAnswer = st.mode === 'hand' ? (H.length ? hi === hlast : true) : si === last;
    const dur = P.steps.length * SEC;
    const picked = st.pick != null && P.opts;
    const right = picked && st.pick === P.correct;

    root.innerHTML = `
    <div class="dc sf-wrap">
      <nav class="sr-crumb" aria-label="Breadcrumb"><a href="#/practice">SAT &amp; ACT</a><span aria-hidden="true">/</span><span aria-current="page">Desmos course</span></nav>
      <div class="dc-title">${sfIcon('desmos', 48)}<h1 class="qb-h1">Desmos course</h1></div>
      <p class="sf-lead dc-lead">${total === 11 ? 'Eleven' : total} moves that cover most of the math you can hand to Desmos. Every lesson has an easy and a harder problem modeled on the official practice tests, solved two ways: in Desmos, and by hand, with the reason for every step. <b>Same calculator as test day.</b></p>

      <div class="dc-cols">
        <nav class="dc-nav" aria-label="Lessons">
          ${groups.map((g) => `<div class="dc-g"><div class="dc-gh">${esc(g)}</div><div class="dc-gl">${DESMOS_LESSONS.map((l, i) => l.g !== g ? '' : `<button type="button" class="dc-l${i === st.li ? ' on' : ''}" data-l="${i}" ${i === st.li ? 'aria-current="true"' : ''}><span class="n">${i + 1}</span><span><b>${esc(l.title)}</b><small>${esc(l.sub || '')}</small></span></button>`).join('')}</div></div>`).join('')}
          <a class="dc-old" href="#/learn/desmos">The earlier Desmos lessons ›</a>
        </nav>

        <article class="dc-main">
          <div class="dc-k">LESSON ${st.li + 1} OF ${total} · ${esc(L.when || '')}</div>
          <h2 class="dc-h2">${esc(L.title)}</h2>
          <p class="dc-idea">${rich(L.idea)}</p>
          ${L.rule ? `<div class="dc-rule">${L.rule.map((r) => `<span><b>${esc(r.w)}</b><span>${rich(r.m)}</span></span>`).join('')}</div>` : ''}
          <section class="dc-watch" aria-label="Watch this first">
            <div class="dc-watch-h"><b>${st.basics ? 'How to use Desmos' : 'Watch this first'}</b><span>${st.basics ? 'The basics, in about a minute. Subtitles in 7 languages (CC).' : 'Then solve the problems below yourself. Subtitles in 7 languages (CC).'}</span>
              <button type="button" class="dc-wlink" data-basics="${st.basics ? 0 : 1}">${st.basics ? '‹ Back to this lesson’s video' : 'New to Desmos? Watch the basics ›'}</button></div>
            <div id="dcWatch"></div>
          </section>
          ${L.probs.length > 1 ? `<div class="dc-ptabs" role="tablist" aria-label="Problems in this lesson">${L.probs.map((p, i) => `<button type="button" role="tab" data-p="${i}" aria-selected="${i === st.prob}">${esc(p.tab)}</button>`).join('')}</div>` : ''}

          <div class="dc-prob">
            <div class="dc-ph"><span class="tag">${esc(P.tag || '')}</span>${P.level ? `<span class="lvl">${esc(P.level)}</span>` : ''}${P.like ? `<span class="src">Same skill as ${esc(P.like)}</span>` : ''}</div>
            <p class="dc-pt">${rich(P.text)}</p>
            ${P.table ? `<table class="dc-table"><tr><th scope="row">${esc(P.table.tx || 'x')}</th>${P.table.xs.map((v) => `<td>${esc(v)}</td>`).join('')}</tr><tr><th scope="row">${esc(P.table.ty || 'y')}</th>${P.table.ys.map((v) => `<td>${esc(v)}</td>`).join('')}</tr></table>` : ''}
            ${P.opts ? `<div class="dc-opts" role="group" aria-label="Answer choices">${P.opts.map((o, i) => {
              const cls = picked ? (i === P.correct ? 'right' : i === st.pick ? 'wrong' : '') : '';
              return `<button type="button" class="dc-o ${cls}" data-o="${i}" aria-pressed="${st.pick === i}"><span class="qp-l">${'ABCD'[i]}</span><span>${rich(o)}</span></button>`;
            }).join('')}</div>
            ${picked ? `<div class="dc-fb ${right ? 'ok' : 'no'}" role="status"><b>${right ? 'Right.' : `Not quite. The answer is ${'ABCD'[P.correct]}.`}</b> ${right ? rich(P.after || '') : rich(P.whys?.[st.pick] || P.whyNot || '')}</div>` : '<p class="dc-hint">Pick an answer first, or go straight to the steps.</p>'}` : ''}
          </div>

          <div class="dc-work">
            <section class="dc-steps" aria-label="Steps">
              <div class="qb-seg" role="tablist" aria-label="How to learn it">${[['steps', 'Desmos steps'], ['hand', 'By hand'], ['video', 'Video']].map(([k, v]) => `<button type="button" role="tab" data-m="${k}" aria-pressed="${st.mode === k}" aria-selected="${st.mode === k}">${v}</button>`).join('')}</div>

              ${st.mode === 'video' ? `<div class="dc-vid">
                  <div class="dc-vid-bar"><button type="button" id="play" aria-label="${st.playing ? 'Pause' : 'Play'}">${uiIcon(st.playing ? 'pause' : 'play', 20)}</button><span class="trk"><i style="width:${Math.min(100, (100 * st.t) / dur)}%"></i></span><span class="tm">${fmt(st.t)} / ${fmt(dur)}</span></div>
                  <p class="cap">${esc((P.steps[si].say ? plain(P.steps[si].say) + ' ' : '') + (P.steps[si].type && !P.steps[si].isTable ? `Type ${P.steps[si].type}. ` : '') + plain(P.steps[si].shows))}</p>
                </div>
                <p class="dc-note">The video drives the real Desmos beside it, so you see each line typed. Voice-over is coming.</p>
                <div class="dc-chap">${P.steps.map((S, i) => `<button type="button" data-ch="${i}" class="${i === si ? 'on' : ''}"><span>${fmt(i * SEC)}</span><span>${esc(plain(S.say) || S.type || '')}</span></button>`).join('')}</div>`
              : st.mode === 'hand' ? `<p class="dc-note">The same problem without a calculator. Each step says what to do and why it works.</p>
                ${H.length ? `<ol class="dc-list dc-tl">${H.slice(0, hi + 1).map((h, i) => `<li class="${i === hi ? 'on' : ''}"><span class="n" aria-hidden="true"></span><div><b>Step ${i + 1}: ${esc(h.h)}</b><div class="m">${rich(h.t)}</div>${h.why ? `<div class="why"><b>Why:</b> ${rich(h.why)}</div>` : ''}</div></li>`).join('')}</ol>` : '<p class="dc-note">This one is a Desmos-only problem.</p>'}
                <div class="dc-btns"><button type="button" class="go line" id="hBack" ${hi > 0 ? '' : 'disabled'}>Back</button><button type="button" class="go green" id="hFwd">${hi < hlast ? 'Next step' : nextLabel}</button></div>`
              : `<ol class="dc-list dc-tl">${P.steps.map((S, i) => `<li class="${i === si ? 'on' : i > si ? 'later' : ''}"><button type="button" data-s="${i}"><span class="n" aria-hidden="true"></span><span class="b">
                  <span class="sh">Step ${i + 1}: ${rich(S.say || 'Next line.')}</span>
                  ${S.type && !S.isTable ? `<span class="type"><span class="chip"><i style="background:${COLORS[i % 4]}"></i>${S.latex ? tex('$' + S.latex + '$') : esc(S.type)}</span><span class="keys">Keys: <code>${esc(S.type)}</code></span></span>` : ''}
                  <span class="shows"><b>Desmos shows:</b> ${rich(S.shows)}</span>
                  ${S.why && i <= si ? `<span class="why"><b>Why:</b> ${rich(S.why)}</span>` : ''}
                  ${S.not && i <= si ? `<span class="not"><b>Watch out:</b> ${rich(S.not)}</span>` : ''}
                </span></button></li>`).join('')}</ol>
                <div class="dc-btns"><button type="button" class="go line" id="back" ${si > 0 ? '' : 'disabled'}>Back</button><button type="button" class="go green" id="fwd">${si < last ? 'Next step' : nextLabel}</button></div>`}

              ${showAnswer ? `<div class="dc-ans"><b>Answer: ${rich(P.answer)}.</b> ${rich(P.after || '')}${P.whyNot ? `<div class="not"><b>Tempting but wrong:</b> ${rich(P.whyNot)}</div>` : ''}</div>` : ''}
            </section>

            <section class="dc-calc" aria-label="Desmos">
              <div class="dc-host" id="dcHost" aria-label="Desmos graphing calculator"></div>
              ${st.fail ? `<div class="dc-fail">Desmos couldn't load. Check your connection, or <a href="https://www.desmos.com/calculator" target="_blank" rel="noopener">open desmos.com/calculator</a> and type these lines yourself:
                <ol>${P.steps.slice(0, si + 1).filter((S) => S.type && !S.isTable).map((S) => `<li><code>${esc(S.type)}</code></li>`).join('')}</ol></div>`
              : '<p class="dc-note">The real Desmos. Each step types its line for you. Click around, or add your own.</p>'}
            </section>
          </div>

          <div class="dc-more">
            <div><b>Mistakes to avoid</b><ul>${(L.mistakes || []).map((m) => `<li>${rich(m)}</li>`).join('')}</ul></div>
            ${L.useOn ? `<div><b>Use it on</b><p>${rich(L.useOn)}</p></div>` : ''}
          </div>
        </article>
      </div>
    </div>`;
    mountWatch();
    mountCalc();
  }

  function mountCalc() {
    const host = root.querySelector('#dcHost');
    if (!host || st.fail) { if (host && st.fail) host.hidden = true; return; }
    if (st.calc && st.calcEl) { host.replaceWith(st.calcEl); st.calc.resize(); return; }
    loadDesmos().then((Desmos) => {
      if (!root.isConnected) return;
      const h = root.querySelector('#dcHost');
      if (!h) return;
      st.calcEl = h;
      st.calc = Desmos.GraphingCalculator(h, { keypad: true, settingsMenu: false, border: false, expressionsCollapsed: false, zoomButtons: true });
      sync();
    }).catch(() => { st.fail = true; draw(); });
  }

  root.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t || !root.contains(t)) return;
    const { L, P } = cur();
    const last = P.steps.length - 1, H = P.hand || [], hlast = H.length - 1;
    const advance = (mode) => { if (L.probs.length > st.prob + 1) setL({ prob: st.prob + 1, mode }); else if (st.li < DESMOS_LESSONS.length - 1) { setL({ li: st.li + 1, prob: 0, mode }); root.querySelector('.dc-main')?.scrollIntoView({ block: 'start' }); } };
    if (t.dataset.basics) { st.basics = t.dataset.basics === '1'; if (st.watch) st.watch.pause(); return draw(); }
    if (t.dataset.l) { setL({ li: +t.dataset.l, prob: 0 }); return; }
    if (t.dataset.p) { setL({ prob: +t.dataset.p }); return; }
    if (t.dataset.o) { st.pick = +t.dataset.o; return draw(); }
    if (t.dataset.m) { stop(); st.mode = t.dataset.m; draw(); return sync(); }
    if (t.dataset.s) { st.step = +t.dataset.s; draw(); return sync(); }
    if (t.dataset.ch) { st.step = +t.dataset.ch; st.t = st.step * SEC; draw(); return sync(); }
    if (t.id === 'back') { st.step = Math.max(0, st.step - 1); draw(); return sync(); }
    if (t.id === 'fwd') { if (st.step < last) { st.step++; draw(); return sync(); } return advance('steps'); }
    if (t.id === 'hBack') { st.hstep = Math.max(0, st.hstep - 1); return draw(); }
    if (t.id === 'hFwd') { if (st.hstep < hlast) { st.hstep++; return draw(); } return advance('hand'); }
    if (t.id === 'play') {
      if (st.playing) { stop(); return draw(); }
      const dur = P.steps.length * SEC;
      if (st.t >= dur) { st.t = 0; st.step = 0; }
      st.playing = true; draw(); sync();
      timer = setInterval(() => {
        if (!root.isConnected) return stop();
        st.t = Math.min(dur, st.t + 0.25);
        const ns = Math.min(last, Math.floor(st.t / SEC));
        if (st.t >= dur) stop();
        if (ns !== st.step || !st.playing) { st.step = ns; draw(); sync(); }
        else { const i = root.querySelector('.dc-vid .trk i'); if (i) i.style.width = `${(100 * st.t) / dur}%`; const tm = root.querySelector('.dc-vid .tm'); if (tm) tm.textContent = `${fmt(st.t)} / ${fmt(dur)}`; }
      }, 250);
    }
  });
  draw();
  return () => { stop(); try { st.calc?.destroy(); } catch { /* already gone */ } };
}

function fmt(s) { s = Math.floor(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
