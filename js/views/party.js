// Study Party (#/party, and the old #/speed): pick who's playing, a game and a subject, then play. Solo: Beat the clock,
// Survival, Sprint (speed.js) and Deep Dig. Pass the phone, 2 to 6 players: Deep Dig and Quiz round. Friends on their own
// phones are designed in docs/PARTY_ONLINE.md but not built. The lobby's layout follows the canvas; the game itself is ours.
import { esc, tex, toast, checkSpr, DIFF_LABEL } from '../util.js';
import { store, today } from '../store.js';
import { SECTIONS } from '../gen/index.js';
import { COURSES } from '../content/courses.js';
import { digPrompts } from '../content/dig-prompts.js';
import { foxSVG, defaultAvatar } from '../avatar.js';
import { confirmBox } from '../tools.js';
import { sfIcon } from '../ui/icon.js';
import * as P from '../party.js';
import { rich } from './ap.js';
import { apWithQuestions, physicsIn, questionSource } from './party-questions.js';
import { DURATIONS, MODES, bestKey, fmtScore, playSpeed, srcLabel } from './speed.js';

const L = 'ABCDE';
const PREFS = 'sf_party_', SEEN = 48;
const GAMES = {
  dig: { name: 'Deep Dig', blurb: '6 prompts, 30 seconds each. One answer. The rarer it is, the deeper your fox digs.', ic: 'fox' },
  quiz: { name: 'Quiz round', blurb: 'Everyone answers the same question bank questions. Harder ones are worth more.', ic: 'test' },
  clock: { ...MODES.clock, ic: 'speed' }, survival: { ...MODES.survival, ic: 'streak' }, sprint: { ...MODES.sprint, ic: 'race' },
};
const BY_WHO = { solo: ['clock', 'survival', 'sprint', 'dig'], pass: ['dig', 'quiz'] };
const SUBJECTS = [['SAT', 'SAT', 'sat'], ['ACT', 'ACT', 'test'], ['PHYSICS', 'Physics', 'physics'], ['AP', 'AP classes', 'ap']];
const CAT_ICON = { mix: 'fox', physics: 'physics', math: 'formulas', vocab: 'books' };
const some = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

export function partyView(main) {
  main.replaceChildren();
  const root = main.appendChild(document.createElement('div'));
  const saved = store.readLocal(PREFS, {}), focus = store.data().settings.focus;
  const st = { who: 'solo', solo: 'clock', pass: 'dig', sub: focus === 'ACT' ? 'ACT' : 'SAT', section: 'math', ap: '', phys: P.PHYSICS, cat: 'mix', dur: 120, diff: 'mixed', n: 5, sec: 60, names: ['', ''], seen: [], ...saved };
  let ap = null, g = null, timer = null, stopSpeed = null, gone = false;
  const save = () => store.writeLocal(PREFS, st);
  const game = () => st[st.who];
  const secs = () => SECTIONS[st.sub] || {};
  /** The chosen subject in the shape the question bank and the saved bests use. */
  function cfg() {
    const isAP = st.sub === 'AP' || st.sub === 'PHYSICS';
    return { mode: st.solo, dur: st.dur, diff: st.diff, test: isAP ? 'AP' : st.sub, section: isAP ? null : secs()[st.section] ? st.section : Object.keys(secs()).find((k) => k === 'math') || Object.keys(secs())[0], ap: st.sub === 'AP' ? st.ap : st.sub === 'PHYSICS' ? st.phys : null };
  }
  apWithQuestions().then((l) => { ap = l; if (!l.some((c) => c.id === st.ap)) st.ap = l[0]?.id || ''; if (st.phys !== P.PHYSICS && !l.some((c) => c.id === st.phys)) st.phys = P.PHYSICS; if (!g && !stopSpeed && !gone) setup(); }, () => { ap = []; if (!g && !stopSpeed && !gone) setup(); });

  // ---------- Setup ----------
  const opts = (key, list, label) => `<div class="pty-set"><h2>${label}</h2><div class="pty-seg" role="group" aria-label="${label}">${list.map(([v, t]) => `<button type="button" data-k="${key}" data-v="${esc(v)}" aria-pressed="${String(st[key]) === String(v)}">${esc(t)}</button>`).join('')}</div></div>`;
  const card = (key, v, name, sub, ic, on) => `<button type="button" class="pty-card" data-k="${key}" data-v="${v}" aria-pressed="${on}">${sfIcon(ic, 40)}<span><b>${esc(name)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</span></button>`;

  function subjectHTML() {
    if (game() === 'dig') return `<div class="pty-set"><h2>What kind of prompts</h2><div class="pty-cards four">${Object.entries(P.DIG_CATS).map(([k, t]) => card('cat', k, t, '', CAT_ICON[k], st.cat === k)).join('')}</div></div>`;
    const loading = '<p class="pty-n">Loading classes…</p>', none = '<p class="pty-n">No questions could be loaded. Check your connection, or pick SAT or ACT.</p>';
    const phys = ap ? physicsIn(ap) : [];
    const more = st.sub === 'AP' ? (!ap ? loading : ap.length ? `<label class="pty-sel">AP class <select data-sel="ap">${ap.map((c) => `<option value="${c.id}"${c.id === st.ap ? ' selected' : ''}>${esc(c.title)}</option>`).join('')}</select></label>` : none)
      : st.sub === 'PHYSICS' ? (!ap ? loading : phys.length ? `<div class="pty-seg" role="group" aria-label="Physics class">${[[P.PHYSICS, 'All physics'], ...(phys.length > 1 ? phys.map((id) => [id, COURSES.find((c) => c.id === id).title]) : [])].map(([v, t]) => `<button type="button" data-k="phys" data-v="${v}" aria-pressed="${st.phys === v}">${esc(t)}</button>`).join('')}</div>` : none)
        : `<div class="pty-seg" role="group" aria-label="Section">${Object.entries(secs()).map(([k, v]) => `<button type="button" data-k="section" data-v="${k}" aria-pressed="${cfg().section === k}">${v}</button>`).join('')}</div>`;
    return `<div class="pty-set"><h2>What kind of questions</h2><div class="pty-cards four">${SUBJECTS.map(([k, t, ic]) => card('sub', k, t, '', ic, st.sub === k)).join('')}</div><div class="pty-more">${more}</div></div>`;
  }
  const ready = () => game() === 'dig' || ['SAT', 'ACT'].includes(st.sub) || (ap && (st.sub === 'AP' ? !!st.ap : physicsIn(ap).length > 0));

  function bestHTML() {
    const d = store.data(); d.speed ||= { best: {}, runs: [] };
    if (st.who !== 'solo') return '';
    if (st.solo === 'dig') { const b = d.speed.best[`dig|${st.cat}`]; return `<p class="pty-n">${b != null ? `Your best here: <b>${b} m</b>` : 'No best score here yet.'}</p>`; }
    const key = bestKey(cfg()), b = d.speed.best[key], runs = d.speed.runs.filter((r) => r.key === key).slice(0, 5);
    return `<p class="pty-n">${b != null ? `Your best here: <b>${fmtScore(st.solo, b)}</b>${st.solo === 'sprint' ? '' : ' points'}` : 'No best score here yet.'}</p>${runs.length > 1 ? `<p class="pty-n">Last ${runs.length}: ${runs.map((r) => fmtScore(st.solo, r.score)).join(', ')}</p>` : ''}`;
  }
  const RULES = {
    dig: () => `Easier prompts come first. A right answer digs your fox’s burrow deeper the rarer it is, and harder prompts are worth more. Wrong or blank digs nothing. ${st.cat === 'math' || st.cat === 'physics' || st.cat === 'mix' ? (st.who === 'pass' ? 'In math-style prompts, an answer nobody else gives digs deepest.' : 'In math-style prompts, every right answer is worth the same when you play alone.') : ''} How rare an answer is comes from StudyFox’s own ratings.`,
    quiz: () => 'Easy questions are worth 1 point, medium 2 and hard 3. Nobody sees an answer until everyone has played. These answers don’t change your own stats.',
    clock: () => '100 points a question, times your streak: x2 at 3 in a row, x3 at 6, x4 at 10. Keys A to D answer, S skips.',
    survival: () => 'Three lives and 20 seconds a question. Streaks multiply your points.', sprint: () => '20 questions. Each miss adds 10 seconds. The lowest time wins.',
  };

  function setup(keep) {
    clearInterval(timer); g = null; stopSpeed?.(); stopSpeed = null;
    document.body.classList.remove('focus-page');
    const k = game(), at = keep && document.activeElement?.dataset ? { ...document.activeElement.dataset } : null;
    root.innerHTML = `<div class="page pty"><div class="pty-top">${sfIcon('race', 64)}<div><h1 class="qb-h1">Study Party</h1><p class="pty-sub">Quick study games, alone or with friends on one phone.</p></div></div>
      <div class="pty-cols"><div class="pty-main">
        <div class="pty-set"><h2>Who’s playing</h2><div class="pty-cards two">${card('who', 'solo', 'Just me', 'Beat your own best.', 'profile', st.who === 'solo')}${card('who', 'pass', 'Pass the phone', '2 to 6 players, one device.', 'invite', st.who === 'pass')}</div></div>
        <div class="pty-set"><h2>Game</h2><div class="pty-cards two">${BY_WHO[st.who].map((x) => card(st.who, x, GAMES[x].name, GAMES[x].blurb, GAMES[x].ic, k === x)).join('')}</div></div>
        ${subjectHTML()}
        ${k === 'dig' ? '' : opts('diff', [['mixed', 'Mixed'], ...[1, 2, 3].map((x) => [x, DIFF_LABEL[x]])], 'Difficulty')}
        ${k === 'clock' ? opts('dur', DURATIONS.map((t) => [t, `${t / 60} min`]), 'Time') : ''}
        ${k === 'quiz' ? opts('n', P.QUIZ_ROUNDS.map((n) => [n, String(n)]), 'Questions') + opts('sec', [[30, '30 s'], [60, '1 min'], [120, '2 min'], [0, 'No timer']], 'Time for each turn') : ''}
      </div><aside class="pty-side">
        ${st.who === 'pass' ? `<div class="pty-box"><h2>Players</h2><ol class="pty-names">${st.names.map((n, i) => `<li>${foxSVG(defaultAvatar(`party${i}`), { size: 40 })}<input data-name="${i}" maxlength="14" value="${esc(n)}" placeholder="Player ${i + 1}" aria-label="Player ${i + 1} name" autocomplete="off">${st.names.length > 2 ? `<button type="button" data-drop="${i}" aria-label="Remove player ${i + 1}">×</button>` : ''}</li>`).join('')}</ol>${st.names.length < P.MAX_PLAYERS ? '<button type="button" class="go line sm" id="ptyAdd">Add a player</button>' : ''}<p class="pty-n">Names stay on this device.</p></div>` : ''}
        <div class="pty-box"><h2>${GAMES[k].name}</h2><p class="pty-n">${RULES[k]()}</p>${bestHTML()}<button type="button" class="go green pty-go" id="ptyGo"${ready() ? '' : ' disabled'}>Start</button></div>
        <div class="pty-box"><h2>Friends on their own phones</h2><p class="pty-n">Not ready yet. For now, pass one phone around.</p></div>
      </aside></div></div>`;
    if (at) [...root.querySelectorAll('button,input,select')].find((b) => ['k', 'v', 'sel'].every((x) => b.dataset[x] === at[x]) && (at.k || at.sel))?.focus({ preventScroll: true });
  }

  // ---------- Playing: Deep Dig and Quiz round ----------
  async function start() {
    save();
    if (st.who === 'solo' && st.solo !== 'dig') { scrollTo(0, 0); stopSpeed = playSpeed(root, cfg(), () => setup()); return; }
    const kind = game(), names = st.who === 'solo' ? ['You'] : P.cleanNames(st.names), b = root.querySelector('#ptyGo');
    let items;
    if (kind === 'dig') {
      items = P.dealDig(digPrompts(), st.cat, st.seen);
      st.seen = [...st.seen.filter((id) => !items.some((p) => p.id === id)), ...items.map((p) => p.id)].slice(-SEEN); save();
    } else {
      if (b) { b.disabled = true; b.textContent = 'Getting questions…'; }
      try { items = await questionSource(cfg())(st.n); } catch (e) { console.warn(e); items = []; }
      if (gone) return;
    }
    if (!items.length) { toast('No questions for that setup yet. Check your connection or pick another.'); return setup(); }
    g = { kind, names, items, r: 0, turn: 0, answers: [], rows: [], totals: names.map(() => 0), left: 0, sec: kind === 'dig' ? P.DIG_SECONDS : st.sec, phase: 'hand', sent: new Set(), saved: false };
    document.body.classList.add('focus-page');
    hand();
  }
  const who = () => P.turnOrder(g.names.length, g.r)[g.turn];
  const fox = (i, size) => foxSVG(defaultAvatar(`party${i}`), { size });
  const bar = () => `<header class="pty-bar"><b>${GAMES[g.kind].name}</b><span>Round ${g.r + 1} of ${g.items.length}</span><button type="button" class="go sm ghost" id="ptyEnd">End game</button></header>`;
  const show = (html) => { root.innerHTML = `<div class="pty pty-play">${bar()}<main>${html}</main></div>`; scrollTo(0, 0); };

  function hand() {
    clearInterval(timer); g.phase = 'hand';
    const i = who(), solo = g.names.length === 1;
    show(`<section class="pty-hand">${fox(i, 120)}<h1>${solo ? (g.r ? `Round ${g.r + 1}` : 'Ready?') : `Pass the phone to ${esc(g.names[i])}`}</h1><p>${g.kind === 'dig' ? `You’ll get ${P.DIG_SECONDS} seconds and one answer.` : g.sec ? `You’ll get ${g.sec} seconds.` : 'Take your time.'}${solo ? '' : ' Everyone else, look away.'}</p><button type="button" class="go green pty-go" id="ptyReady">${solo ? 'Show the prompt' : `I’m ${esc(g.names[i])}. Show it`}</button></section>`);
    root.querySelector('#ptyReady').focus();
  }

  function ask() {
    g.phase = 'ask'; g.pick = null;
    const i = who(), q = g.items[g.r], R = q.ap ? rich : tex;
    const clock = g.sec ? `<div class="pty-clock"><b id="ptyT" role="timer">${g.sec}</b><span><i id="ptyB" style="width:100%"></i></span></div>` : '';
    show(`<section class="pty-ask">${g.names.length > 1 ? `<p class="pty-who">${fox(i, 32)} ${esc(g.names[i])}</p>` : ''}${clock}
      ${g.kind === 'dig' ? `<p class="k">${P.DIG_CATS[q.cat]} · ${DIFF_LABEL[q.level]}</p><h1>${esc(q.text)}</h1>${q.hint ? `<p class="pty-n">Type: ${esc(q.hint)}</p>` : ''}`
        : `<p class="k">${esc(q.skill || q.unit || '')} · ${DIFF_LABEL[q.difficulty] || ''} · ${some(P.quizPoints(q, true), 'point')}</p>${q.passage ? `<div class="passage">${tex(q.passage)}</div>` : ''}${q.figure || ''}<div class="stem">${R(q.stem)}</div>`}
      <form id="ptyForm">${g.kind === 'quiz' && q.type === 'mc' ? `<div class="pty-choices" role="radiogroup" aria-label="Choices">${q.choices.map((c, j) => `<button type="button" role="radio" aria-checked="false" data-c="${j}"><i>${L[j]}</i><span>${R(c)}</span></button>`).join('')}</div>` : '<input id="ptyIn" maxlength="100" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Your answer" aria-label="Your answer">'}
      <button class="go green pty-go">${g.names.length > 1 ? 'Lock it in' : 'Submit'}</button></form></section>`);
    root.querySelector('#ptyIn')?.focus();
    const end = Date.now() + g.sec * 1000; // real time, so a slow background tab can't stretch a turn
    if (g.sec) timer = setInterval(() => {
      const left = Math.max(0, (end - Date.now()) / 1000), t = root.querySelector('#ptyT');
      if (!t) return;
      t.textContent = Math.ceil(left); t.classList.toggle('low', left <= 5); root.querySelector('#ptyB').style.width = `${(100 * left) / g.sec}%`;
      if (!left) { toast('Time’s up.'); lock(); }
    }, 200);
  }
  // Whatever is typed or picked counts, also when time runs out.
  function lock() {
    if (g?.phase !== 'ask') return;
    clearInterval(timer);
    g.answers[who()] = root.querySelector('#ptyIn')?.value.trim() ?? g.pick;
    g.turn++;
    if (g.turn < g.names.length) return hand();
    reveal();
  }

  const isRight = (q, a) => (a == null || a === '' ? false : q.type === 'spr' ? checkSpr(a, q.accept) : a === q.answer);
  function reveal() {
    g.phase = 'reveal';
    const q = g.items[g.r], solo = g.names.length === 1;
    const rows = g.kind === 'dig' ? P.scoreDig(q, g.answers) : g.answers.map((a) => { const ok = isRight(q, a); return { ok, m: P.quizPoints(q, ok) }; });
    rows.forEach((r, i) => { g.totals[i] += r.m; }); g.rows.push({ rows, answers: g.answers });
    draw();
    function draw() {
      const last = g.r + 1 >= g.items.length, R = q.ap ? rich : tex;
      const said = (i) => { const a = g.answers[i]; return a == null || a === '' ? '<em>Nothing</em>' : g.kind === 'quiz' && q.type === 'mc' ? `${L[a]}&nbsp; ${R(q.choices[a])}` : esc(a); };
      const list = g.names.map((n, i) => `<li class="${rows[i].ok ? 'ok' : ''}">${fox(i, 40)}<div><b>${esc(n)}</b><span>${said(i)}${rows[i].only ? ' <i>Only one with this</i>' : ''}</span></div><strong>${rows[i].m ? `+${rows[i].m}${g.kind === 'dig' ? ' m' : ''}` : '0'}</strong>${g.kind === 'dig' && !rows[i].ok && g.answers[i] ? `<button type="button" class="go sm line" data-appeal="${i}"${g.sent.has(`${g.r}|${i}`) ? ' disabled' : ''}>${g.sent.has(`${g.r}|${i}`) ? 'Saved for review' : 'My answer should count'}</button>` : ''}</li>`).join('');
      const best = Math.max(0, ...rows.map((r) => r.depth || 0)), deep = g.kind === 'dig' ? (g.deep?.r === g.r ? g.deep.list : (g.deep = { r: g.r, list: P.deeper(q, best) }).list) : [];
      show(`<section class="pty-rev"><h1>${solo ? (rows[0].ok ? 'That counts' : 'No digging this time') : `Round ${g.r + 1}`}</h1><p class="pty-q">${g.kind === 'dig' ? esc(q.text) : ''}</p>
        ${g.kind === 'dig' ? burrows() : ''}<ul class="pty-said">${list}</ul>
        ${g.kind === 'dig' ? (deep.length ? `<div class="pty-box"><h2>${q.kind === 'math' ? 'One answer that works' : 'Deeper answers'}</h2><p>${deep.map(esc).join(' · ')}</p>${q.note ? `<p class="pty-n">${esc(q.note)}</p>` : ''}</div>` : q.note ? `<div class="pty-box"><p>${esc(q.note)}</p></div>` : '')
          : `<div class="pty-box"><h2>Answer: ${q.type === 'mc' ? `${L[q.answer]}&nbsp; ${R(q.choices[q.answer])}` : R(q.answerDisplay || String(q.accept?.[0] ?? ''))}</h2><div class="pty-expl">${R(q.expl || '')}</div></div>`}
        <button type="button" class="go green pty-go" id="ptyNext">${last ? 'See the final results' : 'Next round'}</button></section>`);
    }
    g.draw = draw;
  }

  // Each fox's burrow, drawn to the same scale.
  function burrows() {
    const max = Math.max(60, ...g.totals);
    return `<div class="pty-dig" role="img" aria-label="${g.names.map((n, i) => `${esc(n)}: ${g.totals[i]} meters`).join(', ')}">${g.names.map((n, i) => `<div><span style="height:${Math.round(44 + (150 * g.totals[i]) / max)}px">${fox(i, 40)}</span><b>${g.totals[i]} m</b>${g.names.length > 1 ? `<small>${esc(n)}</small>` : ''}</div>`).join('')}</div>`;
  }

  function final() {
    g.phase = 'final'; document.body.classList.remove('focus-page');
    const dig = g.kind === 'dig', solo = g.names.length === 1, s = P.standings(g.names, g.totals), top = s.filter((r) => r.place === 1), unit = dig ? ' m' : '';
    let record = false, prev;
    if (solo && !g.saved) {
      const d = store.data(), key = `dig|${st.cat}`, n = g.rows.filter((r) => r.answers[0]).length;
      d.speed ||= { best: {}, runs: [] }; prev = d.speed.best[key]; record = g.totals[0] > (prev ?? 0);
      if (record) d.speed.best[key] = g.totals[0]; // not in speed.runs: older app versions don't know this game
      if (n) d.activity[today()] = (d.activity[today()] || 0) + n;
      g.saved = true; store.save();
    }
    const right = (i) => g.rows.filter((r) => r.rows[i].ok).length;
    const title = solo ? (record ? 'New best!' : 'Dig done') : top.length === g.names.length ? 'Everyone ties' : top.length > 1 ? `${top.map((r) => r.name).join(' and ')} tie for first` : `${top[0].name} wins`;
    root.innerHTML = `<div class="page pty"><section class="pty-final"><p class="k">${GAMES[g.kind].name} · ${esc(dig ? P.DIG_CATS[st.cat] : srcLabel(cfg()))}</p><h1 class="qb-h1">${esc(title)}</h1>
      ${solo ? `<p class="pty-sub">You dug ${g.totals[0]} m and got ${right(0)} of ${g.items.length}.${!record && prev != null ? ` Your best is ${prev} m.` : ''}</p>` : ''}${dig ? burrows() : ''}
      ${solo ? '' : `<table><thead><tr><th>Place</th><th>Player</th><th>${dig ? 'Depth' : 'Points'}</th><th>Right</th></tr></thead><tbody>${s.map((r) => `<tr><td>${r.place}</td><td>${esc(r.name)}</td><td><b>${r.total}${unit}</b></td><td>${right(r.i)} of ${g.items.length}</td></tr>`).join('')}</tbody></table>`}
      <div class="pty-row"><button type="button" class="go green" id="ptyAgain">${solo ? 'Dig again' : 'Rematch'}</button><button type="button" class="go line" id="ptyChange">Change the game</button></div></section></div>`;
    scrollTo(0, 0);
  }

  // ---------- Clicks and typing ----------
  root.addEventListener('click', async (e) => {
    const t = e.target.closest('button'); if (!t || stopSpeed) return;
    const s = t.dataset;
    if (!g) {
      if (s.k) { st[s.k] = ['dur', 'n', 'sec'].includes(s.k) ? +s.v : s.v; save(); return setup(true); }
      if (s.drop) { st.names.splice(+s.drop, 1); save(); return setup(); }
      if (t.id === 'ptyAdd') { st.names.push(''); save(); setup(); return root.querySelector(`[data-name="${st.names.length - 1}"]`).focus(); }
      if (t.id === 'ptyGo') return start();
      return;
    }
    if (t.id === 'ptyReady' && g.phase === 'hand') return ask();
    if (s.c && g.phase === 'ask') { g.pick = +s.c; root.querySelectorAll('[data-c]').forEach((b) => b.setAttribute('aria-checked', b === t)); return; }
    if (s.appeal) {
      const a = { pid: g.items[g.r].id, answer: String(g.answers[s.appeal]).slice(0, 100), ts: Date.now() }, d = store.data();
      d.digReview = P.mergeDigReview([a], d.digReview); store.save(); g.sent.add(`${g.r}|${s.appeal}`);
      toast('Saved for review. It doesn’t change this game’s score.'); return g.draw();
    }
    if (t.id === 'ptyNext') { g.r++; g.turn = 0; g.answers = []; return g.r < g.items.length ? hand() : (g.r--, final()); }
    if (t.id === 'ptyAgain') return start();
    if (t.id === 'ptyChange') return setup();
    if (t.id === 'ptyEnd' && await confirmBox('End this game? The scores won’t be kept.', { ok: 'End game', danger: true }) && !gone) setup();
  });
  root.addEventListener('submit', (e) => {
    if (stopSpeed || e.target.id !== 'ptyForm') return;
    e.preventDefault();
    if (g.kind === 'quiz' && g.items[g.r].type === 'mc' && g.pick == null) return toast('Pick an answer first.');
    if (root.querySelector('#ptyIn')?.value.trim() === '') return toast('Type an answer first. It’s fine to guess.');
    lock();
  });
  root.addEventListener('input', (e) => { const i = e.target.dataset.name; if (i != null) { st.names[i] = e.target.value; save(); } });
  root.addEventListener('change', (e) => { if (e.target.dataset.sel) { st[e.target.dataset.sel] = e.target.value; save(); setup(true); } });

  setup();
  return () => { gone = true; clearInterval(timer); stopSpeed?.(); document.body.classList.remove('focus-page'); };
}
