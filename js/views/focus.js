// Focus sessions (canvas: FocusSetup, FocusSession). Pick a length; "Pick for me" builds a plan from this
// student's real data (their Review set, their weakest skill, their flashcards), or they choose what to work on.
// The session runs a timer over those blocks, with an optional break, a quiet screen, background sound and a
// "welcome back" note if they leave the tab. Answers count like any practice (stats, Review set, streak).
import { esc, tex, newSeed } from '../util.js';
import { store, today } from '../store.js';
import { taxonomy, keysFor, buildSet, regen, SECTIONS } from '../gen/index.js';
import { BUILTIN_DECKS } from '../content/decks.js';
import { sfIcon } from '../ui/icon.js';

const LENGTHS = [10, 20, 30, 45];
// Minutes per block (review, skill, cards) for each length; 30 and 45 add a 5-minute break after block 2.
const SPLIT = { 10: [3, 5, 2], 20: [6, 10, 4], 30: [7, 12, 6], 45: [10, 20, 10] };
const BREAK_MIN = 5;
const PREFS = 'sf_focus_prefs';
const PLAN = 'sf_focus_plan';
const SECTION_NAMES = { rw: 'Reading and Writing', math: 'Math', english: 'English', reading: 'Reading', science: 'Science' };

const prefs = () => { try { return { len: 20, mode: 'auto', quiet: true, nudge: true, sound: 'off', picked: {}, ...JSON.parse(localStorage.getItem(PREFS) || '{}') }; } catch { return { len: 20, mode: 'auto', quiet: true, nudge: true, sound: 'off', picked: {} }; } };
const savePrefs = (p) => { try { localStorage.setItem(PREFS, JSON.stringify(p)); } catch { /* private mode */ } };
const pct = (s) => Math.round((100 * s.c) / s.t);

// ---------- What there is to work on, from this student's data ----------
function recentSets(d) {
  const seen = (s) => d.setProgress[s.id]?.last || s.updated || 0;
  return [...d.sets, ...BUILTIN_DECKS.filter((s) => d.setProgress[s.id]?.last)].filter((s) => s.cards?.length).sort((a, b) => seen(b) - seen(a));
}
function sources() {
  const d = store.data();
  const test = d.settings.focus || 'SAT';
  const misses = Object.entries(d.mistakes).filter(([, m]) => m.test === test).sort((a, b) => a[1].ts - b[1].ts);
  const weak = Object.entries(d.skillStats).filter(([k, s]) => k.startsWith(test + '|') && s.t >= 3)
    .map(([k, s]) => ({ sec: k.split('|')[1], skill: k.split('|')[2], s })).sort((a, b) => pct(a.s) - pct(b.s));
  const out = [];
  if (misses.length) out.push({ id: 'review', kind: 'review', icon: 'mistakes', name: 'Review set', meta: `${misses.length} question${misses.length === 1 ? '' : 's'} to fix`, ids: misses.map(([id]) => id), test });
  if (weak[0]) out.push({ id: 'weak', kind: 'skill', icon: 'traps', name: weak[0].skill, meta: `Your weakest skill: ${weak[0].s.c} of ${weak[0].s.t} right`, test, sec: weak[0].sec, skills: [weak[0].skill] });
  for (const sec of Object.keys(SECTIONS[test] || {})) out.push({ id: `sec-${sec}`, kind: 'skill', icon: sec === 'math' ? 'formulas' : 'books', name: `${test} ${SECTION_NAMES[sec] || sec}`, meta: 'Mixed practice questions', test, sec });
  const sets = recentSets(d);
  const decks = sets.length ? sets.slice(0, 3) : BUILTIN_DECKS.filter((x) => x.tag === test || (x.title || '').includes(test)).slice(0, 2);
  for (const s of decks) {
    const p = d.setProgress[s.id];
    const left = s.cards.filter((_, i) => (p?.mastery?.[i] || 0) < 2).length;
    out.push({ id: `deck-${s.id}`, kind: 'cards', icon: 'flashcards', name: s.title, meta: `Flashcards, ${left || s.cards.length} ${left ? 'not mastered yet' : 'cards'}`, set: s.id });
  }
  return out;
}

// "Pick for me": review set (or mixed practice), weakest skill (or the other section), then flashcards.
function autoPlan(len) {
  const src = sources();
  const by = (id) => src.find((s) => s.id === id);
  const test = (store.data().settings.focus || 'SAT');
  const secs = Object.keys(SECTIONS[test] || {});
  const first = by('review') || by(`sec-${secs.includes('math') ? 'math' : secs[0]}`);
  const second = by('weak') || src.find((s) => s.kind === 'skill' && s !== first);
  const third = src.find((s) => s.kind === 'cards') || src.find((s) => s.kind === 'skill' && s !== first && s !== second);
  const why = (s) => (s.id === 'review' ? `Your ${s.meta.replace(' to fix', '')} to fix, oldest first` : s.meta);
  return [first, second, third].filter(Boolean).map((s, i) => ({ ...s, why: why(s), min: SPLIT[len][i] }));
}
function chosenPlan(len, picked) {
  const list = sources().filter((s) => picked[s.id]);
  if (!list.length) return [];
  const per = Math.floor(len / list.length) - (len >= 30 ? Math.ceil(BREAK_MIN / list.length) : 0);
  return list.map((s, i) => ({ ...s, why: s.meta, min: i === list.length - 1 ? len - (len >= 30 ? BREAK_MIN : 0) - per * (list.length - 1) : per }));
}

// ---------- Setup ----------
export function focusSetupView(root) {
  const p = prefs();
  function draw() {
    const src = sources();
    const plan = p.mode === 'auto' ? autoPlan(p.len) : chosenPlan(p.len, p.picked);
    const hasBreak = p.len >= 30;
    const rows = [...plan];
    if (hasBreak && rows.length > 1) rows.splice(Math.min(2, rows.length - 1), 0, { brk: true });
    const canStart = plan.length > 0;
    const streak = store.streak();
    root.innerHTML = `
    <div class="fcs sf-wrap">
      <div class="fcs-title">${sfIcon('focus', 56)}<div><h1 class="qb-h1">Focus session</h1><p class="fcs-sub">Pick a length. We plan the rest.</p></div></div>
      <div class="fcs-cols">
        <section class="fcs-main">
          <div><div class="fcs-k">HOW LONG</div>
            <div class="fcs-len" role="group" aria-label="Length">${LENGTHS.map((n) => `<button type="button" class="fcs-opt" data-len="${n}" aria-pressed="${p.len === n}"><b>${n}</b><span>min</span></button>`).join('')}</div></div>
          <div>
            <div class="fcs-row"><div class="fcs-k">WHAT TO WORK ON</div>
              <div class="fcs-seg" role="group" aria-label="Plan">${[['auto', 'Pick for me'], ['choose', 'Choose']].map(([k, t]) => `<button type="button" data-mode="${k}" aria-pressed="${p.mode === k}">${t}</button>`).join('')}</div></div>
            ${p.mode === 'auto' ? `<ol class="fcs-plan">${(() => { let n = 0; return rows.map((r) => r.brk
              ? `<li class="brk"><span class="n"></span>${sfIcon('streak', 40)}<span class="t"><b>Break</b><span>Stand up, get some water</span></span><span class="m">${BREAK_MIN} min</span></li>`
              : `<li><span class="n">${++n}</span>${sfIcon(r.icon, 40)}<span class="t"><b>${esc(r.name)}</b><span>${esc(r.why)}</span></span><span class="m">${r.min} min</span></li>`).join(''); })()}</ol>
              <p class="fcs-note">${src.some((s) => s.id === 'review' || s.id === 'weak') ? 'Picked from your Review set, your skill scores and your flashcards.' : 'Answer a few questions anywhere on StudyFox and this plan starts aiming at your weak spots.'}</p>`
            : `<div class="fcs-src">${src.map((s) => `<button type="button" class="fcs-opt fcs-s" data-src="${esc(s.id)}" aria-pressed="${!!p.picked[s.id]}">${sfIcon(s.icon, 32)}<span class="t"><b>${esc(s.name)}</b><span>${esc(s.meta)}</span></span><span class="box" aria-hidden="true">${p.picked[s.id] ? '<svg width="12" height="12" viewBox="0 0 12 12"><path d="M2.5 6.2 L5 8.6 L9.5 3.6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}</span></button>`).join('')}</div>
              ${plan.length ? `<p class="fcs-note">${plan.map((r) => `${esc(r.name)}: ${r.min} min`).join(' · ')}</p>` : ''}`}
          </div>
        </section>
        <aside class="fcs-side">
          <div class="fcs-box">
            ${[['quiet', 'Quiet screen', 'Hides menus and links while you work.'], ['nudge', 'Nudge me if I leave', 'A quiet note when you come back to the tab.']].map(([k, t, s]) => `<div class="fcs-tg"><span><b>${t}</b><span>${s}</span></span><button type="button" role="switch" class="fcs-sw" data-tg="${k}" aria-checked="${!!p[k]}" aria-label="${t}"><i></i></button></div>`).join('')}
            <div class="fcs-tg col"><b>Sound</b><div class="fcs-seg three" role="group" aria-label="Sound">${[['off', 'Off'], ['rain', 'Rain'], ['brown', 'Brown noise']].map(([k, t]) => `<button type="button" data-sound="${k}" aria-pressed="${p.sound === k}">${t}</button>`).join('')}</div></div>
          </div>
          ${canStart ? `<button type="button" class="go green fcs-start" id="start">Start ${p.len} minutes</button>`
            : `<span class="fcs-start off" aria-disabled="true">Start ${p.len} minutes</span><p class="fcs-note c">Pick at least one thing to work on, or switch to Pick for me.</p>`}
          <p class="fcs-phone">Put your phone in another room. Really.</p>
          <div class="fcs-streak">${sfIcon('streak', 32)}<span><b>${streak ? `${streak}-day streak.` : 'Start a streak today.'}</b> A session of 10 minutes or more keeps it going.</span></div>
          ${hasBreak ? `<p class="fcs-note c">Includes a ${BREAK_MIN}-minute break.</p>` : ''}
        </aside>
      </div>
    </div>`;
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.len) p.len = +b.dataset.len;
    else if (b.dataset.mode) p.mode = b.dataset.mode;
    else if (b.dataset.src) p.picked = { ...p.picked, [b.dataset.src]: !p.picked[b.dataset.src] };
    else if (b.dataset.tg) p[b.dataset.tg] = !p[b.dataset.tg];
    else if (b.dataset.sound) { p.sound = b.dataset.sound; previewSound(p.sound); }
    else if (b.id === 'start') {
      const plan = p.mode === 'auto' ? autoPlan(p.len) : chosenPlan(p.len, p.picked);
      try { sessionStorage.setItem(PLAN, JSON.stringify({ len: p.len, plan, quiet: p.quiet, nudge: p.nudge, sound: p.sound })); } catch { /* ignore */ }
      stopSound();
      savePrefs(p);
      location.hash = '#/focus/go';
      return;
    } else return;
    savePrefs(p);
    draw();
  });
  draw();
  return () => stopSound();
}

// ---------- Items for each block ----------
function itemsFor(block) {
  const d = store.data();
  const n = Math.max(2, Math.round(block.min / 1.5) + 1);
  if (block.kind === 'review') {
    const qs = block.ids.map(regen).filter((q) => q && q.type === 'mc');
    if (qs.length) return qs.slice(0, n).map((q) => ({ kind: 'q', q }));
  }
  if (block.kind === 'cards') {
    const s = [...d.sets, ...BUILTIN_DECKS].find((x) => x.id === block.set);
    if (s) {
      const p = store.progress(s.id);
      const order = s.cards.map((c, i) => i).sort((a, b) => (p.mastery[a] || 0) - (p.mastery[b] || 0));
      return order.slice(0, Math.max(4, block.min * 3)).map((i) => ({ kind: 'card', set: s.id, i, front: s.cards[i].t, back: s.cards[i].d }));
    }
  }
  return questionsFor(block, n);
}
function questionsFor(block, n) {
  const test = block.test || store.data().settings.focus || 'SAT';
  const secs = Object.keys(taxonomy(test));
  const sec = block.sec || (secs.includes('math') ? 'math' : secs[0]);
  const keys = keysFor(test, sec, null, block.skills || null);
  if (!keys.length) return [];
  return buildSet({ test, keys, count: n * 2, seed: newSeed() }).filter((q) => q.type === 'mc').slice(0, n).map((q) => ({ kind: 'q', q }));
}

// ---------- Session ----------
export function focusSessionView(root) {
  let cfg;
  try { cfg = JSON.parse(sessionStorage.getItem(PLAN) || 'null'); } catch { cfg = null; }
  if (!cfg || !cfg.plan?.length) { location.hash = '#/focus'; return; }
  const blocks = cfg.plan.map((b) => ({ ...b, items: itemsFor(b) })).filter((b) => b.items.length);
  if (!blocks.length) { root.innerHTML = '<div class="fcs sf-wrap"><p class="hd-empty">There was nothing to practice in that plan. <a href="#/focus">Pick again</a>.</p></div>'; return; }
  const total = cfg.len * 60 - (cfg.len >= 30 && blocks.length > 1 ? BREAK_MIN * 60 : 0);
  const breakAfter = cfg.len >= 30 && blocks.length > 1 ? Math.min(1, blocks.length - 2) : -1;
  const st = { secs: total, breakSecs: BREAK_MIN * 60, block: 0, item: 0, pick: null, flipped: false, between: false, paused: false,
    phase: 'session', endOpen: false, away: 0, awayTotal: 0, ended: false, answered: 0, right: 0, cards: 0, bySkill: {}, extra: 0, tookBreak: false };
  if (cfg.quiet) document.body.classList.add('focus-page');
  startSound(cfg.sound);

  const blk = () => blocks[st.block];
  const it = () => blk().items[st.item];
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  function finish(ended) {
    if (st.phase === 'done') return;
    st.phase = 'done'; st.ended = ended; st.endOpen = false;
    const mins = Math.round((total - st.secs) / 60);
    const d = store.data();
    // A focus session of 10+ minutes counts for the streak, even if it was all flashcards.
    if (mins >= 10) d.activity[today()] = (d.activity[today()] || 0) + 1;
    (d.focusLog ||= []).unshift({ ts: Date.now(), mins, away: Math.round(st.awayTotal / 60), q: st.answered, right: st.right, cards: st.cards });
    d.focusLog = d.focusLog.slice(0, 60);
    store.save();
    stopSound();
    document.body.classList.remove('focus-page');
    draw();
  }
  function advance() {
    st.pick = null; st.flipped = false;
    if (st.item < blk().items.length - 1) { st.item++; return draw(); }
    if (st.block < blocks.length - 1) { st.between = true; return draw(); }
    // Out of planned items with time left: keep going on the weakest-skill block.
    const more = questionsFor(blocks.find((b) => b.kind === 'skill') || { kind: 'skill' }, 4);
    if (!more.length) return finish(false);
    blocks.push({ name: 'Bonus questions', kind: 'skill', min: 0, items: more, bonus: true });
    st.between = true; draw();
  }
  function nextBlock() {
    st.between = false;
    if (st.block === breakAfter && !st.tookBreak) { st.tookBreak = true; st.phase = 'break'; st.breakSecs = BREAK_MIN * 60; }
    st.block++; st.item = 0; draw();
  }

  let drawnPhase = 'session';
  const iv = setInterval(() => {
    if (!root.isConnected) return cleanup();
    if (st.phase === 'session' && !st.paused && !st.endOpen) {
      st.secs = Math.max(0, st.secs - 1);
      if (!st.secs) return finish(false);
    } else if (st.phase === 'break') {
      st.breakSecs = Math.max(0, st.breakSecs - 1);
      if (!st.breakSecs) st.phase = 'session';
    } else return;
    if (st.phase !== drawnPhase) draw(); else tick();
  }, 1000);
  // Every second: just the clock and the ring, so nothing else on the page moves.
  function tick() {
    const secs = st.phase === 'break' ? st.breakSecs : st.secs, tot = st.phase === 'break' ? BREAK_MIN * 60 : total;
    const c = root.querySelector('[role="timer"]'); if (c) c.textContent = fmt(secs);
    const r = root.querySelector('.fcs-ring-on'); if (r) r.setAttribute('stroke-dashoffset', (552.92 * (1 - secs / tot)).toFixed(2));
  }
  let hiddenAt = 0;
  const onVis = () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (!hiddenAt) return;
    const s = Math.round((Date.now() - hiddenAt) / 1000); hiddenAt = 0;
    if (s >= 3 && st.phase === 'session') { st.awayTotal += s; if (cfg.nudge) { st.away = s; draw(); } }
  };
  document.addEventListener('visibilitychange', onVis);

  function qHTML(q) {
    const answered = st.pick !== null;
    return `<div class="fcs-card">
      <div class="fcs-k">${esc(blk().name.toUpperCase())} · ${st.item + 1} OF ${blk().items.length}</div>
      ${q.passage ? `<div class="fcs-pass">${tex(q.passage)}</div>` : ''}${q.figure ? `<div class="fcs-fig">${q.figure}</div>` : ''}
      <div class="fcs-stem">${tex(q.stem)}</div>
      <div class="fcs-ans" role="radiogroup" aria-label="Answers">${q.choices.map((c, k) => {
        const cls = answered ? (k === q.answer ? 'right' : k === st.pick ? 'wrong' : '') : '';
        return `<button type="button" role="radio" aria-checked="${st.pick === k}" class="${cls}" data-ans="${k}" ${answered ? 'disabled' : ''}><span class="l">${'ABCD'[k]}</span><span>${tex(c)}</span></button>`;
      }).join('')}</div>
      ${answered ? `<div class="fcs-fb" role="status">${sfIcon(st.pick === q.answer ? 'correct' : 'incorrect', 24)}<span><b class="${st.pick === q.answer ? 'ok' : 'no'}">${st.pick === q.answer ? 'Right.' : 'Not quite.'}</b> ${tex((st.pick !== q.answer && q.choiceExpl?.[st.pick]) ? q.choiceExpl[st.pick] + ' ' + q.expl : q.expl)}</span></div>
        <div class="fcs-btns"><button type="button" class="go" id="next">Next</button></div>` : ''}
    </div>`;
  }
  function cardHTML(c) {
    return `<div class="fcs-k">${esc(blk().name.toUpperCase())} · ${st.item + 1} OF ${blk().items.length}</div>
      <button type="button" class="fcs-flash" id="flip" aria-label="Flip card"><span class="fcs-k">${st.flipped ? 'ANSWER' : 'TERM'}</span><span class="${st.flipped ? 'b' : 'f'}">${esc(st.flipped ? c.back : c.front)}</span>${st.flipped ? '' : '<span class="tip">Tap to flip</span>'}</button>
      ${st.flipped ? '<div class="fcs-two"><button type="button" class="go line" data-know="0">Again later</button><button type="button" class="go green" data-know="1">Got it</button></div>' : ''}`;
  }
  function doneHTML() {
    const mins = Math.max(1, Math.round((total - st.secs) / 60));
    const away = Math.round(st.awayTotal / 60);
    const streak = store.streak();
    const d = store.data();
    const week = [...Array(7)].map((_, i) => { const dt = new Date(); dt.setDate(dt.getDate() - (6 - i)); const k = dt.toISOString().slice(0, 10); return { done: (d.activity[k] || 0) > 0, today: i === 6, lbl: i === 6 ? 'Today' : dt.toLocaleDateString(undefined, { weekday: 'narrow' }) }; });
    const skills = Object.entries(st.bySkill).filter(([, s]) => s.t >= 2);
    const best = skills.slice().sort((a, b) => b[1].c / b[1].t - a[1].c / a[1].t)[0];
    const worst = skills.slice().sort((a, b) => a[1].c / a[1].t - b[1].c / b[1].t)[0];
    const counted = (d.activity[today()] || 0) > 0; // any answer today, or this session if it ran 10+ minutes
    return `<div class="fcs-done">
        ${sfIcon('focus', 64)}
        <h1 class="qb-h1">${mins} minute${mins === 1 ? '' : 's'}, done.</h1>
        <p>${st.ended ? 'You ended early. It all still counts as practice. ' : ''}${st.awayTotal >= 30 ? `${Math.max(0, mins - away)} of ${mins} minutes focused. ${away} min away.` : 'Focused the whole time.'}</p>
      </div>
      <div class="fcs-stats">${[[st.answered, 'questions'], [st.right, 'right'], [st.cards, 'cards']].map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>
      <div class="fcs-wk">
        <div class="fcs-wk-h">${sfIcon('streak', 40)}<div><b>${streak ? `${streak}-day streak` : 'No streak yet'}</b><span>${counted ? 'Today counts. See you tomorrow.' : 'A 10-minute session or any practice today keeps it going.'}</span></div></div>
        <div class="fcs-days">${week.map((w) => `<span class="${w.done ? 'on' : ''}${w.today ? ' today' : ''}"><i>${w.done ? '<svg width="14" height="14" viewBox="0 0 12 12"><path d="M2.5 6.2 L5 8.6 L9.5 3.6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}</i>${w.lbl}</span>`).join('')}</div>
      </div>
      ${best || worst ? `<div class="fcs-notes">${best && best[1].c / best[1].t >= 0.6 ? `<div><b>Went well:</b> ${esc(best[0])}, ${best[1].c} of ${best[1].t} right.</div>` : ''}${worst && worst !== best && worst[1].c / worst[1].t < 0.75 ? `<div><b>Next time:</b> ${esc(worst[0])} still trips you up (${worst[1].c} of ${worst[1].t}). The misses are in your <a href="#/review">Review set</a>.</div>` : ''}</div>` : ''}
      <div class="fcs-btns c"><a class="go green lg" href="#/focus" id="again">10 more minutes</a><a class="go line lg" href="#/dashboard">Back to home</a></div>`;
  }

  function draw() {
    drawnPhase = st.phase;
    const inSession = st.phase === 'session';
    const secs = st.phase === 'break' ? st.breakSecs : st.secs, tot = st.phase === 'break' ? BREAK_MIN * 60 : total;
    const cur = it();
    const segs = blocks.filter((b) => !b.bonus).map((b, i) => ({ label: `${b.name} · ${b.min} min`, pct: st.phase === 'done' && !st.ended ? 100 : i < st.block ? 100 : i > st.block ? 0 : Math.round((100 * (st.item + (st.between ? 1 : 0))) / b.items.length), on: i === st.block && inSession }));
    root.innerHTML = `<div class="fcs-page">
      <header class="fcs-head"><div class="fcs-in">
        <span class="fcs-brand">${sfIcon('focus', 24)} Focus · ${cfg.len} min</span>
        <div class="fcs-segs" aria-label="Plan progress" style="grid-template-columns:${segs.map((s) => `${Math.max(1, blocks[segs.indexOf(s)].min)}fr`).join(' ')}">${segs.map((s) => `<div><span class="${s.on ? 'on' : ''}">${esc(s.label)}</span><i><b style="width:${s.pct}%"></b></i></div>`).join('')}</div>
        ${inSession ? `<div class="fcs-acts"><button type="button" class="go line sm" id="pause">${st.paused ? 'Resume' : 'Pause'}</button><button type="button" class="fcs-end" id="end">End early</button></div>` : ''}
      </div></header>
      <main class="fcs-main">
        ${inSession && st.away ? `<div class="fcs-away" role="status"><span><b>Welcome back.</b> You were away for ${st.away >= 60 ? `${Math.round(st.away / 60)} min` : `${st.away} seconds`}. The timer kept going.</span><button type="button" class="go green sm" id="awayOk">Keep going</button></div>` : ''}
        ${st.phase !== 'done' ? `<div class="fcs-ring"><svg width="196" height="196" viewBox="0 0 196 196" aria-hidden="true"><circle cx="98" cy="98" r="88" fill="none" stroke="#eef0ef" stroke-width="6"/><circle class="fcs-ring-on" cx="98" cy="98" r="88" fill="none" stroke="${st.phase === 'break' ? '#f9a825' : st.paused ? '#9aa29d' : '#1f6b47'}" stroke-width="6" stroke-linecap="round" stroke-dasharray="552.92" stroke-dashoffset="${(552.92 * (1 - secs / tot)).toFixed(2)}"/></svg>
          <div><span role="timer" aria-label="Time left">${fmt(secs)}</span><small>${st.phase === 'break' ? 'break' : st.paused ? 'paused' : 'left'}</small></div></div>` : ''}
        ${inSession && !st.between && cur.kind === 'q' ? qHTML(cur.q) : ''}
        ${inSession && !st.between && cur.kind === 'card' ? cardHTML(cur) : ''}
        ${inSession && st.between ? `<div class="fcs-card c">${sfIcon('correct', 48)}<b class="big">${esc(blk().name)} done.</b><span>Next up: ${esc(blocks[st.block + 1].name)}${blocks[st.block + 1].min ? `, ${blocks[st.block + 1].min} min` : ''}${st.block === breakAfter ? `, after a ${BREAK_MIN}-minute break` : ''}</span><button type="button" class="go" id="cont">Continue</button></div>` : ''}
        ${st.phase === 'break' ? `<div class="fcs-brk"><b>${BREAK_MIN}-minute break</b><p>Stand up, get some water, look at something far away. Your next block starts after.</p><button type="button" class="go line" id="skipBreak">Skip break</button></div>` : ''}
        ${inSession ? `<p class="fcs-foot">Block ${Math.min(st.block + 1, blocks.length)} of ${blocks.length} · ${esc(blk().name)} · ${cfg.sound === 'off' ? 'Sound off' : cfg.sound === 'rain' ? 'Rain' : 'Brown noise'}</p>` : ''}
        ${st.phase === 'done' ? doneHTML() : ''}
      </main>
      ${st.endOpen && inSession ? `<div class="fcs-modal"><div role="dialog" aria-modal="true" aria-labelledby="endH"><b id="endH">End now?</b><p>${Math.floor((total - st.secs) / 60) >= 10 ? `You've done ${Math.floor((total - st.secs) / 60)} minutes. That still counts for your streak.` : `You've done ${Math.floor((total - st.secs) / 60)} minutes. Sessions under 10 minutes don't count for the streak unless you answered questions.`}</p><button type="button" class="go green" id="keep">Keep going</button><button type="button" class="go line" id="endNow">End session</button></div></div>` : ''}
    </div>`;
    if (st.endOpen) root.querySelector('#keep')?.focus();
  }

  root.addEventListener('click', (e) => {
    if (e.target.closest('#again')) savePrefs({ ...prefs(), len: 10 });
    const b = e.target.closest('button');
    if (!b) return;
    const cur = it();
    if (b.dataset.ans != null && st.pick === null && cur.kind === 'q') {
      const k = +b.dataset.ans, ok = k === cur.q.answer;
      st.pick = k; st.answered++; if (ok) st.right++;
      const s = (st.bySkill[cur.q.skill] ||= { c: 0, t: 0 }); s.t++; if (ok) s.c++;
      store.recordAnswer(cur.q, ok); store.save();
      return draw();
    }
    if (b.id === 'next') return advance();
    if (b.id === 'flip') { st.flipped = !st.flipped; return draw(); }
    if (b.dataset.know != null && cur.kind === 'card') {
      const p = store.progress(cur.set), ok = b.dataset.know === '1';
      p.mastery[cur.i] = ok ? Math.min(2, (p.mastery[cur.i] || 0) + 1) : 0;
      p.studied = (p.studied || 0) + 1; p.last = Date.now(); st.cards++;
      store.save();
      return advance();
    }
    if (b.id === 'cont') return nextBlock();
    if (b.id === 'skipBreak') { st.phase = 'session'; return draw(); }
    if (b.id === 'pause') { st.paused = !st.paused; return draw(); }
    if (b.id === 'end') { st.endOpen = true; return draw(); }
    if (b.id === 'keep') { st.endOpen = false; return draw(); }
    if (b.id === 'endNow') return finish(true);
    if (b.id === 'awayOk') { st.away = 0; return draw(); }
  });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && st.endOpen) { st.endOpen = false; draw(); } });

  function cleanup() { clearInterval(iv); document.removeEventListener('visibilitychange', onVis); stopSound(); document.body.classList.remove('focus-page'); }
  draw();
  return cleanup;
}

// ---------- Background sound: made in the browser (Web Audio), no files ----------
let audio = null;
function noiseBuffer(ctx, kind) {
  const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
  }
  return buf;
}
function startSound(kind, vol = 0.5) {
  stopSound();
  if (!kind || kind === 'off') return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const ctx = new AC();
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx, kind); src.loop = true;
  const gain = ctx.createGain(); gain.gain.value = 0;
  let node = src;
  if (kind === 'rain') {
    // Rain: white noise, band-limited, with a slow random swell.
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 400;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6000;
    node.connect(hp); hp.connect(lp); node = lp;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 0.13; lg.gain.value = 0.08 * vol;
    lfo.connect(lg); lg.connect(gain.gain); lfo.start();
  }
  node.connect(gain); gain.connect(ctx.destination);
  gain.gain.linearRampToValueAtTime((kind === 'rain' ? 0.22 : 0.35) * vol, ctx.currentTime + 1.5);
  src.start();
  audio = { ctx, gain };
}
function stopSound() {
  if (!audio) return;
  const { ctx, gain } = audio; audio = null;
  try { gain.gain.cancelScheduledValues(ctx.currentTime); gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime); gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.3); setTimeout(() => ctx.close(), 400); } catch { /* already closed */ }
}
// A 3-second taste of the sound on the setup page.
let previewTimer = 0;
function previewSound(kind) { clearTimeout(previewTimer); startSound(kind, 0.6); if (kind !== 'off') previewTimer = setTimeout(stopSound, 3000); }
