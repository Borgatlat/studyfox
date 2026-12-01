// Signed-in Home (canvas: Home, HomePhone). Everything the old dashboard showed is still here: the
// continue card, streak, what to do today, study tools, your classes and decks, then scores, skill
// mastery, the question of the day, news and recent activity further down.
import { esc, timeAgo, toast } from '../util.js';
import { store, today } from '../store.js';
import { taxonomy, SECTIONS, keysFor } from '../gen/index.js';
import { launchPractice } from './practice.js';
import { hasInProgress, discardInProgress } from './runner.js';
import { qotdRaceWidget } from './qotd-card.js';
import { confirmBox } from '../tools.js';
import { COURSES } from '../content/courses.js';
import { BUILTIN_DECKS } from '../content/decks.js';
import { newsWidget } from './news.js';
import { cloudEnabled, cloudSignOut } from '../cloud.js';
import { reviewCardHTML, reviewBannerHTML, wireReview } from '../review.js';
import { classesBar } from '../studying.js';
import { sfIcon, uiIcon } from '../ui/icon.js';
import { courseIcon, icon } from '../ui/icon-map.js';
import { data } from '../data/index.js';
import { INVITE_GOAL } from '../ui/shell.js';

const pct = (s) => (s && s.t ? Math.round((100 * s.c) / s.t) : null);
const tone = (p) => (p == null ? '' : p >= 75 ? 'good' : p >= 60 ? 'mid' : 'low');
const check = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2 L5 8.6 L9.5 3.6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const shortTitle = (t) => t.replace(/^AP /, 'AP ');

// Courses with at least one lesson done, most recent first, with the next lesson to open.
function myCourses(learned) {
  const last = {};
  for (const [k, t] of Object.entries(learned)) { const id = k.split('/')[0]; last[id] = Math.max(last[id] || 0, t); }
  return Object.keys(last).sort((a, b) => last[b] - last[a]).map((id) => {
    const c = COURSES.find((x) => x.id === id);
    if (!c) return null;
    const done = c.lessons.filter((l) => learned[`${c.id}/${l.id}`]).length;
    const i = c.lessons.findIndex((l) => !learned[`${c.id}/${l.id}`]);
    const next = i >= 0 ? c.lessons[i] : null;
    return { c, done, next, nextNum: i + 1, href: next ? `#/learn/${c.id}/${next.id}` : `#/learn/${c.id}`, when: last[id] };
  }).filter(Boolean);
}

function recentSets(d) {
  const seen = (s) => d.setProgress[s.id]?.last || s.updated || 0;
  return [...d.sets, ...BUILTIN_DECKS.filter((s) => d.setProgress[s.id]?.last)].sort((a, b) => seen(b) - seen(a));
}

const SECTION_NAMES = { rw: 'Reading and Writing', math: 'Math', english: 'English', reading: 'Reading', science: 'Science' };

function sparkline(points, lo, hi) {
  if (points.length < 2) return '';
  const W = 300, H = 92;
  const xs = (i) => 4 + (i * (W - 8)) / (points.length - 1);
  const ys = (v) => H - 8 - ((v - lo) / (hi - lo || 1)) * (H - 16);
  const line = points.map((v, i) => `${i ? 'L' : 'M'}${xs(i).toFixed(1)} ${ys(v).toFixed(1)}`).join(' ');
  return `<svg class="hd-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="M0 ${H - 1}H${W}" class="base"/><path d="${line} L${xs(points.length - 1)} ${H - 1} L4 ${H - 1}Z" class="area"/><path d="${line}" class="line"/></svg>`;
}

export function dashboardView(root) {
  const d = store.data();
  const u = store.user();
  const first = u ? esc(u.name.split(' ')[0]) : '';
  const focus = d.settings.focus || 'SAT';
  const tax = taxonomy(focus);
  const exams = d.attempts.filter((a) => a.kind === 'exam' && a.test === focus && a.headlineLabel?.match(/Total|Composite/));
  const latest = exams[0];
  const totals = Object.values(d.stats).reduce((a, s) => ({ c: a.c + s.c, t: a.t + s.t }), { c: 0, t: 0 });
  const streak = store.streak();
  const days = d.settings.testDate ? Math.ceil((new Date(d.settings.testDate + 'T08:00') - Date.now()) / 86400000) : null;
  const mistakes = Object.values(d.mistakes).filter((m) => m.test === focus).length;
  const weak = Object.entries(d.skillStats)
    .filter(([k, s]) => k.startsWith(focus + '|') && s.t >= 3)
    .map(([k, s]) => ({ sec: k.split('|')[1], skill: k.split('|')[2], p: pct(s), t: s.t }))
    .sort((a, b) => a.p - b.p).slice(0, 3);
  const courses = myCourses(d.learned || {});
  const lc = courses[0];
  const sets = recentSets(d);
  const friends = Math.min(data.unlockProgress().friends || 0, INVITE_GOAL);

  // The week, Monday first, ending today.
  const week = [...Array(7)].map((_, i) => {
    const dt = new Date(); dt.setDate(dt.getDate() - (6 - i));
    const k = dt.toISOString().slice(0, 10);
    return { done: (d.activity[k] || 0) > 0, today: i === 6, lbl: i === 6 ? 'Today' : dt.toLocaleDateString(undefined, { weekday: 'narrow' }) };
  });
  const didToday = (d.activity[today()] || 0) > 0;

  // The big dark card: a test in progress wins, then the course you were in, then a first course.
  const cont = hasInProgress()
    ? { kicker: 'You have a test in progress', title: esc(d.inProgress.title), sub: 'Your answers are saved. Pick up where you stopped.', href: '#/test', cta: 'Resume', discard: true }
    : lc && lc.next
      ? { kicker: 'Pick up where you left off', title: `${esc(lc.c.title)}, Lesson ${lc.nextNum}`, sub: `${esc(lc.next.title)}. About ${lc.next.mins || 10} min.`, href: lc.href, cta: 'Continue', done: lc.done, of: lc.c.lessons.length, ic: courseIcon(lc.c) }
      : lc
        ? { kicker: 'Course finished', title: esc(lc.c.title), sub: `All ${lc.c.lessons.length} lessons done. Pick your next class.`, href: '#/learn', cta: 'Find a course', done: lc.done, of: lc.c.lessons.length, ic: courseIcon(lc.c) }
        : { kicker: 'Your first lesson', title: 'Start a course', sub: 'Pick any class. Lessons take about 10 minutes.', href: '#/learn', cta: 'Browse courses' };

  // Today: the few things most worth doing, with rough times.
  const tasks = [];
  if (lc && lc.next) tasks.push({ title: `Lesson: ${esc(lc.next.title)}`, tag: esc(lc.c.title), t: 'course', min: lc.next.mins || 10, href: lc.href });
  if (mistakes) tasks.push({ title: `Fix ${Math.min(5, mistakes)} of your ${mistakes} ${focus} mistake${mistakes === 1 ? '' : 's'}`, tag: `${focus} review`, t: 'test', min: 2 * Math.min(5, mistakes), href: '#/review' });
  if (weak[0]) tasks.push({ title: `10 questions on ${esc(weak[0].skill)}`, tag: `${focus} ${SECTION_NAMES[weak[0].sec] || ''}`.trim(), t: 'test', min: 12, drill: weak[0] });
  if (sets[0]) tasks.push({ title: `Study ${esc(sets[0].title)}`, tag: 'Flashcards', t: 'deck', min: 5, href: `#/flashcards/${encodeURIComponent(sets[0].id)}` });
  tasks.push({ title: `${focus} practice test, one module`, tag: `${focus} practice`, t: 'test', min: 32, href: '#/exams' });
  if (!lc) tasks.unshift({ title: 'Pick a course and do lesson 1', tag: 'Courses', t: 'course', min: 10, href: '#/learn' });
  const todayList = tasks.slice(0, 5);
  const todayMin = todayList.reduce((a, t) => a + t.min, 0);

  const taskRow = (t, i) => {
    const attrs = t.drill ? `button type="button" data-sec="${t.drill.sec}" data-skill="${esc(t.drill.skill)}"` : `a href="${t.href}"`;
    const tag = t.drill ? 'button' : 'a';
    return `<${attrs} class="hd-task">
      <span class="hd-box" aria-hidden="true"></span>
      <span class="hd-task-t"><b>${t.title}</b><span class="hd-meta"><span class="hd-dot ${t.t}"></span>${t.tag}<span aria-hidden="true">·</span>${t.min} min</span></span>
      <span class="hd-mini${i === 0 ? ' on' : ''}">Start</span></${tag}>`;
  };

  // Your classes and decks
  const rows = [
    ...courses.map((x) => ({ name: esc(x.c.title), tag: x.c.subject === 'AP' || /^AP /.test(x.c.title) ? 'AP' : 'Course', meta: x.next ? `Next: ${esc(x.next.title)}` : 'Finished', p: Math.round((100 * x.done) / x.c.lessons.length), href: x.href })),
    ...sets.slice(0, 4).map((s) => {
      const known = d.setProgress[s.id]?.session?.known?.length || 0;
      return { name: esc(s.title), tag: 'Deck', meta: `You know ${known} of ${s.cards.length} cards`, p: s.cards.length ? Math.round((100 * known) / s.cards.length) : 0, href: `#/flashcards/${encodeURIComponent(s.id)}` };
    }),
  ];

  const best = {};
  for (const t of d.attempts.filter((a) => a.kind === 'exam' && a.test === focus && a.sections)) for (const [k, v] of Object.entries(t.sections)) best[k] = Math.max(best[k] || 0, v.score);
  const acc = totals.t ? Math.round((100 * totals.c) / totals.t) : null;
  // Speed card: real runs only (best ever, last run, and the score to beat next).
  const speedRuns = d.speed?.runs || [];
  const bestSpeed = Math.max(0, ...Object.values(d.speed?.best || {}));
  const lastSpeed = speedRuns[0]?.score || 0;
  const speedRows = [['Best', 'B', bestSpeed, 'fox'], ['Last run', 'L', lastSpeed, 'mint'], ['To beat', 'N', bestSpeed + 1, 'lilac']];
  const scorePts = exams.slice(0, 10).reverse().map((a) => a.headline);

  root.innerHTML = `
  <div class="hd sf-wrap">
    <div class="hd-head">
      <h1 class="hd-h1">Welcome back${first ? `, ${first}` : ''}.</h1>
      <div class="hd-count">
        ${days != null && days >= 0 ? `<b>${focus} in ${days === 0 ? 'less than a day' : `${days} day${days === 1 ? '' : 's'}`}.</b><a href="#/settings">Change the date ›</a>`
          : `<b>No test date yet.</b><a href="#/settings">Set your test date ›</a>`}
      </div>
    </div>
    ${classesBar('dash')}
    ${u && !u.cloud && cloudEnabled ? `<div class="hd-note"><span>${sfIcon('profile', 24)} Your progress is saved on this device only. Sign in again to back it up and sync it everywhere.</span><button class="go sm" id="moveCloud" type="button">Back up my progress</button></div>` : ''}
    ${reviewBannerHTML()}

    <div class="hd-top">
      <a class="hd-cont" href="${cont.href}">
        <div class="hd-cont-t">
          <span class="hd-kick">${cont.kicker}</span>
          <span><span class="hd-cont-h">${cont.title}</span><span class="hd-cont-s">${cont.sub}</span></span>
          ${cont.of ? `<span class="hd-cont-bar"><span class="hd-bar"><i style="width:${(100 * cont.done) / cont.of}%"></i></span><span class="hd-cont-n">${cont.done} of ${cont.of} lessons done</span></span>` : ''}
          <span class="hd-cta">${cont.cta}</span>
        </div>
        ${cont.ic ? `<span class="hd-cont-ic">${icon(cont.ic, { size: 64 })}</span>` : `<span class="hd-cont-ic">${sfIcon('courses', 64)}</span>`}
      </a>
      <div class="hd-streak">
        <div class="hd-streak-n"><b>${streak}</b><span>day${streak === 1 ? '' : 's'} in a row</span></div>
        <p>${didToday ? `You studied today. Come back tomorrow to make it ${streak + 1}.` : streak ? `Do one thing today to make it ${streak + 1}.` : 'Answer one question today to start a streak.'}</p>
        <div class="hd-week">${week.map((w) => `<span class="hd-day${w.done ? ' done' : ''}${w.today ? ' today' : ''}"><i>${w.done ? check : ''}</i>${w.lbl}</span>`).join('')}</div>
      </div>
    </div>
    ${cont.discard ? '<p class="hd-discard"><button type="button" id="discard">Discard the test in progress</button></p>' : ''}

    <section class="hd-sec">
      <div class="hd-sec-h"><h2>Today <span>${todayList.length} things, about ${todayMin} minutes</span></h2><span class="hd-sec-links"><a href="#/ask">${sfIcon('tutor', 24)} Ask your fox ›</a><a href="#/focus">${sfIcon('focus', 24)} Focus session ›</a><a href="#/practice">Build your own set ›</a></span></div>
      <div class="hd-list">${todayList.map(taskRow).join('')}</div>
    </section>

    <section class="hd-sec">
      <h2>Study tools</h2>
      <div class="hd-tools">
        <a class="hd-tool paper" href="#/exams">
          <div class="hd-tool-art">
            <div class="hd-sheet"><i></i><span>7. x² − 5x + 6 = 0</span><i></i><i class="s"></i><span>8. 2x + 3 &lt; 11</span><i></i></div>
            <div class="hd-qcard"><b>${focus === 'SAT' ? 'Module 1, Math' : 'ACT Math'}</b><span class="m">${focus === 'SAT' ? '22 questions · 35 min' : '45 questions · 50 min'}</span><span class="opt">A&nbsp;&nbsp;Timed like test day</span><span class="opt">B&nbsp;&nbsp;Scored when you finish</span></div>
          </div>
          <div class="hd-tool-f"><span><b>Practice tests</b><span>Full ${focus} tests, timed and scored, with every answer explained.</span></span><em>Start →</em></div>
        </a>
        <a class="hd-tool mint" href="#/review">
          <div class="hd-tool-art pad">
            <div class="hd-big">${latest ? `<b>${latest.headline}</b><span>latest ${focus}</span>` : acc != null ? `<b>${acc}%</b><span>right so far</span>` : `<b>0</b><span>questions yet</span>`}</div>
            ${sparkline(scorePts.length > 1 ? scorePts : [], focus === 'SAT' ? 400 : 1, focus === 'SAT' ? 1600 : 36) || '<div class="hd-spark-empty"></div>'}
            <div class="hd-skills">${weak.length ? weak.map((w) => `<div><span>${esc(w.skill)}</span><span class="hd-bar sm"><i class="${tone(w.p)}" style="width:${w.p}%"></i></span><span>${w.p}%</span></div>`).join('') : '<p>Answer a few questions and your weakest skills show up here.</p>'}</div>
          </div>
          <div class="hd-tool-f"><span><b>Your progress</b><span>${weak.length ? `These ${weak.length} skill${weak.length === 1 ? ' is' : 's are'} costing you the most points.` : 'Every question you miss is saved to review.'}</span></span><em>Review →</em></div>
        </a>
        <a class="hd-tool ink" href="#/speed">
          <div class="hd-tool-art pad">
            <div class="hd-race-h"><span>Beat the clock</span><span class="t">${speedRuns.length} run${speedRuns.length === 1 ? '' : 's'}</span></div>
            ${speedRows.map(([n, ini, pts, c]) => `<div class="hd-racer"><span class="av ${c}">${ini}</span><span class="r"><span><span>${n}</span><span>${pts}</span></span><span class="hd-bar dark"><i class="${c}" style="width:${Math.min(100, pts * 8)}%"></i></span></span></div>`).join('')}
          </div>
          <div class="hd-tool-f"><span><b>Speed rounds</b><span>Answer as many as you can before time runs out.</span></span><em>Play →</em></div>
        </a>
        <a class="hd-tool cream" href="#/flashcards">
          <div class="hd-tool-art">
            <div class="hd-fc back"></div><div class="hd-fc"><span>Mitochondria</span><small>Tap to flip</small></div>
          </div>
          <div class="hd-tool-f"><span><b>Flashcards</b><span>Paste your notes and they turn into cards.</span></span><em>Study →</em></div>
        </a>
      </div>
    </section>

    <a class="hd-invite" href="#/" id="hdInvite">
      <span class="hd-dots">${[0, 1, 2].map((i) => `<i class="${i < friends ? 'on' : ''}"></i>`).join('')}</span>
      <span class="hd-invite-t"><b>${friends >= INVITE_GOAL ? 'You unlocked every invite reward.' : `${INVITE_GOAL - friends} more friend${INVITE_GOAL - friends === 1 ? '' : 's'} to unlock the next fox item.`}</b> <span>${friends} of ${INVITE_GOAL} joined.</span></span>
      <em>Invite ›</em>
    </a>

    <section class="hd-sec">
      <h2>Your classes and decks</h2>
      ${rows.length ? `<div class="hd-rows">${rows.map((r) => `<a class="hd-row" href="${r.href}"><span class="hd-row-t"><b>${r.name}</b><span>${r.tag} · ${r.meta}</span></span><span class="hd-row-p"><span class="hd-bar sm"><i style="width:${r.p}%"></i></span><span>${r.p}%</span></span></a>`).join('')}</div>`
        : `<p class="hd-empty">Finish a lesson or study a deck and it shows up here. <a href="#/learn">Browse courses</a></p>`}
    </section>

    <section class="hd-sec">
      <div class="hd-sec-h"><h2>${focus} prep</h2><div class="seg" id="focusSeg"><button data-f="SAT" class="${focus === 'SAT' ? 'on' : ''}">SAT</button><button data-f="ACT" class="${focus === 'ACT' ? 'on' : ''}">ACT</button></div></div>
      <div class="hd-two">
        <div class="hd-card">
          <h3>Best scores</h3>
          ${Object.keys(best).length ? `<div class="hd-best">${Object.keys(SECTION_NAMES).filter((k) => best[k]).map((k) => `<div><b>${best[k]}</b><span>${SECTION_NAMES[k]}</span></div>`).join('')}</div>` : '<p class="hd-muted">Take a practice test and your best section scores are saved here.</p>'}
          <p class="hd-muted">${totals.t.toLocaleString()} questions answered${acc != null ? `, ${acc}% right` : ''}. Target ${d.settings.target[focus]}.</p>
          <a class="hd-link" href="#/exams">All practice tests ›</a>
        </div>
        <div class="hd-card"><h3>Question of the day</h3><div id="qotd"></div></div>
      </div>
      <details class="hd-card hd-mastery">
        <summary><h3>Skill mastery</h3><span class="hd-muted">Every ${focus} skill area</span>${uiIcon('chevron-down')}</summary>
        ${Object.entries(tax).map(([sec, doms]) => `<h4>${SECTIONS[focus][sec]}</h4>${Object.keys(doms).map((dom) => {
          const s = d.stats[`${focus}|${sec}|${dom}`]; const p = pct(s);
          return `<div class="hd-m"><span class="hd-m-t"><span>${esc(dom)}</span><span class="hd-muted">${p == null ? 'Not started' : `${p}% · ${s.t} answered`}</span></span><span class="hd-bar sm"><i class="${tone(p)}" style="width:${p ?? 0}%"></i></span><button class="hd-mini" type="button" data-sec="${sec}" data-dom="${esc(dom)}">Practice</button></div>`;
        }).join('')}`).join('')}
      </details>
    </section>

    <section class="hd-sec">
      <h2>Recent activity</h2>
      ${d.attempts.length ? `<div class="hd-rows">${d.attempts.slice(0, 6).map((a) => `<a class="hd-row" href="#/results/${a.id}"><span class="hd-row-t"><b>${esc(a.title)}</b><span>${timeAgo(a.date)}</span></span><span class="hd-score">${a.kind === 'exam' ? a.headline : `${a.correct}/${a.total}`}</span></a>`).join('')}</div>`
        : '<p class="hd-empty">No sessions yet. Your practice sets and tests show up here.</p>'}
    </section>

    <div class="hd-two hd-sec">
      <div id="newsSlot"></div>
      ${reviewCardHTML()}
    </div>
    ${u ? `<div class="hd-signout"><span>Signed in as ${esc(u.email || u.name)}</span><button class="go" id="dashLogout" type="button">${uiIcon('log-out')} Sign out</button></div>` : ''}
  </div>`;

  qotdRaceWidget(root.querySelector('#qotd'));
  wireReview(root);
  newsWidget(root.querySelector('#newsSlot'));
  root.querySelector('#hdInvite').addEventListener('click', (e) => { const b = document.getElementById('inviteBtn'); if (b) { e.preventDefault(); b.click(); } });
  root.querySelector('#dashLogout')?.addEventListener('click', async () => { if (u?.cloud) await cloudSignOut(); store.logout(); location.hash = '#/'; });
  root.querySelector('#moveCloud')?.addEventListener('click', () => { const em = u.email; store.logout(); location.hash = '#/login'; setTimeout(() => { const f = document.querySelector('[name=email]'); if (f) f.value = em; }, 50); });
  root.querySelector('#focusSeg').onclick = (e) => { const f = e.target.dataset.f; if (f) { d.settings.focus = f; store.save(); dashboardView(root); } };
  root.querySelector('#discard')?.addEventListener('click', async () => { if (await confirmBox('Discard your in-progress test? Your answers will be lost.', { ok: 'Discard', danger: true })) { discardInProgress(); dashboardView(root); } });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sec]');
    if (!b) return;
    e.preventDefault();
    const sec = b.dataset.sec;
    const keys = b.dataset.skill ? keysFor(focus, sec, null, [b.dataset.skill]) : keysFor(focus, sec, [b.dataset.dom]);
    if (!keys.length) return toast('No questions for that skill yet.');
    launchPractice({ test: focus, section: sec, keys, count: 10, difficulty: 'mixed', title: `${b.dataset.skill || b.dataset.dom} drill` });
  });
}
