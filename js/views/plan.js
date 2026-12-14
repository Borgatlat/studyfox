// The study plan page and its one-minute setup (canvas: StudyPlan, PlanSetup). The planning itself is in js/plan.js.
import { esc, toast } from '../util.js';
import { store } from '../store.js';
import { COURSES } from '../content/courses.js';
import { mainExamDate } from '../content/ap-exam-dates.js';
import { myStudying } from '../studying.js';
import { dayKey } from '../days.js';
import { PLAN_MINS, addDays, daysBetween, studyDays, taskDone, validDate } from '../plan.js';
import { currentPlan, planCourse, planInputs, removePlan, setPlan, tick } from '../plan-data.js';
import { canFocus, focusToday, startTask } from '../plan-start.js';
import { confirmBox } from '../tools.js';
import { sfIcon } from '../ui/icon.js';

const WD = [['MO', 'Mon'], ['TU', 'Tue'], ['WE', 'Wed'], ['TH', 'Thu'], ['FR', 'Fri'], ['SA', 'Sat'], ['SU', 'Sun']];
const D = (k) => new Date(`${k}T12:00`);
const nice = (k, o = { weekday: 'short', month: 'short', day: 'numeric' }) => D(k).toLocaleDateString(undefined, o);
const nameOf = (test) => planCourse(test)?.title || test;
const daysText = (days) => { const l = WD.filter(([k]) => days.includes(k)).map(([, t]) => t); return l.length === 7 ? 'every day' : l.join() === 'Mon,Tue,Wed,Thu,Fri' ? 'Mon to Fri' : l.join(', '); };
const CHECK = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.2 L5 8.6 L9.5 3.6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const some = (n, w) => `${n} ${w}${n === 1 || w === 'more' ? '' : 's'}`;

export function planSetupView(root) {
  const s = store.data().settings, old = store.data().plan && !store.data().plan.off ? store.data().plan : null, today = dayKey();
  const mine = myStudying();
  const tests = [...new Set([...(old ? [old.test] : []), ...mine, 'SAT', 'ACT'])].filter((t) => t === 'SAT' || t === 'ACT' || planCourse(t));
  const more = COURSES.filter((c) => c.ap && !tests.includes(c.id));
  // Dates we know: the one saved in Settings for their main test, and the AP exam dates.
  const dateFor = (t) => { const k = planCourse(t) ? mainExamDate(t) : t === (s.focus || 'SAT') ? s.testDate : ''; return validDate(k) && k >= today ? k : ''; };
  const first = old?.test || mine[0] || s.focus || 'SAT';
  const st = { test: tests.includes(first) ? first : 'SAT', days: old?.days || ['MO', 'TU', 'WE', 'TH', 'FR'], mins: old?.mins || 20 };
  st.date = old && old.date >= today ? old.date : dateFor(st.test);

  function draw() {
    const ok = validDate(st.date), gap = ok ? daysBetween(today, st.date) : 0, n = ok ? studyDays(st, today).length : 0;
    const far = gap > 365, problem = !ok ? 'Pick your test date.' : gap < 1 ? 'Pick a date after today.' : far ? 'Pick a date within a year.' : !st.days.length ? 'Pick at least one study day.' : !n ? 'None of your days come before the test. Add one more.' : '';
    const known = planInputs(store.data(), { test: st.test }).skills.filter((x) => x.level !== 'none').length;
    const ap = planCourse(st.test), filled = ok && st.date === dateFor(st.test);
    root.innerHTML = `<div class="pln sf-wrap">
      <div class="pln-title">${sfIcon('plan', 56)}<div><h1 class="qb-h1">${old ? 'Change your study plan' : 'Make your study plan'}</h1><p class="pln-sub">Four quick answers. Then we tell you what to do each day.</p></div></div>
      <div class="pln-cols"><section class="pln-form">
        <div><h2 class="pln-k">WHAT IT’S FOR</h2><div class="pln-chips" role="group" aria-label="Test">${[...tests, ...(tests.includes(st.test) ? [] : [st.test])].map((t) => `<button type="button" class="pln-o" data-test="${esc(t)}" aria-pressed="${t === st.test}">${esc(nameOf(t))}</button>`).join('')}</div>
          <label class="pln-more">Another AP class <select id="plMore"><option value="">Choose one</option>${more.map((c) => `<option value="${esc(c.id)}">${esc(c.title)}</option>`).join('')}</select></label></div>
        <div><h2 class="pln-k">WHEN IS THE TEST</h2><div class="pln-date"><input type="date" id="plDate" aria-label="Test date" value="${esc(st.date)}" min="${addDays(today, 1)}" max="${addDays(today, 365)}"><span role="status" class="${problem && (!ok || gap < 1 || far) ? 'bad' : ''}">${ok && gap >= 1 && !far ? `${gap === 1 ? 'Tomorrow' : `${gap} days from today`} (${nice(st.date)})` : problem}</span></div>
          <p class="pln-n">${filled ? (ap ? 'Filled in from the College Board’s AP schedule. Check it with your school.' : 'Filled in from your settings.') : `Today is ${nice(today)}.`}</p></div>
        <div><h2 class="pln-k">MINUTES A DAY</h2><div class="pln-mins" role="group" aria-label="Minutes a day">${PLAN_MINS.map((m) => `<button type="button" class="pln-o" data-mins="${m}" aria-pressed="${m === st.mins}"><b>${m}</b><span>min</span></button>`).join('')}</div></div>
        <div><h2 class="pln-k">WHICH DAYS</h2><div class="pln-days" role="group" aria-label="Study days">${WD.map(([k, t]) => `<button type="button" data-day="${k}" aria-pressed="${st.days.includes(k)}">${t}</button>`).join('')}</div><p class="pln-n">Test day itself is only a 5-minute warm-up.</p></div>
      </section>
      <aside class="pln-side"><div class="pln-sum"><h2>Your plan</h2><dl>${[['For', nameOf(st.test)], ['Test', ok && gap > 0 ? nice(st.date) : 'Not set'], ['Study days', problem ? 0 : n], ['Minutes a day', st.mins], ['Up to', problem ? '0 min' : `${(n * st.mins).toLocaleString()} min`]].map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
        <button type="button" class="go pln-go" id="plGo" ${problem ? 'disabled' : ''}>${old ? 'Save changes' : 'Build my plan'}</button>${problem ? `<p class="pln-bad" role="status">${problem}</p>` : ''}</div>
        <div class="pln-box"><h3>What you get</h3><ul><li>A short task list for each day, never over your minutes.</li><li>Weak skills first: a lesson when we have one, then practice.</li><li>Retries of questions you missed.</li><li>A mini mock on the last study day before the test${ap ? ' (a mixed check for AP)' : ''}.</li></ul>
          <p>${known ? `It starts from the ${some(known, ap ? 'unit' : 'skill')} we can already rate.` : 'We can’t rate your skills yet, so day 1 starts with a quick check.'}</p></div>
        ${old ? '<button type="button" class="pln-rm" id="plOff">Remove my plan</button>' : ''}</aside></div></div>`;
  }
  root.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'plGo') { setPlan(st); location.hash = '#/plan'; return; }
    if (b.id === 'plOff') { if (await confirmBox('Remove your study plan? Your answers, scores and streak stay.', { ok: 'Remove', danger: true })) { removePlan(); location.hash = '#/plan'; } return; }
    let sel;
    if (b.dataset.test) { if (b.dataset.test !== st.test) { st.test = b.dataset.test; st.date = dateFor(st.test); } sel = `[data-test="${st.test}"]`; }
    else if (b.dataset.mins) { st.mins = +b.dataset.mins; sel = `[data-mins="${st.mins}"]`; }
    else if (b.dataset.day) { const k = b.dataset.day; st.days = st.days.includes(k) ? st.days.filter((x) => x !== k) : [...st.days, k]; sel = `[data-day="${k}"]`; } else return;
    draw(); root.querySelector(sel)?.focus();
  });
  root.addEventListener('change', (e) => {
    if (e.target.id === 'plMore' && e.target.value) { st.test = e.target.value; st.date = dateFor(st.test); draw(); root.querySelector('#plMore').focus(); }
    if (e.target.id === 'plDate') { st.date = e.target.value; draw(); root.querySelector('#plDate').focus(); }
  });
  draw();
}

// What happened to a missed day, in plain words. Shown on the plan and on Home.
export function movedHTML(m, mins) {
  if (!m) return '';
  const who = m.missed.length === 1 ? nice(m.missed[0], { weekday: 'long' }) : `${m.missed.length} study days`;
  return `<div class="pln-moved" role="status"><b>You missed ${who}. The plan moved with you.</b><ul>${m.carried ? `<li>${some(m.carried, 'open task')} ${m.carried === 1 ? 'is' : 'are'} on today’s list now.</li>` : ''}${m.later ? `<li>${some(m.later, 'more')} ${m.later === 1 ? 'is' : 'are'} on your next days.</li>` : ''}${m.off.length ? `<li>To stay at ${mins} minutes a day, this came off: ${m.off.map(esc).join('; ')}.</li>` : ''}</ul></div>`;
}

export function planView(root) {
  let week = 0;
  function draw() {
    const p = currentPlan();
    const empty = (h, t, b) => { root.innerHTML = `<div class="pln sf-wrap"><div class="pln-empty">${sfIcon('plan', 64)}<h1 class="qb-h1">${h}</h1><p>${t}</p><a class="go lg" href="#/plan/setup">${b}</a><span>Takes about a minute.</span><p class="pln-n pln-fin">School finals coming up? <a href="#/finals">Make a finals plan</a> from your grades.</p></div></div>`; };
    if (!p) return empty('No plan yet', 'Tell us your test date. We’ll tell you what to do each day.', 'Make my plan');
    if (p.over) return empty('Your test date has passed', `Your ${esc(nameOf(p.plan.test))} plan ended on ${nice(p.plan.date)}. We hope it went well.`, 'Make a new plan');
    const { plan, today, built, tasks } = p, left = daysBetween(today, plan.date), total = tasks.reduce((n, t) => n + t.min, 0), done = tasks.filter((t) => t.done).reduce((n, t) => n + t.min, 0);
    const next = tasks.find((t) => !t.done), foc = canFocus(tasks), focMin = foc.reduce((n, t) => n + t.min, 0);
    const after = built.days.find((x) => x.key > today && x.tasks.length);
    const c = planCourse(plan.test), skills = planInputs(store.data(), plan).skills, counts = [['weak', 'Weak', 'low'], ['shaky', 'Shaky', 'mid'], ['good', 'Good', 'good'], ['none', 'Not enough yet', '']].map(([id, l, t]) => [skills.filter((x) => x.level === id).length, l, t]).filter(([n]) => n);
    const hero = next ? { k: 'Next up', h: next.title, m: `About ${next.min} min`, w: `<em>Why this${next === tasks[0] ? ' first' : ''}:</em> ${esc(next.why)}` }
      : { k: 'Today', h: tasks.length ? 'Done for today.' : left ? 'Rest day.' : 'Test day. Good luck.', m: tasks.length ? `${total} minutes, ${some(tasks.length, 'task')}.` : 'Nothing planned.', w: after ? `<em>${nice(after.key, { weekday: 'long' })}:</em> ${esc(after.tasks[0].title)}` : '' };
    // Seven days at a time. This week starts on Monday, so missed and finished days stay in view.
    const mon = addDays(today, -((D(today).getDay() + 6) % 7)), weeks = Math.floor(daysBetween(mon, plan.date) / 7);
    week = Math.min(week, weeks);
    const cells = Array.from({ length: 7 }, (_, i) => {
      const k = addDays(mon, week * 7 + i), past = k < today, b = built.days.find((x) => x.key === k), snap = plan.snaps?.[k];
      const list = k === today ? tasks : past ? (snap?.tasks || []).map((t) => ({ ...t, done: taskDone(store.data(), plan, t) })) : b?.tasks || [];
      const began = k >= dayKey(new Date(plan.ts)) || !!snap, missed = past && began && p.look.missed.includes(k);
      const kind = k === today ? 'today' : missed ? 'missed' : past ? 'past' : b?.kind || 'out';
      const tag = { today: left ? 'Today' : 'Today, test day', missed: 'Missed. Tasks moved.', test: 'Test day', rest: 'Rest day' }[kind] || '';
      const show = missed ? [] : list;
      const msg = missed ? 'What was open is on your next days.' : k === plan.date ? 'One short warm-up. Nothing new today.' : kind === 'out' ? 'After your test.' : !show.length ? (past ? '' : 'Nothing planned.') : '';
      return `<div class="pln-day ${kind}"><div class="pln-dh"><b>${nice(k, { weekday: 'short' })}</b><span>${nice(k, { month: 'short', day: 'numeric' })}</span><em>${tag}</em></div>${msg ? `<p>${msg}</p>` : ''}
        ${show.map((t) => { const now = k === today; return `<div class="pln-t${t.done ? ' done' : ''}">${now ? `<button type="button" role="checkbox" class="pln-cb" data-tick="${esc(t.id)}" aria-checked="${!!t.done}" aria-label="${t.done === 'work' ? 'Done from your work' : t.done ? 'Done' : 'Mark done'}: ${esc(t.title)}" ${t.done === 'work' ? 'disabled' : ''}><i>${t.done ? CHECK : ''}</i></button><button type="button" class="pln-tn" data-go="${esc(t.id)}">${esc(t.title)}</button>` : `<span class="pln-dot">${t.done ? CHECK : ''}</span><span class="pln-tn">${esc(t.title)}</span>`}<span class="pln-tm">${t.min} min</span></div>`; }).join('')}
        ${show.length && !past ? `<small>${k === today ? `${done} of ${total} min done` : `${show.reduce((n, t) => n + t.min, 0)} min`}</small>` : ''}</div>`;
    });
    root.innerHTML = `<div class="pln sf-wrap">
      <div class="pln-title">${sfIcon('plan', 56)}<div class="grow"><h1 class="qb-h1">Your study plan</h1><p class="pln-sub">${esc(nameOf(plan.test))} on ${nice(plan.date)}. Up to ${plan.mins} min a day, ${daysText(plan.days)}.</p></div><a class="go line" href="#/plan/setup">Change</a></div>
      ${movedHTML(p.moved, plan.mins)}
      <div class="pln-top"><div class="pln-hero"><span class="k">${hero.k}</span><b>${esc(hero.h)}</b><span class="pln-hm">${hero.m}</span>${hero.w ? `<p>${hero.w}</p>` : ''}<div class="pln-acts">${next ? `<button type="button" class="pln-w" data-go="${esc(next.id)}">Start</button>` : ''}${foc.length ? `<button type="button" class="pln-u" id="plFocus">Do ${foc.length === tasks.length ? 'today’s' : 'the other'} ${focMin} minutes as a focus session</button>` : ''}</div></div>
        <div class="pln-stat"><div class="pln-big"><b>${left}</b><span>day${left === 1 ? '' : 's'} to your test</span></div><span>${tasks.length ? `Today: ${done} of ${total} min done` : 'Nothing planned today'}</span><span class="pln-bar"><i style="width:${total ? Math.round((100 * done) / total) : 0}%"></i></span>
          <div class="pln-sk"><h2 class="pln-k">YOUR ${skills.length} ${c ? 'UNITS' : 'SKILLS'}</h2>${counts.map(([n, l, t]) => `<div><b>${n}</b><span class="prg-tag ${t}">${l}</span></div>`).join('')}<a href="#/progress">See each one</a></div></div></div>
      <section class="pln-sec"><div class="pln-sh"><h2>${week ? `Week of ${nice(addDays(mon, week * 7), { month: 'short', day: 'numeric' })}` : 'This week'}</h2>${weeks ? `<span><button type="button" class="go line sm" data-wk="-1" ${week ? '' : 'disabled'}>Earlier</button><button type="button" class="go line sm" data-wk="1" ${week < weeks ? '' : 'disabled'}>Later</button></span>` : ''}</div><div class="pln-week">${cells.join('')}</div>
        <p class="pln-n">Today’s list stays the same until tomorrow. Later days change as your answers come in.</p></section>
      ${built.unreached.length ? `<p class="pln-n"><b>No time before the test for:</b> ${built.unreached.map(esc).join(', ')}. <a href="#/plan/setup">Add minutes or days</a> to fit more.</p>` : ''}
      <details class="pln-box pln-how"><summary>How we decide</summary><ul><li>Skills are rated from your last 10 answers: under 60% Weak, 60 to 79% Shaky, 80% and up Good. Fewer than 5 answers is “Not enough yet”.</li><li>Weak skills get the first turn, then Shaky, then ones we can’t rate yet. Then they take turns.</li><li>A lesson comes first when we have one that fits your minutes. Then practice, your oldest misses and flashcards.</li><li>Times are estimates: 1½ minutes a question, 3 flashcards a minute.</li><li>Tasks tick off by themselves when you do the work, anywhere on StudyFox.</li><li>If you miss a day, its open lessons and practice move to your next days. Flashcards come off first.</li></ul></details><p class="pln-n pln-fin">School finals coming up? <a href="#/finals">Make a finals plan</a> from your grades.</p></div>`;
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const p = currentPlan(), id = b.dataset.go || b.dataset.tick, t = p?.tasks?.find((x) => x.id === id);
    if (b.id === 'plFocus') return focusToday(p.tasks);
    if (b.dataset.wk) { week = Math.max(0, week + +b.dataset.wk); draw(); (root.querySelector(`[data-wk="${b.dataset.wk}"]:not(:disabled)`) || root.querySelector('[data-wk]:not(:disabled)'))?.focus(); return; }
    if (id && !t) { toast('It’s a new day. Here’s today’s list.'); return draw(); }
    if (b.dataset.go) return startTask(t);
    if (b.dataset.tick) { tick(id, !t.done); draw(); [...root.querySelectorAll('[data-tick]')].find((x) => x.dataset.tick === id)?.focus(); }
  });
  draw();
}
