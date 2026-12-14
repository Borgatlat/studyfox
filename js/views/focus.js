// Focus sessions (canvas: FocusSetup, FocusSession). Pick a length; "Pick for me" builds a plan from this
// student's real data (their Review set, their weakest skill, their flashcards), or they choose what to work on.
// The session runs a timer over those blocks, with an optional break, a quiet screen, background sound and a
// "welcome back" note if they leave the tab. Answers count like any practice (stats, Review set, streak).
// Blocks can be Review set questions, a skill, AP questions, the next lesson in a course, or flashcards.
// The clock, reminders and friend links are in js/focus-tools.js (no page needed, tested).
import { esc, tex, newSeed, toast } from '../util.js';
import { store, today } from '../store.js';
import { taxonomy, keysFor, buildSet, regen, SECTIONS } from '../gen/index.js';
import { BUILTIN_DECKS } from '../content/decks.js';
import { sfIcon } from '../ui/icon.js';
import { COURSES } from '../content/courses.js';
import { blocksFor } from '../content/blocks.js';
import { withSims } from '../content/physics-sims.js';
import { myStudying } from '../studying.js';
import { myCourses, nextIn, saveLessonDone } from '../next-lesson.js';
import { lastDays } from '../days.js';
import { weakSkills } from '../skills.js';
import { FOCUS_LENGTHS, WEEKDAYS, focusClock, friendHash, friendStart, googleCalendarUrl, icsFile, nextStep, readFriend, reminder } from '../focus-tools.js';
import { apCounts, apQuestions, pickAP, recordAP, rich } from './ap.js';
import { deckCounts, deckProg, deckQueue, rateCard } from '../cards-data.js';
import { mountLessonPlayer } from './lesson-player.js';

// Minutes per block (review, skill, cards) for each length; 30 and 45 add a 5-minute break after block 2.
const SPLIT = { 5: [5], 10: [3, 5, 2], 20: [6, 10, 4], 30: [7, 12, 6], 45: [10, 20, 10] };
const BREAK_MIN = 5;
const AP_WAIT = 8000; // give up on a slow AP download after this, and use something else
const PREFS = 'sf_focus_prefs';
const PLAN = 'sf_focus_plan';
const SECTION_NAMES = { rw: 'Reading and Writing', math: 'Math', english: 'English', reading: 'Reading', science: 'Science' };

const prefs = () => { try { return { len: 20, mode: 'auto', quiet: true, nudge: true, sound: 'off', picked: {}, ...JSON.parse(localStorage.getItem(PREFS) || '{}') }; } catch { return { len: 20, mode: 'auto', quiet: true, nudge: true, sound: 'off', picked: {} }; } };
const savePrefs = (p) => { try { localStorage.setItem(PREFS, JSON.stringify(p)); } catch { /* private mode */ } };

// ---------- What there is to work on, from this student's data ----------
function recentSets(d) {
  const seen = (s) => d.setProgress[s.id]?.last || s.updated || 0;
  return [...d.sets, ...BUILTIN_DECKS.filter((s) => d.setProgress[s.id]?.last)].filter((s) => s.cards?.length).sort((a, b) => seen(b) - seen(a));
}
let apN = null; // AP question counts, once they've loaded
function sources() {
  const d = store.data();
  const test = d.settings.focus || 'SAT';
  const misses = Object.entries(d.mistakes).filter(([, m]) => m.test === test).sort((a, b) => a[1].ts - b[1].ts);
  const weak = weakSkills(d, test);
  const out = [];
  if (misses.length) out.push({ id: 'review', kind: 'review', icon: 'mistakes', name: 'Review set', meta: `${misses.length} question${misses.length === 1 ? '' : 's'} to fix`, ids: misses.map(([id]) => id), test });
  if (weak[0]) out.push({ id: 'weak', kind: 'skill', icon: 'traps', name: weak[0].skill, meta: `Your weakest skill: ${weak[0].c} of ${weak[0].t} right`, test, sec: weak[0].sec, skills: [weak[0].skill] });
  for (const sec of Object.keys(SECTIONS[test] || {})) out.push({ id: `sec-${sec}`, kind: 'skill', icon: sec === 'math' ? 'formulas' : 'books', name: `${test} ${SECTION_NAMES[sec] || sec}`, meta: 'Mixed practice questions', test, sec });
  // AP classes they study, and the next lesson in courses they've started (or an AP class they haven't yet).
  const ap = myStudying().map((id) => COURSES.find((c) => c.id === id && c.ap)).filter(Boolean);
  const count = (c) => Object.values(apN?.[c.id] || {}).reduce((a, b) => a + b, 0);
  const known = apN && Object.keys(apN).length;
  for (const c of ap) if (!known || count(c)) out.push({ id: `ap-${c.id}`, kind: 'ap', icon: 'bank', name: `${c.title} questions`, meta: count(c) ? `${count(c).toLocaleString()} exam-style questions, new ones first` : 'Exam-style questions, new ones first', cid: c.id });
  const going = myCourses(d.learned || {}).filter((x) => x.next);
  const lessons = [...going, ...ap.filter((c) => !going.some((x) => x.c === c)).map((c) => nextIn(c.id)).filter(Boolean)];
  for (const x of lessons.slice(0, 3)) out.push({ id: `lesson-${x.c.id}`, kind: 'lesson', icon: 'courses', name: x.next.title, meta: `${x.c.title}, lesson ${x.nextNum}. About ${x.next.mins || 10} min`, cid: x.c.id });
  const sets = recentSets(d);
  const decks = sets.length ? sets.slice(0, 3) : BUILTIN_DECKS.filter((x) => x.tag === test || (x.title || '').includes(test)).slice(0, 2);
  for (const s of decks) {
    const c = deckCounts(s);
    out.push({ id: `deck-${s.id}`, kind: 'cards', icon: 'flashcards', name: s.title, meta: c.due ? `Flashcards, ${c.due} due today` : c.ready ? `Flashcards, ${c.ready} new for today` : `Flashcards, nothing due. Practice ${s.cards.length} cards`, set: s.id });
  }
  return out;
}

// "Pick for me": review set (or mixed practice), weakest skill (or the other section), then flashcards.
// With AP classes the middle block is AP questions. Only AP classes: AP questions, the next lesson, then flashcards.
function autoPlan(len) {
  const src = sources();
  const by = (id) => src.find((s) => s.id === id);
  const test = (store.data().settings.focus || 'SAT');
  const secs = Object.keys(SECTIONS[test] || {});
  const ap = src.find((s) => s.kind === 'ap'), study = myStudying();
  const apOnly = ap && !study.includes('SAT') && !study.includes('ACT');
  const lesson = src.find((s) => s.kind === 'lesson' && s.cid === ap?.cid) || src.find((s) => s.kind === 'lesson');
  const first = apOnly ? ap : by('review') || (ap && by('weak')) || by(`sec-${secs.includes('math') ? 'math' : secs[0]}`);
  const second = (apOnly ? lesson : ap) || by('weak') || src.find((s) => s.kind === 'skill' && s !== first);
  const third = src.find((s) => s.kind === 'cards') || src.find((s) => s.kind === 'skill' && s !== first && s !== second);
  const why = (s) => (s.id === 'review' ? `Your ${s.meta.replace(' to fix', '')} to fix, oldest first` : s.meta);
  return [first, second, third].filter(Boolean).slice(0, SPLIT[len].length).map((s, i) => ({ ...s, why: why(s), min: SPLIT[len][i] }));
}
function chosenPlan(len, picked) {
  const list = sources().filter((s) => picked[s.id]).slice(0, len === 5 ? 1 : 99); // 5 minutes is one thing
  if (!list.length) return [];
  const per = Math.floor(len / list.length) - (len >= 30 ? Math.ceil(BREAK_MIN / list.length) : 0);
  return list.map((s, i) => ({ ...s, why: s.meta, min: i === list.length - 1 ? len - (len >= 30 ? BREAK_MIN : 0) - per * (list.length - 1) : per }));
}

// ---------- Setup ----------
export function focusSetupView(root) {
  const p = prefs();
  p.remind ||= { days: ['MO', 'TU', 'WE', 'TH'], time: '16:30' };
  let remindOpen = false, gone = false;
  if (!apN) apCounts().then((c) => { apN = c; if (!gone) draw(); }).catch(() => {});
  function draw() {
    const src = sources();
    const plan = p.mode === 'auto' ? autoPlan(p.len) : chosenPlan(p.len, p.picked);
    const on = (s) => plan.some((x) => x.id === s.id);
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
            <div class="fcs-len" role="group" aria-label="Length">${FOCUS_LENGTHS.map((n) => `<button type="button" class="fcs-opt" data-len="${n}" aria-pressed="${p.len === n}"><b>${n}</b><span>min</span></button>`).join('')}</div></div>
          <div>
            <div class="fcs-row"><div class="fcs-k">WHAT TO WORK ON</div>
              <div class="fcs-seg" role="group" aria-label="Plan">${[['auto', 'Pick for me'], ['choose', 'Choose']].map(([k, t]) => `<button type="button" data-mode="${k}" aria-pressed="${p.mode === k}">${t}</button>`).join('')}</div></div>
            ${p.mode === 'auto' ? `<ol class="fcs-plan">${(() => { let n = 0; return rows.map((r) => r.brk
              ? `<li class="brk"><span class="n"></span>${sfIcon('streak', 40)}<span class="t"><b>Break</b><span>Stand up, get some water</span></span><span class="m">${BREAK_MIN} min</span></li>`
              : `<li><span class="n">${++n}</span>${sfIcon(r.icon, 40)}<span class="t"><b>${esc(r.name)}</b><span>${esc(r.why)}</span></span><span class="m">${r.min} min</span></li>`).join(''); })()}</ol>
              <p class="fcs-note">${plan.some((s) => ['review', 'weak'].includes(s.id) || ['ap', 'lesson'].includes(s.kind)) ? 'Picked from what you’re studying and how you’ve done so far.' : 'Answer a few questions anywhere on StudyFox and this plan starts aiming at your weak spots.'}</p>`
            : `<div class="fcs-src">${src.map((s) => `<button type="button" class="fcs-opt fcs-s" data-src="${esc(s.id)}" aria-pressed="${on(s)}">${sfIcon(s.icon, 32)}<span class="t"><b>${esc(s.name)}</b><span>${esc(s.meta)}</span></span><span class="box" aria-hidden="true">${on(s) ? '<svg width="12" height="12" viewBox="0 0 12 12"><path d="M2.5 6.2 L5 8.6 L9.5 3.6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}</span></button>`).join('')}</div>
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
          <div class="fcs-box fcs-x"><b>Focus with a friend</b><span>Make a link. Your timers start and end together, ${p.len} minutes${hasBreak ? ' with no break' : ''}.</span>
            <button type="button" class="go line" id="friend" ${canStart ? '' : 'disabled'}>Make a link</button></div>
          <details class="fcs-box fcs-x" id="remind"${remindOpen ? ' open' : ''}><summary><b>Remind me to study</b></summary>
            <span>Adds a repeating reminder to your own calendar.</span>
            <div class="fcs-rd" role="group" aria-label="Days">${WEEKDAYS.map(([k, t]) => `<button type="button" data-day="${k}" aria-pressed="${p.remind.days.includes(k)}" aria-label="${t}">${t.slice(0, 2)}</button>`).join('')}</div>
            <label class="fcs-time">Time <input type="time" id="remTime" value="${esc(p.remind.time)}"></label>
            <button type="button" class="go" id="ics">Download for Apple or Outlook</button>
            <button type="button" class="go line" id="gcal">Open in Google Calendar</button>
            <span class="sm">The download rings at that time. Google uses your own calendar’s alert settings. To stop, delete the event from your calendar.</span></details>
        </aside>
      </div>
    </div>`;
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.len) p.len = +b.dataset.len;
    else if (b.dataset.mode) p.mode = b.dataset.mode;
    else if (b.dataset.src) p.picked = p.len === 5 ? { [b.dataset.src]: !p.picked[b.dataset.src] } : { ...p.picked, [b.dataset.src]: !p.picked[b.dataset.src] };
    else if (b.dataset.tg) p[b.dataset.tg] = !p[b.dataset.tg];
    else if (b.dataset.sound) { p.sound = b.dataset.sound; previewSound(p.sound); }
    else if (b.dataset.day) { const on = p.remind.days, k = b.dataset.day; p.remind.days = on.includes(k) ? on.filter((x) => x !== k) : [...on, k]; }
    else if (b.id === 'ics' || b.id === 'gcal') return addReminder(b.id);
    else if (b.id === 'start' || b.id === 'friend') {
      const plan = p.mode === 'auto' ? autoPlan(p.len) : chosenPlan(p.len, p.picked);
      const start = b.id === 'friend' ? friendStart() : 0;
      save({ len: p.len, plan, quiet: p.quiet, nudge: p.nudge, sound: p.sound, ...(start ? { friend: start } : {}) });
      stopSound();
      savePrefs(p);
      location.hash = start ? friendHash(start, p.len) : '#/focus/go';
      return;
    } else return;
    savePrefs(p);
    draw();
  });
  root.addEventListener('change', (e) => { if (e.target.id === 'remTime') { p.remind.time = e.target.value; savePrefs(p); } });
  root.addEventListener('toggle', (e) => { if (e.target.id === 'remind') remindOpen = e.target.open; }, true);
  function addReminder(how) {
    const rem = reminder({ ...p.remind, mins: p.len }), url = `${location.origin}${location.pathname}#/focus`;
    if (!rem) return toast('Pick at least one day and a time.');
    if (how === 'gcal') return void window.open(googleCalendarUrl(rem, url), '_blank', 'noopener');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([icsFile(rem, url)], { type: 'text/calendar' })), download: 'studyfox-reminder.ics' });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Open the file to add it to your calendar.');
  }
  draw();
  return () => { gone = true; stopSound(); };
}

// ---------- Items for each block ----------
// Some blocks have to load (AP questions come from the server), so this can take a moment.
async function itemsFor(block) {
  const d = store.data();
  const n = block.n || Math.max(2, Math.round(block.min / 1.5) + 1); // study-plan tasks say how many
  if (block.kind === 'review') {
    const qs = block.ids.map(regen).filter((q) => q && q.type === 'mc');
    if (qs.length) return qs.slice(0, n).map((q) => ({ kind: 'q', q }));
  }
  if (block.kind === 'cards') {
    const s = [...d.sets, ...BUILTIN_DECKS].find((x) => x.id === block.set);
    if (s) {
      // Due cards and today's new ones first (js/srs.js). With nothing due, the cards learned least, as practice.
      const { ids, p } = deckProg(s), due = deckQueue(s), n = Math.max(4, block.min * 3);
      const rest = ids.filter((id) => !due.includes(id)).sort((a, b) => (p.cards[a]?.ivl || 0) - (p.cards[b]?.ivl || 0));
      return [...due, ...(due.length ? [] : rest)].slice(0, n).map((id) => { const i = ids.indexOf(id); return { kind: 'card', set: s.id, id, i, due: due.includes(id), front: s.cards[i].t, back: s.cards[i].d }; });
    }
  }
  if (block.kind === 'lesson') return lessonItems(block.cid, block.lid);
  if (block.kind === 'ap') {
    let late;
    block.pool = await Promise.race([apQuestions(block.cid).catch(() => []), new Promise((r) => { late = setTimeout(() => r([]), AP_WAIT); })]);
    clearTimeout(late);
    return apItems(block, n);
  }
  return questionsFor(block, n);
}
const apItems = (block, n) => pickAP((block.pool || []).filter((q) => (block.only ? block.only.map(String).includes(String(q.id)) : !block.unit || q.unit === block.unit)), n).map((q) => ({ kind: 'q', q, ap: block.cid }));
function lessonItems(cid, lid) {
  const c = lid && COURSES.find((x) => x.id === cid), i = c ? c.lessons.findIndex((l) => l.id === lid) : -1;
  if (i >= 0) return [{ kind: 'lesson', c, l: c.lessons[i], num: i + 1, href: `#/learn/${cid}/${lid}` }];
  const p = nextIn(cid);
  return p ? [{ kind: 'lesson', c: p.c, l: p.next, num: p.nextNum, href: p.href }] : [];
}
function questionsFor(block, n) {
  const test = block.test || store.data().settings.focus || 'SAT';
  const secs = Object.keys(taxonomy(test));
  const sec = block.sec || (secs.includes('math') ? 'math' : secs[0]);
  const keys = block.mixed ? secs.flatMap((s) => keysFor(test, s)) : keysFor(test, sec, null, block.skills || null);
  if (!keys.length) return [];
  return buildSet({ test, keys, count: n * 4, seed: newSeed() }).filter((q) => q.type === 'mc').slice(0, n).map((q) => ({ kind: 'q', q }));
}
/** Load every block. An AP block that comes back empty is swapped for something that works, and says so. */
async function loadBlocks(plan) {
  const out = [];
  for (const b of plan) {
    const items = await itemsFor(b);
    if (items.length) { out.push({ ...b, items }); continue; }
    if (b.kind !== 'ap') continue;
    const why = `${b.name} didn’t load. You may be offline, or there aren’t any yet.`;
    const l = plan.some((x) => x.kind === 'lesson' && x.cid === b.cid) ? [] : lessonItems(b.cid);
    if (l.length) { out.push({ ...b, kind: 'lesson', name: l[0].l.title, items: l, note: `${why} Here’s the next lesson instead.` }); continue; }
    const test = store.data().settings.focus || 'SAT', qs = questionsFor({}, Math.max(2, Math.round(b.min / 1.5) + 1));
    if (qs.length) out.push({ kind: 'skill', name: `${test} practice`, min: b.min, items: qs, note: `${why} Here are ${test} questions instead.` });
  }
  return out;
}

// ---------- Session ----------
const save = (cfg) => { try { sessionStorage.setItem(PLAN, JSON.stringify(cfg)); } catch { /* ignore */ } };
const planFor = (len) => { const p = prefs(); return { len, plan: autoPlan(len), quiet: p.quiet, nudge: p.nudge, sound: p.sound }; };
/** Start a session that's already planned: { len, plan: [blocks], noBreak }. Used by the study plan. */
export function startFocus(cfg) {
  const { quiet, nudge, sound } = prefs();
  save({ quiet, nudge, sound, ...cfg });
  if (location.hash === '#/focus/go') dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = '#/focus/go';
}
/** One tap from Home: one block, picked for them, starting now. */
export function quickStart(len = 5) { save(planFor(len)); location.hash = '#/focus/go'; }

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const clockTime = (ms) => new Date(ms).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
async function copyLink(url) { try { await navigator.clipboard.writeText(url); toast('Link copied.'); } catch { prompt('Copy this link:', url); } }

export function focusSessionView(root) {
  const query = location.hash.split('?')[1];
  let cfg;
  try { cfg = JSON.parse(sessionStorage.getItem(PLAN) || 'null'); } catch { cfg = null; }
  let stop = null, dead = false, iv = 0;
  const note = (h, p, btns) => { root.innerHTML = `<div class="fcs sf-wrap"><div class="fcs-card c fcs-msg">${sfIcon('focus', 64)}<b class="big">${h}</b><span>${p}</span>${btns}</div></div>`; };
  const own = '<a class="go green" href="#/focus">Start your own</a>';
  const begin = async (friend) => {
    note('Getting your session ready…', 'This takes a second.', '');
    const blocks = await loadBlocks(cfg.plan);
    if (dead) return;
    if (!blocks.length) return note('Nothing to practice in that plan.', 'Try picking something else.', '<a class="go green" href="#/focus">Pick again</a>');
    stop = runSession(root, cfg, blocks, friend);
  };
  if (query) {
    const f = readFriend(query);
    if (!f) note('This link doesn’t work.', 'It may have been cut off. Ask your friend to send it again, or start your own session.', own);
    else if (f.state === 'over') note('This session is over.', `It ran for ${f.len} minutes from ${clockTime(f.start)}.`, own);
    else {
      // The person who made the link keeps the plan they picked. Everyone else gets their own plan.
      if (!cfg?.plan?.length || cfg.friend !== f.start || cfg.len !== f.len) { cfg = { ...planFor(f.len), friend: f.start }; save(cfg); }
      if (f.state === 'live') begin(f);
      else {
        const left = () => { const s = Math.max(0, Math.ceil((f.start - Date.now()) / 1000)); return s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m` : fmt(s); };
        note(`Starts at ${clockTime(f.start)}`, `${f.len} minutes, together. Everyone with the link gets the same timer and their own questions.`,
          `<span class="fcs-wait" role="timer" aria-label="Time until it starts">${left()}</span><button type="button" class="go" id="copyFriend">Copy the link</button><span class="sm">StudyFox doesn’t show who joined, so text your friend. Keep this page open.</span>`);
        iv = setInterval(() => {
          if (Date.now() >= f.start) { clearInterval(iv); begin(f); return; }
          const t = root.querySelector('.fcs-wait'); if (t) t.textContent = left();
        }, 500);
        root.addEventListener('click', (e) => { if (e.target.closest('#copyFriend')) copyLink(location.href); });
      }
    }
  } else if (!cfg?.plan?.length) { location.hash = '#/focus'; return; } else begin(null);
  return () => { dead = true; clearInterval(iv); stop?.(); };
}

function runSession(root, cfg, blocks, friend) {
  // With a friend both timers follow the link, so there are no pauses or breaks to pull them apart.
  const withBreak = !friend && !cfg.noBreak && cfg.len >= 30 && blocks.length > 1;
  const total = (cfg.len - (withBreak ? BREAK_MIN : 0)) * 60;
  const breakAfter = withBreak ? Math.min(1, blocks.length - 2) : -1;
  const startLeft = friend ? Math.max(1, Math.ceil((friend.start + friend.len * 60000 - Date.now()) / 1000)) : total;
  const clock = focusClock(friend ? Math.max(1000, friend.start + friend.len * 60000 - Date.now()) : total * 1000);
  const secsLeft = () => Math.ceil(clock.left() / 1000), breakLeft = () => Math.ceil(clock.breakLeft() / 1000);
  const spent = () => Math.max(0, startLeft - secsLeft());
  const st = { block: 0, item: 0, pick: null, flipped: false, between: false, paused: false, done: false, spent: 0,
    endOpen: false, away: 0, awayTotal: 0, ended: false, answered: 0, right: 0, cards: 0, lessons: 0, bySkill: {}, missed: new Map(), open: null };
  if (cfg.quiet) document.body.classList.add('focus-page');
  startSound(cfg.sound);

  const blk = () => blocks[st.block];
  const it = () => blk().items[st.item];

  function finish(ended) {
    if (st.done) return;
    settleAway();
    st.spent = spent(); // the clock is real time, so fix the number now
    st.done = true; st.ended = ended; st.endOpen = false;
    const mins = Math.round(st.spent / 60);
    const d = store.data();
    // A focus session of 10+ minutes counts for the streak, even if it was all flashcards.
    if (mins >= 10) d.activity[today()] = (d.activity[today()] || 0) + 1;
    (d.focusLog ||= []).unshift({ ts: Date.now(), mins, away: Math.round(st.awayTotal / 60), q: st.answered, right: st.right, cards: st.cards });
    d.focusLog = d.focusLog.slice(0, 60);
    store.save();
    clearInterval(iv);
    stopSound();
    document.body.classList.remove('focus-page');
    draw();
    scrollTo(0, 0);
  }
  function advance() {
    st.pick = null; st.flipped = false;
    if (st.item < blk().items.length - 1) { st.item++; return draw(); }
    if (st.block < blocks.length - 1) { st.between = true; return draw(); }
    // Out of planned items with time left: the next lesson, more AP questions, or the weakest-skill block.
    const last = blk(), skill = blocks.find((b) => b.kind === 'skill'), ap = !skill && blocks.find((b) => b.pool?.length);
    let next = null;
    if (last.kind === 'lesson') { const items = lessonItems(last.cid); if (items.length) next = { kind: 'lesson', cid: last.cid, name: items[0].l.title, items }; }
    if (!next && ap) next = { kind: 'ap', cid: ap.cid, name: 'Bonus questions', items: apItems(ap, 4) };
    if (!next) next = { kind: 'skill', name: 'Bonus questions', items: questionsFor(skill || {}, 4) };
    if (!next.items.length) return finish(false);
    blocks.push({ ...next, min: 0, bonus: true });
    st.between = true; draw();
  }
  function nextBlock() {
    st.between = false;
    if (st.block === breakAfter) { st.paused = false; clock.startBreak(BREAK_MIN * 60000); }
    st.block++; st.item = 0; draw();
  }

  let drawnPhase = 'session';
  // The clock uses real time; this only checks it. Browsers slow these checks down in hidden tabs.
  function check() {
    if (st.done) return;
    if (clock.update() === 'done') return finish(false);
    if (clock.phase !== drawnPhase) draw(); else tick();
  }
  const iv = setInterval(() => (root.isConnected ? check() : cleanup()), 500);
  // Every check: just the clock and the ring, so nothing else on the page moves.
  const ring = () => (clock.phase === 'break' ? [breakLeft(), BREAK_MIN * 60] : [secsLeft(), total]);
  const dash = ([s, tot]) => (552.92 * (1 - Math.min(1, s / tot))).toFixed(2);
  function tick() {
    const r = ring(), c = root.querySelector('[role="timer"]');
    if (c && c.textContent !== fmt(r[0])) c.textContent = fmt(r[0]);
    root.querySelector('.fcs-ring-on')?.setAttribute('stroke-dashoffset', dash(r));
  }
  // Time away = session time that ran while the tab was hidden (not pauses, not breaks).
  let hidden = false, leftThen = 0;
  function settleAway() {
    if (!hidden) return 0;
    hidden = false;
    const s = Math.round((leftThen - clock.left()) / 1000);
    if (s < 3) return 0;
    st.awayTotal += s;
    return s;
  }
  const onVis = () => {
    if (st.done) return;
    if (document.hidden) { hidden = true; leftThen = clock.left(); return; }
    clock.update();
    const s = settleAway();
    check();
    if (s && !st.done && cfg.nudge) { st.away = s; draw(); }
  };
  document.addEventListener('visibilitychange', onVis);

  // AP questions are plain text and need rich(); SAT and ACT ones are already HTML.
  function qHTML(item) {
    const q = item.q, answered = st.pick !== null, show = item.ap ? rich : tex, ok = st.pick === q.answer;
    return `<div class="fcs-card">
      <div class="fcs-k">${esc(blk().name.toUpperCase())} · ${st.item + 1} OF ${blk().items.length}</div>
      ${q.passage ? `<div class="fcs-pass">${tex(q.passage)}</div>` : ''}${q.figure ? `<div class="fcs-fig">${q.figure}</div>` : ''}
      <div class="fcs-stem">${show(q.stem)}</div>
      <div class="fcs-ans" role="radiogroup" aria-label="Answers">${q.choices.map((c, k) => {
        const cls = answered ? (k === q.answer ? 'right' : k === st.pick ? 'wrong' : '') : '';
        return `<button type="button" role="radio" aria-checked="${st.pick === k}" class="${cls}" data-ans="${k}" ${answered ? 'disabled' : ''}><span class="l">${'ABCDE'[k]}</span><span>${show(c)}</span></button>`;
      }).join('')}</div>
      ${answered ? `<div class="fcs-fb" role="status">${sfIcon(ok ? 'correct' : 'incorrect', 24)}<span><b class="${ok ? 'ok' : 'no'}">${ok ? 'Right.' : 'Not quite.'}</b> ${!ok && q.choiceExpl?.[st.pick] ? `${show(q.choiceExpl[st.pick])} ` : ''}${show(q.expl || '')}</span></div>
        <div class="fcs-btns"><button type="button" class="go" id="next">Next</button></div>` : '<div class="fcs-btns"><button type="button" class="go line" id="skipQ">Skip</button></div>'}
    </div>`;
  }
  function cardHTML(c) {
    return `<div class="fcs-k">${esc(blk().name.toUpperCase())} · ${st.item + 1} OF ${blk().items.length}</div>
      <button type="button" class="fcs-flash" id="flip" aria-label="Flip card"><span class="fcs-k">${st.flipped ? 'ANSWER' : 'TERM'}</span><span class="${st.flipped ? 'b' : 'f'}">${esc(st.flipped ? c.back : c.front)}</span>${st.flipped ? '' : '<span class="tip">Tap to flip</span>'}</button>
      ${st.flipped ? '<div class="fcs-two"><button type="button" class="go line" data-know="0">Again later</button><button type="button" class="go green" data-know="1">Got it</button></div>' : ''}`;
  }
  // Lessons run in the normal lesson player. Its box is only filled once, so the timer and the banners can't reset it.
  let lesson = null; // { item, stop }
  function dropLesson() { lesson?.stop(); lesson = null; }
  function mountLesson(body, item) {
    const key = `${item.c.id}/${item.l.id}`;
    body.innerHTML = `<div class="fcs-k">${esc(item.c.title.toUpperCase())} · LESSON ${item.num} OF ${item.c.lessons.length}</div><h1 class="fcs-lh">${esc(item.l.title)}</h1><div class="ls fcs-lesson"></div>`;
    st.open = { title: item.l.title, href: item.href };
    lesson = { item, stop: mountLessonPlayer(body.querySelector('.fcs-lesson'), {
      lesson: item.l, blocks: withSims(blocksFor(item.l), item.c.id, item.l.id), key,
      finishHTML: '<div class="ls-done-b"><button type="button" class="go green lg" id="lessonNext">Continue session</button></div>',
      onFinish: (score) => { saveLessonDone(key, score); if (st.open) st.lessons++; st.open = null; },
    }) };
  }

  const CHECK = '<svg width="14" height="14" viewBox="0 0 12 12"><path d="M2.5 6.2 L5 8.6 L9.5 3.6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function doneHTML() {
    const mins = Math.max(1, Math.round(st.spent / 60)), away = Math.round(st.awayTotal / 60);
    const streak = store.streak(), d = store.data();
    const week = lastDays(7).map((x) => ({ done: (d.activity[x.key] || 0) > 0, today: x.today, lbl: x.today ? 'Today' : x.date.toLocaleDateString(undefined, { weekday: 'narrow' }) }));
    const skills = Object.entries(st.bySkill).filter(([, s]) => s.t >= 2);
    const best = skills.slice().sort((a, b) => b[1].c / b[1].t - a[1].c / a[1].t)[0];
    const worst = skills.slice().sort((a, b) => a[1].c / a[1].t - b[1].c / b[1].t)[0];
    const counted = (d.activity[today()] || 0) > 0; // any answer today, or this session if it ran 10+ minutes
    const apMisses = {};
    let misses = 0;
    for (const cid of st.missed.values()) if (cid) apMisses[cid] = (apMisses[cid] || 0) + 1; else misses++;
    const step = nextStep({ misses, apMisses, lesson: st.open });
    const short = cfg.len <= 5; // after a 5-minute start, keeping going is the main button
    const stats = [[st.answered, 'questions'], [st.right, 'right'], !st.cards && blocks.some((b) => b.kind === 'lesson') ? [st.lessons, `lesson${st.lessons === 1 ? '' : 's'} done`] : [st.cards, 'cards']];
    return `<div class="fcs-done">
        ${sfIcon('focus', 64)}
        <h1 class="qb-h1">${mins} minute${mins === 1 ? '' : 's'}, done.</h1>
        <p>${st.ended ? 'You ended early. It all still counts as practice. ' : short ? 'Starting is the hard part, and you did it. ' : ''}${st.awayTotal >= 30 ? `${Math.max(0, mins - away)} of ${mins} minutes focused. ${away} min away.` : 'Focused the whole time.'}</p>
      </div>
      <div class="fcs-stats">${stats.map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>
      <div class="fcs-step"><span class="fcs-k">NEXT STEP</span><b>${esc(step.title)}</b><span>${esc(step.sub)}</span></div>
      <div class="fcs-btns c">${short ? '<button type="button" class="go green lg" id="more">Keep going: 10 more</button>' : ''}<a class="go ${short ? 'line' : 'green'} lg" href="${esc(step.href)}">${step.cta}</a>${short ? '' : '<button type="button" class="go line lg" id="more">10 more minutes</button>'}</div>
      <div class="fcs-wk">
        <div class="fcs-wk-h">${sfIcon('streak', 40)}<div><b>${streak ? `${streak}-day streak` : 'No streak yet'}</b><span>${counted ? 'Today counts. See you tomorrow.' : 'A 10-minute session or any practice question today keeps it going.'}</span></div></div>
        <div class="fcs-days">${week.map((w) => `<span class="${w.done ? 'on' : ''}${w.today ? ' today' : ''}"><i>${w.done ? CHECK : ''}</i>${w.lbl}</span>`).join('')}</div>
      </div>
      ${best || worst ? `<div class="fcs-notes">${best && best[1].c / best[1].t >= 0.6 ? `<div><b>Went well:</b> ${esc(best[0])}, ${best[1].c} of ${best[1].t} right.</div>` : ''}${worst && worst !== best && worst[1].c / worst[1].t < 0.75 ? `<div><b>Next time:</b> ${esc(worst[0])} still trips you up (${worst[1].c} of ${worst[1].t}).</div>` : ''}</div>` : ''}
      ${step.kind === 'stop' ? '' : '<p class="fcs-note c"><a href="#/dashboard">Stop here and go home</a></p>'}`;
  }

  root.innerHTML = '<div class="fcs-page"><header class="fcs-head"></header><main class="fcs-main"><div class="fcs-slot" data-s="top"></div><div class="fcs-slot" data-s="body"></div><div class="fcs-slot" data-s="foot"></div></main><div data-s="modal"></div></div>';
  const slot = (s) => root.querySelector(`.fcs-page [data-s="${s}"]`);

  function draw() {
    const ph = drawnPhase = st.done ? 'done' : clock.phase;
    const inSession = ph === 'session', playing = inSession && !st.between, cur = it();
    const inLesson = playing && cur.kind === 'lesson';
    const segs = blocks.filter((b) => !b.bonus).map((b, i) => ({ min: b.min, label: `${b.name} · ${b.min} min`, pct: ph === 'done' && !st.ended ? 100 : i < st.block ? 100 : i > st.block ? 0 : Math.round((100 * (st.item + (st.between ? 1 : 0))) / b.items.length), on: i === st.block && inSession }));
    root.querySelector('.fcs-head').innerHTML = `<div class="fcs-in">
        <span class="fcs-brand">${sfIcon('focus', 24)} Focus · ${cfg.len} min${friend ? ' together' : ''}</span>
        <div class="fcs-segs" aria-label="Plan progress" style="grid-template-columns:${segs.map((s) => `${Math.max(1, s.min)}fr`).join(' ')}">${segs.map((s) => `<div><span class="${s.on ? 'on' : ''}">${esc(s.label)}</span><i><b style="width:${s.pct}%"></b></i></div>`).join('')}</div>
        ${inSession ? `<div class="fcs-acts">${friend ? '' : `<button type="button" class="go line sm" id="pause">${st.paused ? 'Resume' : 'Pause'}</button>`}<button type="button" class="fcs-end" id="end">End early</button></div>` : ''}
      </div>`;
    const r = ring();
    slot('top').innerHTML = `${inSession && st.away ? `<div class="fcs-away" role="status"><span><b>Welcome back.</b> You were away for ${st.away >= 60 ? `${Math.round(st.away / 60)} min` : `${st.away} seconds`}. The timer kept going.</span><button type="button" class="go green sm" id="awayOk">Keep going</button></div>` : ''}${playing && blk().note && !st.item ? `<p class="fcs-swap" role="status">${esc(blk().note)}</p>` : ''}${ph !== 'done' ? `<div class="fcs-ring${inLesson ? ' sm' : ''}"><svg viewBox="0 0 196 196" aria-hidden="true"><circle class="fcs-ring-off" cx="98" cy="98" r="88" fill="none" stroke-width="6"/><circle class="fcs-ring-on" cx="98" cy="98" r="88" fill="none" stroke="${ph === 'break' ? '#f9a825' : st.paused ? '#9aa29d' : '#1f6b47'}" stroke-width="6" stroke-linecap="round" stroke-dasharray="552.92" stroke-dashoffset="${dash(r)}"/></svg>
          <div><span role="timer" aria-label="Time left">${fmt(r[0])}</span><small>${ph === 'break' ? 'break' : st.paused ? 'paused' : 'left'}</small></div></div>` : ''}`;
    const body = slot('body');
    root.querySelector('.fcs-page .fcs-main').classList.toggle('wide', inLesson);
    if (inLesson) { if (lesson?.item !== cur) { dropLesson(); mountLesson(body, cur); } }
    else {
      dropLesson();
      body.innerHTML = ph === 'done' ? doneHTML()
        : ph === 'break' ? `<div class="fcs-brk"><b>${BREAK_MIN}-minute break</b><p>Stand up, get some water, look at something far away. Your next block starts after.</p><button type="button" class="go line" id="skipBreak">Skip break</button></div>`
        : st.between ? `<div class="fcs-card c">${sfIcon('correct', 48)}<b class="big">${esc(blk().name)} done.</b><span>Next up: ${esc(blocks[st.block + 1].name)}${blocks[st.block + 1].min ? `, ${blocks[st.block + 1].min} min` : ''}${st.block === breakAfter ? `, after a ${BREAK_MIN}-minute break` : ''}</span><button type="button" class="go" id="cont">Continue</button></div>`
        : cur.kind === 'q' ? qHTML(cur) : cardHTML(cur);
    }
    slot('foot').innerHTML = inSession ? `<p class="fcs-foot">Block ${Math.min(st.block + 1, blocks.length)} of ${blocks.length} · ${esc(blk().name)} · ${cfg.sound === 'off' ? 'Sound off' : cfg.sound === 'rain' ? 'Rain' : 'Brown noise'}</p>` : '';
    const did = Math.floor(spent() / 60);
    slot('modal').innerHTML = st.endOpen && inSession ? `<div class="fcs-modal"><div role="dialog" aria-modal="true" aria-labelledby="endH"><b id="endH">End now?</b><p>${did >= 10 ? `You’ve done ${did} minutes. That still counts for your streak.` : `You’ve done ${did} minute${did === 1 ? '' : 's'}. Sessions under 10 minutes don’t count for the streak unless you answered questions.`}</p><button type="button" class="go green" id="keep">Keep going</button><button type="button" class="go line" id="endNow">End session</button></div></div>` : '';
    if (st.endOpen) root.querySelector('#keep')?.focus();
  }

  function closeEnd() { st.endOpen = false; if (!st.paused) clock.resume(); draw(); }
  const onClick = (e) => {
    audio?.ctx.resume?.(); // a session opened from a link has no click yet, so browsers hold the sound back
    const b = e.target.closest('button');
    if (!b) return;
    const cur = it();
    if (b.id === 'more') {
      save(planFor(10));
      history.replaceState(null, '', '#/focus/go');
      return window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
    if (st.done) return;
    if (b.dataset.ans != null && st.pick === null && cur.kind === 'q') {
      const k = +b.dataset.ans, ok = k === cur.q.answer, id = `${cur.ap || ''}|${cur.q.id}`;
      st.pick = k; st.answered++; if (ok) st.right++;
      if (ok) st.missed.delete(id); else st.missed.set(id, cur.ap || '');
      const s = (st.bySkill[cur.q.skill || cur.q.concept || cur.q.unit || blk().name] ||= { c: 0, t: 0 }); s.t++; if (ok) s.c++;
      if (cur.ap) recordAP(cur.ap, cur.q, ok); else store.recordAnswer(cur.q, ok);
      store.save();
      return draw();
    }
    if (b.id === 'next' || b.id === 'lessonNext' || (b.id === 'skipQ' && st.pick === null)) return advance(); // skipped questions aren't scored
    if (b.id === 'flip') { st.flipped = !st.flipped; return draw(); }
    if (b.dataset.know != null && cur.kind === 'card') {
      const d = store.data(), s = [...d.sets, ...BUILTIN_DECKS].find((x) => x.id === cur.set), ok = b.dataset.know === '1';
      // Due cards are rated Good or Again, the same as Review on the deck page. Extra practice doesn't change the schedule.
      if (s && cur.due) rateCard(s, cur.id, ok ? 3 : 1);
      else if (s) { const p = store.progress(s.id); p.studied = (p.studied || 0) + 1; p.last = Date.now(); d.activity[today()] = (d.activity[today()] || 0) + 1; store.save(); }
      st.cards++;
      return advance();
    }
    if (b.id === 'cont') return nextBlock();
    if (b.id === 'skipBreak') { clock.skipBreak(); return draw(); }
    if (b.id === 'pause') { st.paused = !st.paused; if (st.paused) clock.pause(); else clock.resume(); return draw(); }
    if (b.id === 'end') { st.endOpen = true; if (!friend) clock.pause(); return draw(); }
    if (b.id === 'keep') return closeEnd();
    if (b.id === 'endNow') return finish(true);
    if (b.id === 'awayOk') { st.away = 0; return draw(); }
  };
  const onKey = (e) => { if (e.key === 'Escape' && st.endOpen) closeEnd(); };
  root.addEventListener('click', onClick);
  root.addEventListener('keydown', onKey);

  function cleanup() {
    clearInterval(iv); dropLesson(); stopSound();
    document.removeEventListener('visibilitychange', onVis); root.removeEventListener('click', onClick); root.removeEventListener('keydown', onKey);
    document.body.classList.remove('focus-page');
  }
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
