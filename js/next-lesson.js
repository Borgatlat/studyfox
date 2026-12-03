// What lesson comes next, and what finishing one saves. Shared by Home, the lesson page and Focus sessions. No DOM here.
import { store } from './store.js';
import { COURSES } from './content/courses.js';

const progressOf = (c, learned, when = 0) => {
  const done = c.lessons.filter((l) => learned[`${c.id}/${l.id}`]).length;
  const i = c.lessons.findIndex((l) => !learned[`${c.id}/${l.id}`]);
  const next = i >= 0 ? c.lessons[i] : null;
  return { c, done, next, nextNum: i + 1, href: next ? `#/learn/${c.id}/${next.id}` : `#/learn/${c.id}`, when };
};

/** Courses with at least one lesson done, most recent first, with the next lesson to open. */
export function myCourses(learned) {
  const last = {};
  for (const [k, t] of Object.entries(learned)) { const id = k.split('/')[0]; last[id] = Math.max(last[id] || 0, t); }
  return Object.keys(last).sort((a, b) => last[b] - last[a]).map((id) => {
    const c = COURSES.find((x) => x.id === id);
    return c ? progressOf(c, learned, last[id]) : null;
  }).filter(Boolean);
}

/** The next lesson in one course: { c, next, nextNum, … }, or null when there isn't one. */
export function nextIn(cid) {
  const c = COURSES.find((x) => x.id === cid), p = c && progressOf(c, store.data().learned || {});
  return p?.next ? p : null;
}

export function saveLessonDone(key, score) {
  const d = store.data();
  d.learned[key] = Date.now();
  (d.lessonState ||= {})[key] = { screen: 0, ts: Date.now(), score };
  store.save();
}
