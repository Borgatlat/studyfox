// Start a study-plan task, or hand today's open tasks to a focus session.
import { toast, newSeed } from './util.js';
import { store } from './store.js';
import { buildSet, keysFor, regen, SECTIONS } from './gen/index.js';
import { launchPractice } from './views/practice.js';
import { startFocus } from './views/focus.js';
import { planCourse } from './plan-data.js';
import { MOCK } from './plan.js';

const allKeys = (test) => Object.keys(SECTIONS[test]).flatMap((sec) => keysFor(test, sec));

// What each kind of task is in a focus session. The mini mock isn't one: it needs no feedback until the end.
function block(t) {
  const c = t.cid && planCourse(t.cid), base = { name: t.title.replace(/: \d+ .*$/, ''), min: t.min, n: t.n };
  if (t.kind === 'lesson') return { ...base, name: t.title, kind: 'lesson', cid: t.course, lid: t.lid };
  if (t.kind === 'cards') return { ...base, name: t.title, kind: 'cards', set: t.set };
  if (c) return { ...base, kind: 'ap', cid: c.id, ...(t.kind === 'practice' ? { unit: t.skill } : {}), ...(t.ids ? { name: t.title, only: t.ids } : {}) };
  if (t.kind === 'review') return { ...base, name: t.title, kind: 'review', test: t.test, ids: t.ids };
  return { ...base, kind: 'skill', test: t.test, sec: t.sec, skills: t.skill ? [t.skill] : null, mixed: t.kind === 'check' };
}
export const canFocus = (tasks) => tasks.filter((t) => !t.done && !(t.kind === 'mock' && !t.cid));
export function focusToday(tasks) {
  const list = canFocus(tasks);
  if (list.length) startFocus({ len: list.reduce((n, t) => n + t.min, 0), plan: list.map(block), noBreak: true });
}

export function startTask(t) {
  if (t.kind === 'lesson') { location.hash = `#/learn/${t.course}/${t.lid}`; return; }
  if (t.kind === 'cards') { location.hash = `#/flashcards/${encodeURIComponent(t.set)}`; return; }
  if (t.cid) return startFocus({ len: t.min, plan: [block(t)], noBreak: true });
  if (t.kind === 'review') {
    const questions = t.ids.filter((id) => store.data().mistakes[id]).map(regen).filter(Boolean);
    return questions.length ? launchPractice({ test: t.test, section: 'mixed', questions, title: 'Old misses' }) : toast('Those misses are already fixed.');
  }
  if (t.kind === 'practice') return launchPractice({ test: t.test, section: t.sec, keys: keysFor(t.test, t.sec, null, [t.skill]), count: t.n, title: `${t.skill} drill` });
  const mock = t.kind === 'mock', questions = buildSet({ test: t.test, keys: allKeys(t.test), count: t.n, seed: newSeed() });
  return launchPractice({ test: t.test, section: 'mixed', questions, title: mock ? MOCK : 'Quick check', timed: mock, feedback: !mock });
}
