// SAT & ACT hub with the question bank (canvas: SATHub, SATHubPhone) and the Review set (canvas: ReviewSet).
// Everything runs on real data: the question bank (js/gen/bank.js), what this student answered
// (store.data().bank), their misses (store.data().mistakes) and per-skill accuracy (skillStats).
import { esc, toast, newSeed, rng, DIFF_LABEL } from '../util.js';
import { store } from '../store.js';
import { speedCard } from '../speed-best.js';
import { ENOUGH, level, percent, skillList } from '../skills.js';
import { taxonomy, SECTIONS, buildSet, regen, similar } from '../gen/index.js';
import { bank, bankNo } from '../gen/bank.js';
import { startRun } from './runner.js';
import { reviewHTML } from '../qview.js';
import { classesBar } from '../studying.js';
import { COURSES } from '../content/courses.js';
import { sfIcon, uiIcon } from '../ui/icon.js';

const SEC_PER_Q = { rw: 71, math: 95, english: 42, reading: 67, science: 60 };
const DN = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
const DL = { 1: 'E', 2: 'M', 3: 'H' };
const STATUS = { new: 'Not done', miss: 'Incorrect', right: 'Correct' };
const ORDERS = ['Normal', 'Random', 'Hardest first', 'Easiest first', 'Missed first'];
const lessons = (id) => COURSES.find((c) => c.id === id)?.lessons.length || 0;

export function launchPractice({ test, section, keys, count = 10, difficulty = 'mixed', title, feedback = true, timed = false, questions }) {
  const qs = questions || buildSet({ test, keys, difficulty, count, seed: newSeed() });
  if (!qs.length) return toast('No questions matched those filters.');
  startRun({
    kind: 'practice', title: title || 'Practice set', test, feedback, showMeta: true,
    modules: [{ name: title || 'Practice', section, questions: qs, answers: {}, marked: [], elim: {}, checked: {}, timeLeft: timed ? Math.round(qs.length * (SEC_PER_Q[section] || 70)) : null }],
  });
}

// A set spread across skills, then in bank order so numbers read naturally.
function spread(pool, n) {
  const r = rng(newSeed());
  const bySkill = {};
  for (const x of r.shuffle([...pool])) (bySkill[x.skill] ||= []).push(x);
  const lists = Object.values(bySkill), pick = [];
  for (let i = 0; pick.length < n && lists.some((l) => l.length); i++) { const l = lists[i % lists.length]; if (l.length) pick.push(l.pop()); }
  return pick.sort((a, b) => a.no - b.no);
}

export function practiceView(root) {
  const d = store.data();
  const done = d.bank;
  const st = {
    test: d.settings.focus || 'SAT', section: null, menu: null, open: null, sel: new Set(),
    diff: { 1: true, 2: true, 3: true }, status: { new: true, miss: true, right: true }, order: 'Normal', count: 10, mode: 'tutor',
  };
  const status = (e) => (done[e.id] ? (done[e.id].c ? 'right' : 'miss') : 'new');
  const match = (e) => st.diff[e.difficulty] && st.status[status(e)];
  const ordered = (list) => {
    const L = [...list];
    if (st.order === 'Random') return rng(newSeed()).shuffle(L);
    if (st.order === 'Hardest first') return L.sort((a, b) => b.difficulty - a.difficulty || a.no - b.no);
    if (st.order === 'Easiest first') return L.sort((a, b) => a.difficulty - b.difficulty || a.no - b.no);
    if (st.order === 'Missed first') return L.sort((a, b) => (status(b) === 'miss') - (status(a) === 'miss') || a.no - b.no);
    return L;
  };
  const go = (questions, title, extra = {}) => {
    if (!questions.length) return toast('No questions to start.');
    launchPractice({ test: st.test, section: st.section, questions: questions.map((x) => regen(x.id)).filter(Boolean), title, ...extra });
  };

  function draw() {
    const tax = taxonomy(st.test);
    if (!st.section || !tax[st.section]) st.section = Object.keys(tax)[0];
    const secName = SECTIONS[st.test][st.section];
    const sec = bank(st.test).filter((e) => e.section === st.section);
    const isMath = st.section === 'math';
    const skills = [];
    for (const [dom, sk] of Object.entries(tax[st.section])) for (const name of Object.keys(sk)) {
      const qs = sec.filter((e) => e.domain === dom && e.skill === name);
      const right = qs.filter((e) => status(e) === 'right').length, miss = qs.filter((e) => status(e) === 'miss').length;
      skills.push({ key: `${dom}|${name}`, dom, name, qs, total: qs.length, right, miss, tried: right + miss, matches: qs.filter(match) });
    }
    const ranked = skills.filter((k) => k.tried >= ENOUGH).sort((a, b) => a.right / a.tried - b.right / b.tried);
    const W = ranked[0] && ranked[0].right / ranked[0].tried < 0.8 ? ranked[0] : null;
    const filtered = Object.values(st.diff).some((v) => !v) || Object.values(st.status).some((v) => !v);
    const pool = (st.sel.size ? skills.filter((k) => st.sel.has(k.key)) : skills).flatMap((k) => k.matches);
    const dOn = [1, 2, 3].filter((k) => st.diff[k]), sOn = ['new', 'miss', 'right'].filter((k) => st.status[k]);
    const cnt = (f) => sec.filter(f).length.toLocaleString();
    const menus = [
      { id: 'diff', name: 'Difficulty', value: dOn.length === 3 ? 'All' : dOn.map((k) => DN[k]).join(', ') || 'None', help: 'Pick one or more.', items: [1, 2, 3].map((k) => ({ k: `d${k}`, on: st.diff[k], label: DN[k], count: cnt((e) => e.difficulty === k) })) },
      { id: 'status', name: 'Questions', value: sOn.length === 3 ? 'All' : sOn.map((k) => STATUS[k]).join(' + ') || 'None', help: 'Which questions to include.', items: ['new', 'miss', 'right'].map((k) => ({ k: `s${k}`, on: st.status[k], label: STATUS[k], count: cnt((e) => status(e) === k) })) },
      { id: 'order', name: 'Order', value: st.order, help: 'The order questions come in when you practice.', radio: true, items: ORDERS.map((o) => ({ k: `o${o}`, on: st.order === o, label: o, count: '' })) },
    ];
    const allSat = bank('SAT').length, allAct = bank('ACT').length;
    const { best, last: lastSpeed } = speedCard(d.speed);

    root.innerHTML = `
    <div class="qb sf-wrap">
      <div class="qb-head">
        <div><h1 class="qb-h1">SAT &amp; ACT practice</h1><p class="sf-lead"><b>${allSat.toLocaleString()} SAT</b> and <b>${allAct.toLocaleString()} ACT</b> questions. Every answer explained.</p></div>
        <div class="qb-ctas"><button type="button" class="go green" id="rand10">Practice 10 at random</button><a class="go" href="#/exams">Take a practice test</a></div>
      </div>
      ${classesBar('practice')}

      <section class="qb-sec">
        <h2 class="qb-h2">Ways to get faster. <span>Pick one and start.</span></h2>
        <div class="qb-rail">
          <a class="qb-rt blue" href="#/desmos"><div class="qb-rt-t"><b class="k">MATH</b><b>Solve it with Desmos</b><span>11 lessons. Each problem solved in Desmos and by hand, easy and harder.</span></div>
            <svg viewBox="0 0 260 170" aria-hidden="true"><g stroke="#c9d6e6" stroke-width="1"><line x1="20" y1="120" x2="250" y2="120"/><line x1="110" y1="10" x2="110" y2="170"/></g><line x1="40" y1="165" x2="200" y2="15" stroke="#2d70b3" stroke-width="3.5" stroke-linecap="round"/><line x1="40" y1="40" x2="240" y2="140" stroke="#c74440" stroke-width="3.5" stroke-linecap="round"/><circle cx="127.7" cy="83.8" r="6" fill="#111613"/><rect x="138" y="58" width="60" height="26" rx="8" fill="#fff"/><text x="168" y="76" text-anchor="middle" font-size="13" font-weight="650" fill="#111613">(3, 5)</text></svg></a>
          <a class="qb-rt sand" href="#/reading"><div class="qb-rt-t"><b class="k">READING</b><b>Question types and traps</b><span>7 question types, 7 traps, a video for each trap. Name the trap, cross it out.</span></div>
            <div class="qb-traps"><span class="x"><s>It proves that</s><em>Too extreme</em></span><span class="x"><s>The author hates</s><em>Not in text</em></span><span class="ok">The study suggests a possible link.</span></div></a>
          <a class="qb-rt mint" href="#/hardest"><div class="qb-rt-t"><b class="k">HARD</b><b>The hardest questions</b><span>The ones most students miss, with the trap in each explained.</span></div>
            <div class="qb-bars">${[30, 45, 60, 70, 80, 88, 100].map((h, i) => `<i style="height:${h}%" class="${i < 3 ? 'on' : ''}"></i>`).join('')}</div></a>
          <a class="qb-rt paper" href="#/formulas"><div class="qb-rt-t"><b class="k">FORMULAS</b><b>Every formula on one sheet</b><span>The reference sheet plus the ones they don't give you.</span></div>
            <div class="qb-sheet"><i></i><span>A = πr²</span><i></i><span>a² + b² = c²</span><i class="s"></i></div></a>
          <a class="qb-rt ink" href="#/party"><div class="qb-rt-t"><b class="k">ALONE OR WITH FRIENDS</b><b>Study Party</b><span>Beat the clock, or pass the phone around. ${best ? `Your best is <b>${best}</b>.` : 'Set your first score.'}</span></div>
            <div class="qb-race">${[['Best', best, 'mint'], ['Last', lastSpeed, 'fox'], ['To beat', best + 1, 'lilac']].map(([n, v, c]) => `<div><span><span>${n}</span><span>${v}</span></span><span class="qb-track"><i class="${c}" style="width:${Math.min(100, v * 6)}%"></i></span></div>`).join('')}</div></a>
        </div>
      </section>

      <section class="qb-sec">
        <h2 class="qb-h2">ACT. <span>A full practice test and the two lessons that pay off fastest.</span></h2>
        <div class="qb-act">
          <a class="qb-rt blue2 short" href="#/exams"><b class="k">FULL TEST</b><b>ACT practice tests</b><span>Written by StudyFox in the real test's format. Timed and scored.</span><span class="qb-chips"><i>Timed</i><i>Scored</i><i>Every answer explained</i></span></a>
          <a class="qb-rt mint short" href="#/learn/act-english"><b class="k">ENGLISH</b><b>The rules that earn the points</b><span>Sentence boundaries, commas, agreement and concision.</span><span class="qb-chips"><i>${lessons('act-english')} lessons</i><i>Step by step</i></span></a>
          <a class="qb-rt sand short" href="#/learn/act-reading"><b class="k">READING</b><b>Strategies that work under time</b><span>A plan per passage, the question types, and the traps.</span><span class="qb-chips"><i>${lessons('act-reading')} lessons</i><i>Traps</i></span></a>
        </div>
      </section>

      <div class="qb-bank-h">
        <h2 class="qb-h2 big">Question bank</h2>
        <div class="qb-seg" role="group" aria-label="Test">${['SAT', 'ACT'].map((t) => `<button type="button" data-t="${t}" aria-pressed="${st.test === t}">${t}</button>`).join('')}</div>
      </div>
      <div class="qb-chipsrow" role="group" aria-label="Section">${Object.keys(tax).map((k) => `<button type="button" class="qb-chip" data-s="${k}" aria-pressed="${k === st.section}">${SECTIONS[st.test][k]}</button>`).join('')}</div>

      <div class="qb-filters">
        ${menus.map((m) => `<div class="qb-mi"><button type="button" class="qb-mbtn${st.menu === m.id ? ' open' : ''}${!['All', 'Normal'].includes(m.value) ? ' act' : ''}" data-menu="${m.id}" aria-expanded="${st.menu === m.id}"><span>${m.name}:</span> ${m.value} ${uiIcon('chevron-down')}</button>
          ${st.menu === m.id ? `<div class="qb-pop" role="menu"><div class="qb-pop-h">${m.help}</div>${m.items.map((it) => `<button type="button" role="${m.radio ? 'menuitemradio' : 'menuitemcheckbox'}" aria-checked="${it.on}" data-f="${esc(it.k)}" class="${it.on ? 'on' : ''}"><span class="bx${m.radio ? ' r' : ''}">${it.on ? (m.radio ? '•' : '✓') : ''}</span><span class="l">${it.label}</span><span class="c">${it.count}</span></button>`).join('')}</div>` : ''}</div>`).join('')}
        ${filtered ? '<button type="button" class="qb-clear" id="clearF">Clear filters</button>' : ''}
      </div>

      ${W ? `<div class="qb-weak">
        <div class="qb-weak-t">
          <span class="k">${sfIcon('mistakes', 24)} YOUR WEAKEST SKILL RIGHT NOW</span>
          <b class="n">${esc(W.name)}</b>
          <p>You got <b>${W.right} of ${W.tried}</b> right (${percent(W.right, W.tried)}%).${(() => { const byD = { 1: 0, 2: 0, 3: 0 }; W.qs.forEach((e) => { if (status(e) === 'miss') byD[e.difficulty]++; }); const top = [1, 2, 3].sort((a, b) => byD[b] - byD[a])[0]; return byD[top] ? ` Most of your misses (${byD[top]} of ${W.miss}) were ${DN[top].toLowerCase()} questions, so start there.` : ''; })()}</p>
          ${ranked.slice(1, 3).filter((k) => k.right / k.tried < 0.7).length ? `<p class="also">Also worth a look: ${ranked.slice(1, 3).filter((k) => k.right / k.tried < 0.7).map((k) => `<button type="button" data-open="${esc(k.key)}">${esc(k.name)} · ${percent(k.right, k.tried)}%</button>`).join('')}</p>` : ''}
        </div>
        <div class="qb-weak-b"><button type="button" class="go red" data-weak="new">Practice 10 on this skill</button>${W.miss ? `<button type="button" class="go line" data-weak="miss">Redo my ${W.miss} mistake${W.miss === 1 ? '' : 's'}</button>` : ''}</div>
      </div>` : ''}

      <div class="qb-practice">
        <div class="qb-practice-t"><b>${st.sel.size ? `Practice ${st.sel.size} selected skill${st.sel.size > 1 ? 's' : ''}` : 'Practice all topics'}</b><span>${st.sel.size ? '' : `All ${skills.length} skills in ${secName}. `}${pool.length.toLocaleString()} question${pool.length === 1 ? '' : 's'} match your filters${st.order !== 'Normal' ? `, ${st.order.toLowerCase()}` : ''}.</span></div>
        <div class="qb-opts">
          <div class="qb-seg sm" role="group" aria-label="How many">${[5, 10, 20, 30].map((c) => `<button type="button" data-c="${c}" aria-pressed="${st.count === c}">${c}</button>`).join('')}</div>
          <div class="qb-seg sm" role="group" aria-label="Mode">${[['tutor', 'Tutor'], ['timed', 'Timed']].map(([k, v]) => `<button type="button" data-m="${k}" aria-pressed="${st.mode === k}" title="${k === 'tutor' ? 'See each answer and explanation right away' : 'Test-day pacing, answers at the end'}">${v}</button>`).join('')}</div>
        </div>
        ${st.sel.size ? '<button type="button" class="qb-clear" id="clearSel">Clear selection</button>' : ''}
        <button type="button" class="go${pool.length ? '' : ' off'}" id="go" ${pool.length ? '' : 'disabled'}>${pool.length ? 'Start practice' : 'No questions match'}</button>
      </div>

      <div class="qb-th"><span class="t">Topic</span><span class="qb-col">Progress <span class="lg"><i class="r"></i>right</span><span class="lg"><i class="w"></i>wrong</span></span><span class="qb-acc">Accuracy</span></div>
      ${Object.keys(tax[st.section]).map((dom) => `<section class="qb-dom"><h3>${esc(dom)}</h3>
        ${skills.filter((k) => k.dom === dom).map((k) => {
          const on = st.sel.has(k.key), open = st.open === k.key, acc = k.tried >= ENOUGH ? percent(k.right, k.tried) : null;
          const tiles = open ? ordered(k.matches).slice(0, 48) : [];
          return `<div class="qb-skill">
            <div class="qb-skill-r">
              <button type="button" role="checkbox" class="qb-box${on ? ' on' : ''}" aria-checked="${on}" aria-label="Select ${esc(k.name)}" data-sel="${esc(k.key)}">${on ? '✓' : ''}</button>
              <button type="button" class="qb-skill-n" data-open="${esc(k.key)}" aria-expanded="${open}"><span>${esc(k.name)}</span>${W && W.key === k.key ? '<em>${level(W.right, W.tried).label.toUpperCase()}</em>' : ''}${filtered ? `<small>${k.matches.length} match</small>` : ''}<small class="qb-m">${k.tried}/${k.total} done</small></button>
              <div class="qb-col"><span class="qb-prog"><i class="r" style="width:${k.total ? (100 * k.right) / k.total : 0}%"></i><i class="w" style="width:${k.total ? (100 * k.miss) / k.total : 0}%"></i></span><span class="n">${k.tried}/${k.total}</span></div>
              <span class="qb-acc ${level(k.right, k.tried).tone}">${acc == null ? '—' : acc + '%'}</span>
            </div>
            ${open ? `<div class="qb-tiles">
              <div class="qb-legend"><span>Showing ${tiles.length} of ${k.matches.length} matching questions, ${st.order.toLowerCase()} order.</span><span><i class="right"></i>Correct</span><span><i class="miss"></i>Incorrect</span><span><i class="new"></i>Not done</span><span>E / M / H = difficulty</span></div>
              ${tiles.length ? `<div class="qb-grid">${tiles.map((e) => `<button type="button" class="qb-q ${status(e)}" data-no="${e.no}" aria-label="Question ${e.no}, ${DN[e.difficulty]}, ${STATUS[status(e)].toLowerCase()}">${e.no}<span>${DL[e.difficulty]}</span></button>`).join('')}</div>` : '<p>No questions match these filters. Try adding a difficulty or "Not done".</p>'}
              <button type="button" class="qb-mini" data-skill10="${esc(k.key)}">Practice 10 from this skill</button>
            </div>` : ''}
          </div>`;
        }).join('')}
      </section>`).join('')}
    </div>`;
  }

  root.addEventListener('click', (e) => {
    const t = e.target.closest('button,[data-t]');
    if (!t || !root.contains(t)) return;
    const tax = taxonomy(st.test);
    const secName = SECTIONS[st.test][st.section];
    const sec = () => bank(st.test).filter((x) => x.section === st.section);
    if (t.id === 'rand10') {
      const all = bank(st.test), fresh = all.filter((x) => !done[x.id]);
      const pick = rng(newSeed()).shuffle([...(fresh.length ? fresh : all)]).slice(0, 10);
      const bySec = {}; pick.forEach((x) => (bySec[x.section] ||= []).push(x));
      const [s0] = Object.keys(bySec).sort((a, b) => bySec[b].length - bySec[a].length);
      st.section = s0 || st.section;
      return go(pick.filter((x) => x.section === st.section), `${st.test} random 10`);
    }
    if (t.dataset.no) { const ent = bank(st.test)[+t.dataset.no - 1]; return go([ent], `${st.test} question #${ent.no}`); }
    if (t.dataset.t) { st.test = t.dataset.t; st.section = null; st.sel.clear(); st.open = null; st.menu = null; }
    else if (t.dataset.s) { st.section = t.dataset.s; st.sel.clear(); st.open = null; st.menu = null; }
    else if (t.dataset.menu) st.menu = st.menu === t.dataset.menu ? null : t.dataset.menu;
    else if (t.dataset.f) {
      const f = t.dataset.f, k = f.slice(1);
      if (f[0] === 'd') st.diff[k] = !st.diff[k];
      else if (f[0] === 's') st.status[k] = !st.status[k];
      else { st.order = k; st.menu = null; }
    }
    else if (t.id === 'clearF') { st.diff = { 1: true, 2: true, 3: true }; st.status = { new: true, miss: true, right: true }; st.order = 'Normal'; st.menu = null; }
    else if (t.id === 'clearSel') st.sel.clear();
    else if (t.dataset.sel) st.sel.has(t.dataset.sel) ? st.sel.delete(t.dataset.sel) : st.sel.add(t.dataset.sel);
    else if (t.dataset.open) { st.open = st.open === t.dataset.open ? null : t.dataset.open; st.menu = null; }
    else if (t.dataset.c) st.count = +t.dataset.c;
    else if (t.dataset.m) st.mode = t.dataset.m;
    else if (t.dataset.weak || t.dataset.skill10) {
      const key = t.dataset.skill10 || null;
      const skillOf = (x) => `${x.domain}|${x.skill}`;
      let target = key;
      if (!target) {
        const stats = {};
        for (const x of sec()) { const s = status(x); if (s === 'new') continue; const o = (stats[skillOf(x)] ||= { r: 0, t: 0 }); o.t++; if (s === 'right') o.r++; }
        target = Object.entries(stats).filter(([, o]) => o.t >= 8).sort((a, b) => a[1].r / a[1].t - b[1].r / b[1].t)[0]?.[0];
      }
      const qs = sec().filter((x) => skillOf(x) === target);
      const want = t.dataset.weak === 'miss' ? qs.filter((x) => status(x) === 'miss') : qs.filter((x) => status(x) !== 'right');
      return go(spread(want.length ? want : qs, 10), `${target.split('|')[1]} practice`);
    }
    else if (t.id === 'go') {
      const skills = [];
      for (const [dom, sk] of Object.entries(tax[st.section])) for (const name of Object.keys(sk)) skills.push(`${dom}|${name}`);
      const pool = sec().filter((x) => (!st.sel.size || st.sel.has(`${x.domain}|${x.skill}`)) && match(x));
      const pick = st.order === 'Normal' || st.order === 'Random' ? spread(pool, st.count) : ordered(pool).slice(0, st.count);
      return go(pick, `${st.test} ${secName} practice`, { feedback: st.mode === 'tutor', timed: st.mode === 'timed' });
    }
    else return;
    draw();
  });
  document.addEventListener('click', function closeMenus(e) {
    if (!root.isConnected) return document.removeEventListener('click', closeMenus);
    if (st.menu && !e.target.closest('.qb-mi')) { st.menu = null; draw(); }
  });
  draw();
}

// Review set: every miss lands here until you get it right.
export function reviewView(root) {
  const d = store.data();
  const st = { test: d.settings.focus || 'SAT', skill: 'All', fixed: [], open: null };
  const mine = () => Object.entries(d.mistakes).filter(([, m]) => m.test === st.test).sort((a, b) => a[1].ts - b[1].ts);

  function draw() {
    const items = mine();
    const skills = [...new Set(items.map(([, m]) => m.skill))];
    if (!skills.includes(st.skill)) st.skill = 'All';
    const shown = items.filter(([, m]) => st.skill === 'All' || m.skill === st.skill);
    const acc = skillList(d, st.test).filter((s) => s.level.id !== 'none').slice(0, 8);
    const batch = Math.max(1, Math.min(5, items.length));
    root.innerHTML = `
    <div class="rv sf-wrap">
      <div class="rv-head">
        <div class="rv-title">${sfIcon('mistakes', 40)}<h1 class="qb-h1">Review set</h1></div>
        <div class="qb-seg" role="group" aria-label="Test">${['SAT', 'ACT'].map((t) => `<button type="button" data-t="${t}" aria-pressed="${st.test === t}">${t}</button>`).join('')}</div>
      </div>
      <p class="sf-lead">Every question you miss lands here. <b>Fix a few at a time</b> and watch your skills climb.</p>

      ${items.length ? `<div class="rv-hero">
        <div><span class="k">${items.length} to fix</span><b>Practice ${batch} mistake${batch === 1 ? '' : 's'}</b><p>A short round, picked from your <b>oldest misses</b> first. Get one right and it leaves the set.</p></div>
        <button type="button" class="go green lg" id="start">Start</button>
      </div>` : ''}

      <div class="rv-cols">
        <section class="rv-misses" aria-label="Your misses">
          <h2 class="qb-h2">Your misses</h2>
          ${skills.length > 1 ? `<div class="qb-chipsrow" role="group" aria-label="Filter by skill">${['All', ...skills].map((s) => `<button type="button" class="qb-chip" data-skill="${esc(s)}" aria-pressed="${st.skill === s}">${esc(s)}</button>`).join('')}</div>` : ''}
          <div class="rv-list">
            ${shown.map(([id, m], i) => {
              const no = bankNo(id), open = st.open === id;
              return `<div class="rv-row-w">
                <div class="rv-row"><span class="dot"></span><span class="num">${no ? `#${no}` : 'Test'}</span>
                  <span class="sk"><b>${esc(m.skill)}</b><span>${no ? `${st.test} question bank` : `${st.test} practice test`} · ${esc(m.domain || SECTIONS[st.test]?.[m.section] || '')}${DIFF_LABEL[m.difficulty] ? ` · ${DIFF_LABEL[m.difficulty]}` : ''}</span></span>
                  <span class="acts"><button type="button" class="rv-b" data-why="${esc(id)}" aria-expanded="${open}">See why</button><button type="button" class="rv-b" data-retry="${esc(id)}">Retry</button><button type="button" class="rv-b" data-similar="${esc(id)}">Try similar</button><button type="button" class="rv-b gray" data-fix="${esc(id)}">Mark fixed</button></span>
                </div>
                ${open ? `<div class="rv-why" data-body="${esc(id)}"></div>` : ''}
              </div>`;
            }).join('') || `<p class="rv-empty">Nothing left to fix here. <b>Nice work.</b>${items.length ? '' : ' <a href="#/practice">Practice questions</a>'}</p>`}
          </div>
          ${st.fixed.length ? `<div class="rv-undo"><span>${st.fixed.length} marked fixed.</span><button type="button" id="undo">Undo</button></div>` : ''}
        </section>
        <section class="rv-acc" aria-label="Accuracy by skill">
          <h2 class="qb-h2">Accuracy by skill</h2>
          <div class="rv-acc-box">
            ${acc.length ? acc.map((k) => `<div class="rv-a"><div><span>${esc(k.skill)}</span><b>${k.p}%</b></div><span class="qb-track light"><i class="${k.level.tone}" style="width:${k.p}%"></i></span></div>`).join('') : '<p class="rv-empty">Answer a few questions in a skill and its accuracy shows up here.</p>'}
            <p class="rv-note">Your last 10 answers on each skill, once you have 5. Green (Good) is 80% and up, yellow (Shaky) 60 to 79%, red (Weak) under 60%. <a href="#/progress">See all your progress</a></p>
          </div>
        </section>
      </div>
    </div>`;
    if (st.open) {
      const body = root.querySelector('.rv-why');
      const q = regen(st.open);
      if (body) body.innerHTML = q ? reviewHTML(q, null, { showTags: false }) : '<p>This question could not be loaded.</p>';
    }
  }
  root.addEventListener('click', (e) => {
    const t = e.target.closest('button');
    if (!t || !root.contains(t)) return;
    if (t.dataset.t) { st.test = t.dataset.t; st.skill = 'All'; st.open = null; }
    else if (t.dataset.skill) st.skill = t.dataset.skill;
    else if (t.dataset.why) st.open = st.open === t.dataset.why ? null : t.dataset.why;
    else if (t.dataset.fix) { st.fixed.push([t.dataset.fix, d.mistakes[t.dataset.fix]]); delete d.mistakes[t.dataset.fix]; store.save(); }
    else if (t.id === 'undo') { const [id, m] = st.fixed.pop(); d.mistakes[id] = m; store.save(); }
    else if (t.dataset.retry) { const q = regen(t.dataset.retry); const m = d.mistakes[t.dataset.retry]; if (!q) return toast('This question could not be loaded.'); return launchPractice({ test: st.test, section: m?.section || 'mixed', questions: [q], title: 'Mistake retry', feedback: true }); }
    else if (t.dataset.similar) {
      // A new question of the same kind. The original stays in the set until it's answered right or marked fixed.
      const q = regen(t.dataset.similar), n = q && similar(q, new Set(Object.keys(d.mistakes)));
      if (!n) return toast('No similar question for this one yet.');
      return launchPractice({ test: st.test, section: n.section, questions: [n], title: 'Similar question', feedback: true });
    }
    else if (t.id === 'start') {
      const ids = mine().slice(0, 5).map(([id]) => id);
      const qs = ids.map(regen).filter(Boolean);
      return launchPractice({ test: st.test, section: d.mistakes[ids[0]]?.section || 'mixed', questions: qs, title: 'Review set', feedback: true });
    }
    else return;
    draw();
  });
  draw();
}

