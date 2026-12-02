// Best speed scores. Most modes: higher is better. Sprint is a time, so lower is better, and the two can't be
// compared. No DOM here: the sync code and the pages share it.
export const lowerIsBetter = (key) => String(key).startsWith('sprint|');
export const betterSpeed = (key, a, b) => (a == null ? b : b == null ? a : lowerIsBetter(key) ? Math.min(a, b) : Math.max(a, b));

/** For the Home and SAT hub cards: the latest points run, and the best for that same mode and length (never a sprint time). */
export function speedCard(speed) {
  const run = (speed?.runs || []).find((r) => r.key && !lowerIsBetter(r.key) && r.mode !== 'sprint');
  return { best: run ? speed.best?.[run.key] || run.score || 0 : 0, last: run?.score || 0 };
}
