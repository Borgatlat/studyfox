// Your progress (canvas: Progress, ProgressAll, ProgressWeek, ProgressPhysics). Where the student started, where they are,
// what's weak, how long they studied and what to do next. Everything comes from saved work: scores only from full practice
// tests, skills from js/skills.js, study time from focus sessions. Nothing is estimated.
import { esc, toast } from '../util.js';
import { store } from '../store.js';
import { keysFor, SECTIONS } from '../gen/index.js';
import { COURSES } from '../content/courses.js';
import { daysUntil, fmtExamDate, mainExamDate } from '../content/ap-exam-dates.js';
import { myStudying } from '../studying.js';
import { nextIn } from '../next-lesson.js';
import { dayKey } from '../days.js';
import { KEEP, percent, scoreStory, skillList, testScores } from '../skills.js';
import { launchPractice } from './practice.js';
import { sfIcon } from '../ui/icon.js';

const DAY = 864e5;
const RANGES = [['week', 'Week'], ['month', 'Month'], ['all', 'Since you started']];
const FILTERS = [['all', 'All'], ['weak', 'Weak'], ['up', 'Improving'], ['down', 'Slipping']];
const SHOW = 10;
const date = (ts) => new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const dateY = (ts) => new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
const hm = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`);
const some = (n, w) => `${n.toLocaleString()} ${w}${n === 1 ? '' : 's'}`;
const seg = (list, cur, attr, label) => `<div class="prg-seg" role="group" aria-label="${label}">${list.map(([k, t]) => `<button type="button" data-${attr}="${esc(k)}" aria-pressed="${k === cur}">${esc(t)}</button>`).join('')}</div>`;
// Local midnight, n days ago (n = 0 is today).
const midnight = (n) => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - n).getTime(); };

export function progressView(root) {
  const d = store.data();
  // SAT and ACT, plus the AP classes they picked or have answered questions in.
  const ap = [...new Set([...myStudying(), ...Object.values(d.ap || {}).map((x) => x.cid)])].map((id) => COURSES.find((c) => c.id === id && c.ap)).filter(Boolean);
  const subjects = [['SAT', 'SAT'], ['ACT', 'ACT'], ...ap.map((c) => [c.id, c.title])];
  const study = myStudying();
  const st = { subject: study.length && !study.includes('SAT') && !study.includes('ACT') && ap[0] ? ap[0].id : d.settings.focus || 'SAT', range: 'month', filter: 'all', all: false };

  const from = () => (st.range === 'week' ? midnight(6) : st.range === 'month' ? midnight(30) : 0);
  const rangeWord = () => ({ week: 'in the last 7 days', month: 'in the last 31 days', all: 'since you started' }[st.range]);

  // ---------- Start, now, goal ----------
  function scoreCards(test) {
    const goal = d.settings.target?.[test] || 0, story = scoreStory(testScores(d, test), from(), goal);
    const { start, now, change, left } = story;
    const days = d.settings.testDate ? daysUntil(d.settings.testDate) : null;
    const when = days != null && days >= 0 && test === (d.settings.focus || 'SAT') ? `${test} on ${new Date(`${d.settings.testDate}T12:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}` : `Your ${test} target`;
    const pct = start && goal > start.score ? Math.max(0, Math.min(100, Math.round((100 * (now.score - start.score)) / (goal - start.score)))) : now && goal && now.score >= goal ? 100 : 0;
    return `<section class="prg-cards" aria-label="Where you started and where you are">
      <div class="prg-c"><span class="k">WHERE YOU STARTED</span><b>${start ? start.score : 'No score yet'}</b><span>${start ? `${esc(start.title)}, ${dateY(start.ts)}` : `Your first full ${test} practice test sets this.`}</span></div>
      <div class="prg-c now"><span class="k">WHERE YOU ARE NOW</span><b>${now ? now.score : 'No score yet'}${change ? `<em>${change > 0 ? '+' : '−'}${Math.abs(change)}</em>` : ''}</b><span>${!now ? 'Scores only come from full practice tests.' : change == null ? (testScores(d, test).length > 1 ? `No new test ${rangeWord()}.` : 'One test so far. The next one shows your change.') : `${esc(now.title)}, ${dateY(now.ts)}`}</span></div>
      <div class="prg-c prg-tgt"><span class="k">YOUR GOAL</span><b>${goal || 'Not set'}</b><span>${esc(when)}. <a href="#/settings">Change</a></span>
        ${now && goal ? `<span class="prg-gbar"><i style="width:${pct}%"></i></span><span class="l">${left ? `${left} points to go` : 'You reached your goal.'}</span>` : ''}</div>
    </section>
    ${story.points.length > 1 ? chart(test, story) : `<section class="prg-box prg-empty"><h2>${test} scores over time</h2><p>${now ? 'Take one more full practice test and your line starts here.' : 'No full practice tests yet. Take one to see where you stand.'}</p><a class="go" href="#/exams">See practice tests</a></section>`}`;
  }
  function chart(test, { points, start, now, change, goal }) {
    const [LO, HI, step] = test === 'SAT' ? [400, 1600, 100] : [1, 36, 2];
    const vals = [...points.map((p) => p.score), ...(goal ? [goal] : [])];
    const lo = Math.max(LO, Math.floor(Math.min(...vals) / step) * step - step), hi = Math.min(HI, Math.ceil(Math.max(...vals) / step) * step + step);
    const W = innerWidth < 560 ? 400 : 1000, x0 = W === 400 ? 42 : 70, x1 = W === 400 ? 396 : 970, // narrower on phones, so the text stays readable
       t0 = start.ts, span = Math.max(1, now.ts - t0);
    const X = (t) => x0 + 20 + ((t - t0) / span) * (x1 - x0 - 40), Y = (v) => 215 - ((v - lo) / (hi - lo)) * 185;
    const line = points.map((p, i) => `${i ? 'L' : 'M'}${X(p.ts).toFixed(1)} ${Y(p.score).toFixed(1)}`).join(' ');
    const ticks = []; const every = Math.ceil((hi - lo) / step / 5) * step;
    for (let v = lo; v <= hi; v += every) ticks.push(v);
    return `<section class="prg-box" aria-label="Over time"><div class="prg-h"><h2>${test} scores over time</h2><span>${change > 0 ? `Up ${change}` : change < 0 ? `Down ${-change}` : 'No change'} since ${date(start.ts)}</span></div>
      <svg class="prg-chart" viewBox="0 0 ${W} 250" role="img" aria-label="${test} practice test scores from ${start.score} on ${dateY(start.ts)} to ${now.score} on ${dateY(now.ts)}${goal ? `. Goal ${goal}` : ''}.">
        ${ticks.map((v) => `<path class="grid" d="M${x0} ${Y(v).toFixed(1)}H${x1}"/><text x="${x0 - 8}" y="${(Y(v) + 4).toFixed(1)}" text-anchor="end">${v}</text>`).join('')}
        ${goal ? `<path class="prg-gl" d="M${x0} ${Y(goal).toFixed(1)}H${x1}"/><text class="prg-gt" x="${x1}" y="${(Y(goal) - 8).toFixed(1)}" text-anchor="end">Goal ${goal}</text>` : ''}
        <path class="area" d="${line} L${X(now.ts).toFixed(1)} 215 L${X(t0).toFixed(1)} 215 Z"/><path class="line" d="${line}"/>
        ${points.map((p, i) => `<circle cx="${X(p.ts).toFixed(1)}" cy="${Y(p.score).toFixed(1)}" r="${!i || i === points.length - 1 ? 7 : 5}"><title>${esc(p.title)}: ${p.score}, ${dateY(p.ts)}</title></circle>`).join('')}
        <text class="pt" x="${X(t0)}" y="${(Y(start.score) + 26).toFixed(1)}" text-anchor="start">${start.score}</text><text class="pt" x="${X(now.ts)}" y="${(Y(now.score) + 26).toFixed(1)}" text-anchor="end">${now.score}</text>
        <text x="${X(t0)}" y="244" text-anchor="start">${date(t0)}</text><text x="${X(now.ts)}" y="244" text-anchor="end">${date(now.ts)}</text>
      </svg><p class="prg-n">Each dot is a full practice test. The straight lines only connect them.</p></section>`;
  }
  // AP classes have no practice-test score here, so they show lessons, questions and the exam date.
  function apCards(c) {
    const done = c.lessons.filter((l) => d.learned[`${c.id}/${l.id}`]).length, ans = Object.values(d.ap || {}).filter((x) => x.cid === c.id), right = ans.filter((x) => x.c).length;
    const ex = mainExamDate(c.id), n = ex ? daysUntil(ex) : null;
    return `<section class="prg-cards" aria-label="Where you are">
      <div class="prg-c"><span class="k">LESSONS DONE</span><b>${done} of ${c.lessons.length}</b><span><a href="#/learn/${c.id}">Open the course</a></span></div>
      <div class="prg-c now"><span class="k">QUESTIONS RIGHT</span><b>${ans.length ? `${right} of ${ans.length}` : 'None yet'}</b><span>${ans.length ? 'Your latest try on each question.' : 'Answer a few and they count here.'}</span></div>
      <div class="prg-c prg-tgt"><span class="k">EXAM DATE</span><b>${ex ? fmtExamDate(ex, { month: 'short', day: 'numeric' }) : 'Not listed'}</b><span>${ex ? `${n === 0 ? 'That’s today.' : `${some(n, 'day')} away.`} We don’t predict AP scores.` : 'We don’t predict AP scores.'}</span></div>
    </section>`;
  }

  // ---------- This period ----------
  function stats(c) {
    const f = from();
    let n = 0, right = 0, what;
    if (c) {
      for (const x of Object.values(d.ap || {})) if (x.cid === c.id && x.ts >= f) { n++; right += x.c ? 1 : 0; }
      what = `${c.title} questions`;
    } else {
      // Skipped questions in a practice set aren't counted. A test counts every question, like a real one.
      for (const a of d.attempts) if (a.test === st.subject && a.date >= f) { n += a.kind === 'exam' ? a.total || 0 : (a.modules || []).flatMap((m) => m.answers || []).filter((x) => x != null && x !== '').length; right += a.correct || 0; }
      what = 'In practice sets and tests';
    }
    const logs = (d.focusLog || []).filter((x) => x.ts >= f), mins = logs.reduce((s, x) => s + Math.max(0, x.mins - (x.away || 0)), 0);
    const days = Object.keys(d.activity).filter((k) => d.activity[k] > 0 && (!f || k >= dayKey(new Date(f)))).length;
    const full = logs.length === 60 ? 'Your last 60 sessions' : some(logs.length, 'session');
    return `<section class="prg-stats" aria-label="This period">${[
      ['Questions answered', n.toLocaleString(), what], ['Right', n ? `${percent(right, n)}%` : '—', n ? `${right.toLocaleString()} of ${n.toLocaleString()}` : `Nothing ${rangeWord()}`],
      ['Focus time', hm(mins), `${full}, all subjects`], ['Days you studied', days, st.range === 'all' ? 'All subjects' : `of the last ${st.range === 'week' ? 7 : 31}, all subjects`],
    ].map(([k, v, s]) => `<div><span>${k}</span><b>${v}</b><small>${esc(s)}</small></div>`).join('')}</section>`;
  }

  // ---------- Skills ----------
  function skills(c) {
    const prefix = c ? `AP|${c.id}` : st.subject, list = skillList(d, prefix);
    const ok = { all: () => true, weak: (s) => s.level.id === 'weak', up: (s) => s.change?.diff > 0, down: (s) => s.change?.diff < 0 }[st.filter];
    const shown = list.filter(ok), weak = list.filter((s) => s.level.id === 'weak');
    const word = c ? 'units' : 'skills';
    const older = c ? Object.values(d.ap || {}).some((x) => x.cid === c.id) && !list.length : false;
    const row = (s) => {
      const ch = s.change, none = s.level.id === 'none';
      const what = none ? `${s.c} of ${s.t} right so far` : ch ? `${ch.before} of 5, then ${ch.now} of 5` : s.recent ? `${s.c} of your last ${s.t} right` : `${s.c} of ${s.t} right, all answers so far`;
      const diff = ch ? (ch.diff > 0 ? `<b class="up">+${ch.diff} right</b>` : ch.diff < 0 ? `<b class="down">−${-ch.diff}, slipping</b>` : '<b>No change</b>') : none ? '' : `<b>${s.p}%</b>`;
      return `<div class="prg-s"><span class="t"><b>${esc(s.skill)}</b><span>${c ? esc(c.title) : esc(SECTIONS[st.subject]?.[s.sec] || s.sec)}</span></span>
        <span class="prg-m"><span class="prg-bar"><i class="${s.level.tone}" style="width:${none ? 0 : s.p}%"></i>${ch ? `<em style="left:${ch.before * 20}%"></em>` : ''}</span><span class="prg-d"><span>${what}</span>${diff}</span></span>
        <span class="prg-tag ${s.level.tone}">${s.level.label}</span>
        ${c ? `<a class="go line sm" href="#/ap/${c.id}">Practice</a>` : `<button type="button" class="go line sm" data-sec="${esc(s.sec)}" data-drill="${esc(s.skill)}" aria-label="Practice ${esc(s.skill)}">Practice</button>`}</div>`;
    };
    return `<section class="prg-box prg-skills" aria-label="Skills">
      <div class="prg-h"><h2>${c ? 'Units' : 'Skills'}</h2>${list.length ? seg(FILTERS, st.filter, 'filter', 'Filter') : ''}</div>
      ${weak.length && ['all', 'weak'].includes(st.filter) ? `<p class="prg-weak"><b>Weak right now:</b> ${weak.slice(0, 3).map((s) => `${esc(s.skill)} (${s.p}%)`).join(', ')}.${weak.length > 3 ? ` ${weak.length - 3} more below.` : ''}</p>` : ''}
      ${list.length ? (shown.length ? (st.all ? shown : shown.slice(0, SHOW)).map(row).join('') : `<p class="prg-none">${st.filter === 'weak' ? `No weak ${word}. Weak means under 60% after at least 5 answers.` : `Nothing here yet. Change shows up once a ${c ? 'unit' : 'skill'} has ${KEEP} answers.`}</p>`)
        : `<p class="prg-none">${older ? 'Your older AP answers weren’t saved by unit, so this list starts with your next ones.' : `Answer a few ${c ? esc(c.title) : st.subject} questions and your ${word} show up here.`} <a href="${c ? `#/ap/${c.id}` : '#/practice'}">Practice questions</a></p>`}
      ${!st.all && shown.length > SHOW ? `<button type="button" class="prg-more" id="showAll">Show all ${shown.length}</button>` : ''}
      <p class="prg-n">Good is 80% and up, Shaky is 60 to 79%, Weak is under 60%. We need 5 answers first. Bars use your last ${KEEP} answers. The tick mark is the 5 before your latest 5.${list.some((s) => !s.recent) ? ' History by date started on this update, so some rows still use all your answers so far.' : ''}</p>
    </section>`;
  }

  // ---------- Study time ----------
  function time() {
    const logs = d.focusLog || [];
    let bars;
    const sum = (a, b) => logs.filter((x) => x.ts >= a && x.ts < b).reduce((s, x) => s + Math.max(0, x.mins - (x.away || 0)), 0);
    if (st.range === 'week') bars = Array.from({ length: 7 }, (_, i) => ({ v: sum(midnight(6 - i), midnight(5 - i)), l: i === 6 ? 'Today' : new Date(midnight(6 - i)).toLocaleDateString(undefined, { weekday: 'short' }) }));
    else {
      const first = logs.length ? logs[logs.length - 1].ts : Date.now(), n = st.range === 'month' ? 5 : Math.max(5, Math.min(10, Math.ceil((midnight(-1) - first) / (7 * DAY))));
      bars = Array.from({ length: n }, (_, i) => { const w = n - 1 - i; return { v: sum(midnight(7 * w + 6), midnight(7 * w - 1)), l: w ? ((n - 1 - i) % 2 && n > 5 ? '' : date(midnight(7 * w + 6))) : 'This wk' }; });
    }
    const total = bars.reduce((s, b) => s + b.v, 0), mx = Math.max(1, ...bars.map((b) => b.v)), bw = 300 / bars.length;
    return `<section class="prg-box" aria-label="Study time"><h2>Study time</h2><p class="prg-sub">${total ? `Focus session minutes per ${st.range === 'week' ? 'day' : 'week'}: ${hm(total)} in the last ${bars.length} ${st.range === 'week' ? 'days' : 'weeks'}.` : `No focus sessions ${st.range === 'all' ? 'yet' : rangeWord()}. Only focus sessions are timed.`}</p>
      ${total ? `<svg class="prg-time" viewBox="0 0 320 165" role="img" aria-label="Minutes: ${bars.map((b) => b.v).join(', ')}"><path class="base" d="M0 140H320"/>${bars.map((b, i) => { const h = (b.v / mx) * 110, x = 10 + i * bw + bw * 0.18, w = bw * 0.64; return `<rect class="${i === bars.length - 1 ? 'on' : b.v ? 'v' : ''}" x="${x.toFixed(1)}" y="${(140 - Math.max(h, 2)).toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(h, 2).toFixed(1)}" rx="4"/><text x="${(x + w / 2).toFixed(1)}" y="158">${b.l}</text>${b.v ? `<text class="pt" x="${(x + w / 2).toFixed(1)}" y="${(135 - h).toFixed(1)}">${b.v}</text>` : ''}`; }).join('')}</svg>` : '<a class="go line sm" href="#/focus">Start a focus session</a>'}</section>`;
  }

  // ---------- What to do next ----------
  function next(c) {
    const out = [], worst = skillList(d, c ? `AP|${c.id}` : st.subject).find((s) => s.level.id === 'weak' || s.level.id === 'shaky');
    if (c) {
      const missed = Object.values(d.ap || {}).filter((x) => x.cid === c.id && !x.c).length, l = nextIn(c.id);
      if (worst) out.push({ ic: 'bank', t: `Practice: ${worst.skill}`, s: `${worst.level.label} at ${worst.p}%`, href: `#/ap/${c.id}` });
      if (missed) out.push({ ic: 'mistakes', t: 'Retry what you missed', s: some(missed, 'question'), href: `#/ap/${c.id}` });
      if (l) out.push({ ic: 'courses', t: `Lesson ${l.nextNum}: ${l.next.title}`, s: `About ${l.next.mins || 10} min`, href: l.href });
      if (!out.length) out.push({ ic: 'bank', t: `${c.title} questions`, s: 'Exam-style, every answer explained', href: `#/ap/${c.id}` });
    } else {
      const miss = Object.values(d.mistakes).filter((m) => m.test === st.subject).length;
      if (worst) out.push({ ic: 'brain', t: `Practice: ${worst.skill}`, s: `${worst.level.label} at ${worst.p}%. 10 questions`, sec: worst.sec, skill: worst.skill });
      if (miss) out.push({ ic: 'mistakes', t: 'Review set', s: `${miss} ${miss === 1 ? 'miss' : 'misses'} to retry`, href: '#/review' });
      if (!worst) out.push({ ic: 'bank', t: `${st.subject} question bank`, s: '5 answers in a skill gives it a rating', href: '#/practice' });
      const last = testScores(d, st.subject).pop();
      if (!last || Date.now() - last.ts > 14 * DAY) out.push({ ic: 'test', t: `Full ${st.subject} practice test`, s: last ? `Your last one was ${date(last.ts)}` : 'This sets your starting score', href: '#/exams' });
    }
    return `<section class="prg-next"><h2>What to do next</h2>${out.slice(0, 3).map((x) => { const tag = x.skill ? 'button' : 'a'; return `<${tag} ${x.skill ? `type="button" data-sec="${esc(x.sec)}" data-drill="${esc(x.skill)}"` : `href="${esc(x.href)}"`}>${sfIcon(x.ic, 32)}<span><b>${esc(x.t)}</b><span>${esc(x.s)}</span></span></${tag}>`; }).join('')}</section>`;
  }

  function draw() {
    const c = ap.find((x) => x.id === st.subject);
    root.innerHTML = `<div class="prg sf-wrap">
      <div class="prg-top"><div class="prg-tt"><div class="prg-title">${sfIcon('progress', 48)}<h1 class="qb-h1">Your progress</h1></div>
        <p class="sf-lead">${c ? `Your ${esc(c.title)} lessons and questions.` : `Your ${st.subject} practice tests, sets and questions.`}</p></div>
        <div class="prg-tabs">${seg(subjects, st.subject, 'subject', 'Subject')}${seg(RANGES, st.range, 'range', 'Time range')}</div></div>
      ${c ? apCards(c) : scoreCards(st.subject)}
      ${stats(c)}
      <div class="prg-cols">${skills(c)}<aside>${next(c)}${time()}</aside></div>
    </div>`;
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.drill) {
      const test = st.subject, keys = keysFor(test, b.dataset.sec, null, [b.dataset.drill]);
      if (!keys.length) return toast('No questions for that skill yet.');
      return launchPractice({ test, section: b.dataset.sec, keys, count: 10, title: `${b.dataset.drill} drill` });
    }
    const k = ['subject', 'range', 'filter'].find((x) => b.dataset[x]);
    if (k) { st[k] = b.dataset[k]; if (k !== 'range') st.all = false; if (k === 'subject') st.filter = 'all'; } else if (b.id === 'showAll') st.all = true; else return;
    const y = scrollY;
    draw();
    scrollTo(0, y);
    if (k) [...root.querySelectorAll(`[data-${k}]`)].find((x) => x.dataset[k] === st[k])?.focus({ preventScroll: true });
  });
  draw();
}
