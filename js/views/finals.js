// The finals plan page: your classes, what you need on each final, and what to study each day until then.
// The math and the days are in js/finals.js. The fox can write what to do in each session (js/fox/api.js askFoxFinals).
import { esc, toast } from '../util.js';
import { store } from '../store.js';
import { dayKey } from '../days.js';
import { COURSES } from '../content/courses.js';
import { addDays, daysBetween } from '../plan.js';
import { ALL_DAYS, FINAL_MINS, MAX_AHEAD, MAX_FINALS, buildFinals, isDone, missed, outlook, problems, ptCoursesOf } from '../finals.js';
import { askFoxFinals } from '../fox/api.js';
import { confirmBox } from '../tools.js';
import { sfIcon } from '../ui/icon.js';

const DAY = { MO: 'Mon', TU: 'Tue', WE: 'Wed', TH: 'Thu', FR: 'Fri', SA: 'Sat', SU: 'Sun' };
const KIND = { learn: 'Learn', practice: 'Practice', test: 'Practice test', review: 'Light review' };
const CHECK = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2 L5 8.6 L9.5 3.6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const nice = (k, o = { weekday: 'short', month: 'short', day: 'numeric' }) => new Date(`${k}T12:00`).toLocaleDateString(undefined, o);
const inDays = (n) => (n === 1 ? 'tomorrow' : `in ${n} days`);
const norm = (t) => t.trim().toLowerCase().replace(/^ap\s+/, '').replace(/[^a-z0-9]+/g, ' ').trim();
const courseFor = (name) => COURSES.find((c) => c.title.toLowerCase() === name.trim().toLowerCase()) || COURSES.find((c) => norm(c.title) === norm(name) && /^ap\b/i.test(name) === !!c.ap) || null;
const LINES = /[\n;]+/;

const fresh = () => ({ list: [], days: [...ALL_DAYS], mins: 45, by: 'plain', built: 0, sessions: [] });
export const finalsPlan = () => { const p = store.data().finals; return p?.list?.length ? p : null; };
function save(p) { store.data().finals = { ...p, ts: Date.now() }; store.save(); }

/** Today's open and finished sessions, for Home. */
export function finalsToday() {
  const p = finalsPlan(), today = dayKey();
  return p?.built ? p.sessions.filter((s) => s.date === today).map((s) => ({ ...s, name: p.list.find((f) => f.id === s.f)?.name || '', done: isDone(s) })) : [];
}

/** The finals planner at the top of Home: the next final and today's studying, or an invitation to make a plan. */
export function finalsCardHTML() {
  const p = finalsPlan(), today = dayKey(), open = (p?.list || []).filter((f) => f.date >= today).sort((a, b) => a.date.localeCompare(b.date)), next = open[0];
  if (!next) return `<section class="hd-fin" aria-labelledby="hdFin"><div class="hd-fin-t"><span class="hd-fin-k">${sfIcon('calendar', 24)} Finals study planner</span><h2 id="hdFin">${p ? 'Any more finals? Plan the next one.' : 'Finals coming up? Plan them here.'}</h2>
    <p>Add your finals. See the score you need on each one, and get a short list of what to study each day.</p><div class="hd-fin-b"><a class="go green" href="#/finals">Make my finals plan</a><a class="go line" href="#/practice-test">Build a practice test</a></div><small>Practice tests are for AP Physics C: Mechanics, E&amp;M, or both.</small></div></section>`;
  const n = daysBetween(today, next.date), now = finalsToday(), todo = now.filter((s) => !s.done), pt = open.find((f) => ptCoursesOf(f).length), ready = p.built && p.sessions.length;
  const say = n === 0 ? 'Your final is today. Good luck!' : !ready ? 'Next: make your day-by-day plan.' : todo.length ? `Today: ${todo.map((s) => `${s.name}, ${s.min} min`).join('; ')}.` : now.length ? 'Done for today.' : 'No studying planned today.';
  return `<section class="hd-fin" aria-labelledby="hdFin"><div class="hd-fin-t"><span class="hd-fin-k">${sfIcon('calendar', 24)} Finals study planner</span><h2 id="hdFin">${esc(next.name)} final ${n === 0 ? 'today' : inDays(n)}</h2>
    <p><b>${esc(say)}</b>${n ? ` ${esc(outlook(next).text)}` : ''}</p><div class="hd-fin-b"><a class="go green" href="#/finals">${ready ? 'Open my finals plan' : 'Finish my finals plan'}</a>${pt ? `<a class="go line" href="#/practice-test?final=${encodeURIComponent(pt.id)}">Take a practice test</a>` : ''}</div></div>
    ${open.length > 1 ? `<ul class="hd-fin-l">${open.slice(0, 4).map((f) => { const d = daysBetween(today, f.date); return `<li><b>${esc(f.name)}</b><span>${nice(f.date)} · ${d === 0 ? 'today' : inDays(d)}</span></li>`; }).join('')}</ul>` : ''}</section>`;
}

export function finalsView(root) {
  let edit = finalsPlan() ? null : 'new', errs = {}, form = null, busy = false, alive = true, note = '';
  const plan = () => ({ ...fresh(), ...(store.data().finals || {}) });
  const blank = () => ({ name: '', grade: '', weight: '', goal: '90', date: '', topics: '' });
  const formOf = (f) => ({ name: f.name, grade: String(f.grade), weight: String(f.weight), goal: String(f.goal), date: f.date, topics: (f.topics || []).join('\n') });
  const read = (x) => ({ name: x.name.trim().slice(0, 60), grade: x.grade === '' ? NaN : +x.grade, weight: x.weight === '' ? NaN : +x.weight, goal: x.goal === '' ? NaN : +x.goal, date: x.date });

  const field = (id, label, attrs, hint = '') => `<label class="fin-f f-${id}"><span>${label}</span><input id="fin-${id}" data-k="${id}" ${attrs} value="${esc(form[id])}" ${errs[id] ? 'aria-invalid="true"' : ''} aria-describedby="fin-${id}-n"><small id="fin-${id}-n" class="${errs[id] ? 'bad' : ''}">${errs[id] || hint}</small></label>`;
  function preview() {
    const f = read(form), p = problems(f, dayKey());
    if (p.grade || p.weight || p.goal) return 'Type your grade, what the final is worth and your goal to see the score you need.';
    return outlook(f).text;
  }
  function formHTML() {
    form ||= edit === 'new' ? blank() : formOf(plan().list.find((f) => f.id === edit));
    const c = courseFor(form.name), today = dayKey();
    return `<form class="fin-form" id="finForm" novalidate><h2>${edit === 'new' ? 'Add a final' : `Change ${esc(form.name)}`}</h2>
      <div class="fin-grid">
        ${field('name', 'Class', 'type="text" list="finCourses" maxlength="60" autocomplete="off" placeholder="Biology"')}
        ${field('date', 'Date of the final', `type="date" min="${addDays(today, 1)}" max="${addDays(today, MAX_AHEAD)}"`)}
        ${field('grade', 'Your grade now (%)', 'type="number" inputmode="decimal" min="0" max="120" step="any" placeholder="87"', 'Before the final.')}
        ${field('weight', 'What the final is worth (%)', 'type="number" inputmode="decimal" min="1" max="100" step="any" placeholder="20"', 'It’s in your syllabus.')}
        ${field('goal', 'Grade you want (%)', 'type="number" inputmode="decimal" min="1" max="120" step="any"', 'For the whole class.')}
      </div>
      <datalist id="finCourses">${COURSES.filter((x) => x.ap || ['algebra-1', 'geometry', 'precalc', 'biology', 'chemistry', 'physics'].includes(x.id)).map((x) => `<option value="${esc(x.title)}"></option>`).join('')}</datalist>
      <p class="fin-need" id="finNeed" role="status">${esc(preview())}</p>
      <label class="fin-f f-topics"><span>What’s on it? <em>Optional</em></span><textarea id="fin-topics" data-k="topics" rows="5" placeholder="One topic on each line. Put the hardest first.">${esc(form.topics)}</textarea></label>
      <p class="fin-fill" id="finFill">${c?.lessons?.length ? `<button type="button" class="fin-link" id="finTopics">Use StudyFox’s ${c.lessons.length} topics for ${esc(c.title)}</button>` : ''}</p>
      <div class="fin-btns"><button type="submit" class="go green">${edit === 'new' ? 'Add this final' : 'Save'}</button>${plan().list.length ? '<button type="button" class="go line" id="finCancel">Cancel</button>' : ''}</div></form>`;
  }

  function sessionHTML(p, s, now) {
    const f = p.list.find((x) => x.id === s.f), c = COURSES.find((x) => x.id === f?.cid), done = isDone(s);
    const lesson = c && s.topics?.map((t) => c.lessons.find((l) => l.title === t)).find(Boolean);
    const pt = s.kind !== 'learn' && s.kind !== 'review' && f && ptCoursesOf(f).length ? `#/practice-test?final=${encodeURIComponent(f.id)}` : '';
    const href = pt || (!c ? '' : s.kind === 'learn' && lesson ? `#/learn/${c.id}/${lesson.id}` : c.ap ? `#/ap/${c.id}` : `#/learn/${c.id}`);
    const link = pt ? (s.kind === 'test' ? 'Take the practice test' : 'Build a short practice test') : !c ? '' : s.kind === 'learn' && lesson ? 'Open the lesson' : c.ap ? 'Open practice questions' : 'Open the course';
    return `<li class="fin-s${done ? ' done' : ''}"><button type="button" role="checkbox" class="pln-cb" data-tick="${esc(s.id)}" aria-checked="${done}" aria-label="Done: ${esc(f?.name || '')}, ${KIND[s.kind]}"><i>${done ? CHECK : ''}</i></button>
      <div><b>${esc(f?.name || '')}</b><span class="fin-k">${KIND[s.kind]} · ${s.min} min</span><p>${esc(s.text)}</p>${href && now ? `<a href="${href}">${link}</a>` : ''}</div></li>`;
  }
  function daysHTML(p, today) {
    const late = missed(p, today), keys = [...new Set([...p.sessions.map((s) => s.date), ...p.list.map((f) => f.date)])].filter((k) => k >= today).sort();
    return `${late.length ? `<div class="pln-moved" role="status"><b>${late.length === 1 ? 'One study session' : `${late.length} study sessions`} didn’t get done.</b> That’s fine. Make the plan again and the time you have left is split up fresh.<div class="fin-btns"><button type="button" class="go" data-build>Fix my plan</button></div></div>` : ''}
      ${p.left?.length ? `<p class="pln-n fin-warn"><b>No study day before:</b> ${p.left.map((id) => esc(p.list.find((f) => f.id === id)?.name || '')).filter(Boolean).join(', ')}. Add a study day above, then make the plan again.</p>` : ''}
      ${p.tip ? `<p class="fin-tip"><b>From your fox:</b> ${esc(p.tip)}</p>` : ''}
      <ol class="fin-days">${keys.map((k) => { const l = p.sessions.filter((s) => s.date === k), ex = p.list.filter((f) => f.date === k); return `<li class="fin-day${k === today ? ' today' : ''}"><h3>${k === today ? 'Today' : k === addDays(today, 1) ? 'Tomorrow' : nice(k, { weekday: 'long' })}<span>${nice(k, { month: 'short', day: 'numeric' })}</span></h3>
        ${ex.map((f) => `<p class="fin-exam">${sfIcon('calendar', 24)} <b>${esc(f.name)} final</b></p>`).join('')}${l.length ? `<ul>${l.map((s) => sessionHTML(p, s, k === today)).join('')}</ul>` : ''}</li>`; }).join('')}</ol>`;
  }

  function draw(focus) {
    const p = plan(), today = dayKey(), list = [...p.list].sort((a, b) => a.date.localeCompare(b.date)), open = list.filter((f) => f.date > today), total = p.sessions.filter((s) => s.date >= today && !isDone(s)).reduce((n, s) => n + s.min, 0);
    root.innerHTML = `<div class="pln fin sf-wrap">
      <div class="pln-title">${sfIcon('calendar', 56)}<div class="grow"><h1 class="qb-h1">Finals study planner</h1><p class="pln-sub">Add your finals. See the score you need on each one, and what to study each day.</p></div></div>
      ${list.length ? `<section class="pln-sec"><div class="pln-sh"><h2>Your finals</h2>${edit == null && list.length < MAX_FINALS ? '<button type="button" class="go line sm" id="finAdd">Add a final</button>' : ''}</div>
        <ul class="fin-list">${list.map((f) => { const o = outlook(f), past = f.date <= today, n = daysBetween(today, f.date); return `<li><div class="fin-li"><b>${esc(f.name)}</b><span>${nice(f.date)}${n === 0 ? ', today. Good luck!' : past ? ', done' : `, ${inDays(n)}`} · ${f.grade}% now · final is ${f.weight}%</span><p class="o-${o.level}">${esc(o.text)}</p></div>
          <div class="fin-lb">${!past && ptCoursesOf(f).length ? `<a class="fin-link fin-pt" href="#/practice-test?final=${encodeURIComponent(f.id)}" aria-label="Practice test for ${esc(f.name)}">Practice test</a>` : ''}<button type="button" class="fin-link" data-edit="${esc(f.id)}" aria-label="Change ${esc(f.name)}">Change</button><button type="button" class="fin-link bad" data-rm="${esc(f.id)}" aria-label="Remove ${esc(f.name)}">Remove</button></div></li>`; }).join('')}</ul></section>` : ''}
      ${edit != null ? formHTML() : ''}
      <section class="fin-ptb"><div><h2>AP Physics C practice tests</h2><p>Pick the units and topics on your final, for Mechanics, E&amp;M or both. Choose how many multiple-choice and free-response questions, and how long. Then see your weak points.</p></div><a class="go line" href="#/practice-test">Build a practice test</a></section>
      ${open.length && edit == null ? `<section class="pln-sec"><h2>Your study time</h2>
        <div class="fin-time"><div><h3 class="pln-k">MINUTES A DAY</h3><div class="pln-chips" role="group" aria-label="Minutes a day">${FINAL_MINS.map((m) => `<button type="button" class="pln-o" data-mins="${m}" aria-pressed="${m === p.mins}">${m}</button>`).join('')}</div></div>
          <div><h3 class="pln-k">WHICH DAYS</h3><div class="pln-days" role="group" aria-label="Study days">${ALL_DAYS.map((k) => `<button type="button" data-day="${k}" aria-pressed="${p.days.includes(k)}">${DAY[k]}</button>`).join('')}</div></div>
          <div><h3 class="pln-k">WHO WRITES IT</h3><div class="fin-by" role="group" aria-label="Who writes the plan">${[['plain', 'StudyFox', 'Ready right away. No AI.'], ['fox', 'My fox (AI)', 'More detail for each session. Uses one of today’s fox questions.']].map(([k, t, d]) => `<button type="button" class="pln-o" data-by="${k}" aria-pressed="${k === p.by}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>
            <p class="pln-n">${p.by === 'fox' ? 'Your fox gets the class names, topics and dates, never your grades. StudyFox still picks the days and does the math.' : 'A lower grade to fix, a bigger final and a closer date all get more time.'}</p></div></div>
        <div class="fin-btns"><button type="button" class="go green lg" data-build ${busy || !p.days.length ? 'disabled' : ''}>${busy ? 'Your fox is writing it…' : p.built ? 'Make the plan again' : 'Make my plan'}</button><span role="status">${!p.days.length ? 'Pick at least one day.' : busy ? 'This can take up to a minute.' : p.built && p.stale ? 'You changed something. Make the plan again to use it.' : esc(note)}</span></div></section>` : ''}
      ${p.built && p.sessions.length && edit == null ? `<section class="pln-sec" id="finPlan"><h2>Day by day <span class="fin-sum">${total ? `${total >= 90 ? `About ${Math.round(total / 30) / 2} hours` : `${total} minutes`} to go` : 'All done'}</span></h2>${daysHTML(p, today)}</section>` : ''}
      <p class="pln-n fin-foot">Studying for the SAT, ACT or an AP exam? <a href="#/plan">Use the study plan</a>.</p></div>`;
    if (focus) root.querySelector(focus)?.focus({ preventScroll: focus[0] === '[' });
  }

  async function build() {
    const p = plan(), today = dayKey();
    const { sessions, left } = buildFinals(p, today, p.sessions.filter(isDone));
    const next = { ...p, sessions, left, built: Date.now(), stale: false, tip: '' };
    note = '';
    if (p.by === 'fox') {
      const ask = sessions.filter((s) => !isDone(s)).slice(0, 45), name = (id) => p.list.find((f) => f.id === id);
      busy = true; draw();
      try {
        const r = await askFoxFinals({
          classes: p.list.filter((f) => f.date > today).map((f) => ({ name: f.name, date: f.date, topics: f.topics, level: ['hard', 'out'].includes(outlook(f).level) ? 'hard' : 'ok' })),
          sessions: ask.map((s) => ({ name: name(s.f).name, date: s.date, min: s.min, kind: s.kind, topics: s.topics })),
        });
        const texts = new Map(ask.map((s, i) => [s.id, r.items[i]]));
        next.sessions = sessions.map((s) => (texts.get(s.id) ? { ...s, text: texts.get(s.id) } : s));
        next.tip = r.tip || ''; next.built = Date.now();
      } catch (e) { note = `${e.message} This is StudyFox’s own plan instead.`; }
      busy = false;
    }
    if (plan().ts !== p.ts) { note = 'Your finals changed while this was being made. Make the plan again.'; if (alive) draw(); return; }
    save(next);
    if (!alive) return;
    draw();
    root.querySelector('#finPlan')?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  const change = (o) => { const p = plan(); save({ ...p, ...o, stale: !!p.built }); note = ''; };

  root.addEventListener('submit', (e) => {
    if (e.target.id !== 'finForm') return;
    e.preventDefault();
    const f = read(form); errs = problems(f, dayKey());
    const bad = Object.keys(errs)[0];
    if (bad) return draw(`#fin-${bad}`);
    const p = plan(), isNew = edit === 'new';
    Object.assign(f, { id: isNew ? Date.now().toString(36) : edit, cid: courseFor(f.name)?.id || '', topics: [...new Set(form.topics.split(LINES).map((t) => t.replace(/^[-•*\s]+/, '').trim().slice(0, 80)).filter(Boolean))].slice(0, 30) });
    change({ list: isNew ? [...p.list, f] : p.list.map((x) => (x.id === edit ? f : x)) });
    edit = null; form = null; errs = {};
    draw('#finAdd');
  });
  root.addEventListener('input', (e) => {
    const k = e.target.dataset?.k;
    if (!k || !form) return;
    form[k] = e.target.value;
    if (errs[k]) { delete errs[k]; e.target.removeAttribute('aria-invalid'); const n = root.querySelector(`#fin-${k}-n`); if (n) { n.textContent = ''; n.className = ''; } }
    root.querySelector('#finNeed').textContent = preview();
    if (k === 'name') { const c = courseFor(form.name); root.querySelector('#finFill').innerHTML = c?.lessons?.length ? `<button type="button" class="fin-link" id="finTopics">Use StudyFox’s ${c.lessons.length} topics for ${esc(c.title)}</button>` : ''; }
  });
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b || busy) return;
    const p = plan();
    if (b.id === 'finAdd') { edit = 'new'; form = null; errs = {}; return draw('#fin-name'); }
    if (b.id === 'finCancel') { edit = null; form = null; errs = {}; return draw('#finAdd'); }
    if (b.id === 'finTopics') { form.topics = courseFor(form.name).lessons.map((l) => l.title).join('\n'); const t = root.querySelector('#fin-topics'); t.value = form.topics; t.focus(); return toast('Delete the ones that aren’t on your final.'); }
    if (b.dataset.edit) { edit = b.dataset.edit; form = null; errs = {}; return draw('#fin-name'); }
    if (b.dataset.rm) {
      const f = p.list.find((x) => x.id === b.dataset.rm);
      if (!(await confirmBox(`Remove ${esc(f.name)}? Its study sessions go too.`, { ok: 'Remove', danger: true }))) return;
      change({ list: p.list.filter((x) => x !== f), sessions: p.sessions.filter((s) => s.f !== f.id) });
      if (!finalsPlan()) { edit = 'new'; form = null; }
      return draw();
    }
    if (b.dataset.mins) { change({ mins: +b.dataset.mins }); return draw(`[data-mins="${b.dataset.mins}"]`); }
    if (b.dataset.day) { const k = b.dataset.day; change({ days: p.days.includes(k) ? p.days.filter((x) => x !== k) : [...p.days, k] }); return draw(`[data-day="${k}"]`); }
    if (b.dataset.by) { change({ by: b.dataset.by }); return draw(`[data-by="${b.dataset.by}"]`); }
    if ('build' in b.dataset) return build();
    if (b.dataset.tick) { const now = Date.now(); save({ ...p, sessions: p.sessions.map((s) => (s.id === b.dataset.tick ? { ...s, tick: isDone(s) ? -now : now } : s)) }); return draw(`[data-tick="${CSS.escape(b.dataset.tick)}"]`); }
  });
  draw();
  return () => { alive = false; };
}
