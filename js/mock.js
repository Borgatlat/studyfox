// Mock exams: saving, making and scoring. Exams are saved in full on this device (localStorage, per account), not in the
// synced progress, because they're large and nothing can rebuild an AI question from an id. No DOM here.
import { store, today } from './store.js';
import { uid } from './util.js';
import { checkTyped } from './mock-math.js';
import { BATCH, MAX_Q } from './mock-rules.js';

export * from './mock-rules.js';

const KEY = 'sf_mock_', KEEP = 20;
const all = () => { const v = store.readLocal(KEY, null); return { exams: [], draft: null, ...(v && Array.isArray(v.exams) ? v : {}) }; };
const put = (v) => store.writeLocal(KEY, v);

export const exams = () => all().exams;
export const getExam = (id) => exams().find((e) => e.id === id) || null;
/** Returns false when the device has no room (or already has 20 exams and this one is new). */
export function saveExam(e) {
  const v = all(), i = v.exams.findIndex((x) => x.id === e.id);
  if (i < 0 && v.exams.length >= KEEP) return false;
  if (i < 0) v.exams.unshift(e); else v.exams[i] = e;
  return put(v);
}
export const full = () => exams().length >= KEEP;
export function removeExam(id) { const v = all(); v.exams = v.exams.filter((e) => e.id !== id); put(v); }

// The exam being set up or made, so a reload or a lost connection doesn't waste the student's turn. Never holds pages.
export const getDraft = () => all().draft;
export const saveDraft = (draft) => put({ ...all(), draft });

/** The outline entries to write. length: Shorter (half), Same, Longer (1.5x). topics: only these, or all when empty. */
export function pickItems(outline, { length = 'Same', topics = [] } = {}) {
  const only = outline.items.filter((q) => !topics.length || topics.includes(q.topic)), n0 = only.length;
  if (!n0) return [];
  const n = Math.max(1, Math.min(MAX_Q, Math.round(length === 'Shorter' ? n0 / 2 : length === 'Longer' ? n0 * 1.5 : n0)));
  // Spread over the whole test, then go around again for a longer one. Choices first, free response last, like a test.
  const out = Array.from({ length: n }, (_, i) => only[n < n0 ? Math.floor((i * n0) / n) : i % n0]);
  const rank = { mc: 0, short: 1, free: 2 };
  return out.map((q, i) => [q, i]).sort((a, b) => rank[a[0].type] - rank[b[0].type] || a[1] - b[1]).map(([q], i) => ({ slot: i + 1, ...q }));
}

/** Minutes for the exam: the printed time scaled to the new length, or an estimate. */
export function minutesFor(outline, items) {
  if (outline.minutes && outline.items.length) return Math.max(5, Math.round((outline.minutes * items.length) / outline.items.length));
  return Math.max(5, Math.ceil(items.reduce((s, q) => s + { mc: 1.5, short: 4, free: 10 }[q.type], 0)));
}

/**
 * Ask the server for the questions a draft still needs, 3 at a time and two calls at once, then try again for any that
 * were left out. Saves after every reply. send(body) is the server call. Returns 'done', 'stopped' or 'empty'.
 */
export async function makeQuestions(draft, { send, save = saveDraft, onProgress = () => {}, stopped = () => false }) {
  draft.questions ||= []; draft.tries ||= {};
  const have = () => new Set(draft.questions.map((q) => q.slot));
  let over = false, error = null;
  while (!over && !error && !stopped()) {
    const h = have(), todo = draft.items.filter((s) => !h.has(s.slot) && (draft.tries[s.slot] || 0) < 3);
    if (!todo.length) break;
    const groups = []; for (let i = 0; i < todo.length; i += BATCH) groups.push(todo.slice(i, i + BATCH));
    const work = async () => {
      while (groups.length && !over && !error && !stopped()) {
        const slots = groups.shift();
        try {
          const r = await send({ action: 'write', go: draft.go, class: draft.class, diff: draft.diff, slots, used: draft.questions.map((q) => q.stem) });
          const got = have();
          for (const q of r.questions) if (!got.has(q.slot)) draft.questions.push(q);
          for (const s of slots) draft.tries[s.slot] = (draft.tries[s.slot] || 0) + 1;
          save(draft); onProgress(draft);
        } catch (e) { if (e.data?.done) over = true; else error = e; }
      }
    };
    await Promise.all([work(), work()]);
  }
  if (error) throw error;
  if (stopped()) return 'stopped';
  return draft.questions.length ? 'done' : 'empty';
}

/** The finished exam, ready to save. Questions are numbered again in case some were left out. */
export function examFrom(draft) {
  const questions = [...draft.questions].sort((a, b) => a.slot - b.slot).map(({ slot, ...q }, i) => ({ n: i + 1, ...q }));
  return {
    id: uid(), title: `${draft.class}${draft.unit ? ` · ${draft.unit}` : ''}`, class: draft.class, unit: draft.unit, created: Date.now(), from: draft.from, diff: draft.diff,
    mode: draft.mode, minutes: draft.minutes || 0, outline: draft.outline, questions, short: draft.items.length - questions.length, run: null, demo: !!draft.demo,
  };
}

export const newRun = () => ({ answers: {}, marked: {}, hints: {}, checked: {}, self: {}, used: 0, done: 0 });
export const answered = (run, q) => { const a = run?.answers[q.n]; return q.type === 'mc' ? a != null : !!String(a ?? '').trim(); };

/**
 * Score one question: { state: 'right' | 'wrong' | 'part' | 'self', got, of }. 'self' means the student still has to
 * score it with the point guide (run.self[n] = [true, false, ...], one per guide entry).
 */
export function scoreQuestion(q, run) {
  const of = q.points, a = run.answers[q.n];
  if (q.type === 'mc') { const ok = a === q.answer; return { state: ok ? 'right' : 'wrong', got: ok ? of : 0, of }; }
  const auto = q.type === 'short' ? checkTyped(q, a) : null;
  if (auto === true) return { state: 'right', got: of, of };
  if (!answered(run, q)) return run.self[q.n] ? self(q, run.self[q.n]) : { state: q.type === 'short' ? 'wrong' : 'self', got: 0, of };
  if (run.self[q.n]) return self(q, run.self[q.n]); // part credit for the work, even when the final answer was wrong
  return auto === false ? { state: 'wrong', got: 0, of } : { state: 'self', got: 0, of };
}
function self(q, ticks) {
  const got = q.guide.reduce((n, g, i) => n + (ticks[i] ? g.points : 0), 0);
  return { state: got === q.points ? 'right' : got ? 'part' : 'wrong', got, of: q.points };
}

/** Whole exam: points, questions right, what's left to self-score, and each topic (weakest first). */
export function scoreExam(e) {
  const rows = e.questions.map((q) => ({ q, ...scoreQuestion(q, e.run) })), by = {};
  for (const r of rows) if (r.state !== 'self') { const t = (by[r.q.topic] ||= { topic: r.q.topic, got: 0, of: 0, right: 0, n: 0 }); t.got += r.got; t.of += r.of; t.n++; if (r.state === 'right') t.right++; }
  return {
    rows, right: rows.filter((r) => r.state === 'right').length, got: rows.reduce((n, r) => n + r.got, 0), of: rows.reduce((n, r) => n + r.of, 0),
    toScore: rows.filter((r) => r.state === 'self').length, topics: Object.values(by).map((t) => ({ ...t, p: Math.round((100 * t.got) / t.of) })).sort((a, b) => a.p - b.p),
  };
}
/** Topics under 80%. The exam is short, so this only picks what to practice; it doesn't label a skill. */
export const weakTopics = (score) => score.topics.filter((t) => t.p < 80).map((t) => t.topic);

/** Finish: stop the clock and count the answered questions toward the student's streak (not toward SAT, ACT or AP skills). */
export function finishExam(e) {
  if (e.run.done) return;
  e.run.done = Date.now();
  const n = e.questions.filter((q) => answered(e.run, q)).length, d = store.data();
  if (n) { d.activity[today()] = (d.activity[today()] || 0) + n; store.save(); }
  saveExam(e);
}
