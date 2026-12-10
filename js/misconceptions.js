// Mistake record: when a student picks a wrong choice that is tagged with a mistake (js/content/em/mistakes.js),
// that mistake is counted, so they can practice it later. Three right answers in a row on questions that test the
// same mistake mark it fixed. Stored as store.data().misconceptions = { [id]: { n, last, qids, fixed, streak } }.
// No DOM; callers save the store.

const KEEP = 10;
const box = (d) => (d.misconceptions ||= {});

/** A wrong pick fell for mistake `id` on question `qid`. */
export function noteMistake(d, id, qid, now = Date.now()) {
  if (!id) return;
  const m = (box(d)[id] ||= { n: 0, last: 0, qids: [], fixed: false, streak: 0 });
  m.n++; m.last = now; m.fixed = false; m.streak = 0;
  m.qids = [String(qid), ...m.qids.filter((x) => x !== String(qid))].slice(0, KEEP);
}

/** A right answer on a question whose wrong choices test these mistakes. Only mistakes already on record move. */
export function noteRight(d, ids, now = Date.now()) {
  for (const id of new Set(ids)) {
    const m = box(d)[id];
    if (!m || m.fixed) continue;
    m.streak = (m.streak || 0) + 1; m.last = now;
    if (m.streak >= 3) m.fixed = true;
  }
}

/** Unfixed mistakes, most frequent first (then most recent). */
export const openMistakes = (d, n = 99) => Object.entries(d.misconceptions || {}).filter(([, m]) => !m.fixed)
  .sort((a, b) => b[1].n - a[1].n || b[1].last - a[1].last).slice(0, n).map(([id, m]) => ({ id, ...m }));

/** Combine two devices' records: the copy changed last wins, and the count never goes down. */
export function mergeMisconceptions(a = {}, b = {}) {
  const out = { ...b };
  for (const k in a) {
    const x = a[k], y = out[k];
    out[k] = !y ? x : { ...((x.last || 0) >= (y.last || 0) ? x : y), n: Math.max(x.n || 0, y.n || 0) };
  }
  return out;
}
