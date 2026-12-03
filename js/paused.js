// The test or set in progress (data.inProgress), and one set aside (data.pausedTest) while a student does quick practice,
// like Retry or Try similar. When the quick one ends, the paused one comes back. Shared with the app. No DOM here.
// data.runTs: when either last changed, so two devices can agree (see mergeRuns).

const many = (r) => (r.modules || []).reduce((n, m) => n + (m.qids?.length || 0), 0) > 1;

/** Call before a new run takes over data.inProgress. A full test replaces everything (the student is asked first). */
export function setAside(d, kind, id) {
  const cur = d.inProgress;
  if (kind === 'exam') d.pausedTest = null;
  // Keep one: a full test beats a practice set, and the one already set aside stays. One-question runs aren't kept.
  else if (cur && cur.id !== id && (cur.kind === 'exam' || (!d.pausedTest && many(cur)))) d.pausedTest = cur;
  d.runTs = Date.now();
}

/** The current run is finished, ended or discarded. Returns the one that came back, or null. */
export function endRun(d) {
  d.inProgress = d.pausedTest || null;
  d.pausedTest = null;
  d.runTs = Date.now();
  return d.inProgress;
}

/** Two devices: the latest change wins, so a finished test doesn't come back. Without both times, keep whichever exists. */
export function mergeRuns(out, a, b) {
  const x = a.runTs || 0, y = b.runTs || 0, w = x >= y ? a : b, l = w === a ? b : a;
  const from = x && y ? w : w.inProgress ? w : l.inProgress ? l : w;
  out.inProgress = from.inProgress || null;
  out.pausedTest = from.pausedTest || null;
  if (x || y) out.runTs = Math.max(x, y);
}
