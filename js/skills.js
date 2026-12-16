// Skill history: the last 10 answers for each skill, and the one rule for how a skill is going.
// Used by Progress, Home, the question bank, Review, Focus, the tutor and the app. No DOM here.
//
// data.skillLog[key] = [{ ts, right }, …], oldest first. Keys: "SAT|math|Circles", "ACT|english|…" (same as skillStats)
// and "AP|ap-bio|Unit 2: …".
export const KEEP = 10;
export const ENOUGH = 5;

export const apKey = (cid, unit) => `AP|${cid}|${unit}`;

/** Add one answer. Times are kept unique within a skill, because a whole test is saved in the same millisecond. */
export function logAnswer(d, key, right, now = Date.now()) {
  const list = ((d.skillLog ||= {})[key] ||= []), last = list[list.length - 1];
  list.push({ ts: last && last.ts >= now ? last.ts + 1 : now, right: right ? 1 : 0 });
  if (list.length > KEEP) list.splice(0, list.length - KEEP);
}

/** Two devices: every answer from both, in time order, newest 10 kept. */
export function mergeSkillLog(a = {}, b = {}) {
  const out = {};
  for (const k of new Set([...Object.keys(b || {}), ...Object.keys(a || {})])) {
    const all = [...(b?.[k] || []), ...(a?.[k] || [])];
    out[k] = [...new Map(all.map((x) => [x.ts, x])).values()].sort((p, q) => p.ts - q.ts).slice(-KEEP);
  }
  return out;
}

/** The rule: fewer than 5 answers "Not enough yet", under 60% "Weak", 60 to 79% "Shaky", 80% and up "Good". */
export function level(c, t) {
  if (!(t >= ENOUGH)) return { id: 'none', label: 'Not enough yet', tone: '' };
  if (c / t < 0.6) return { id: 'weak', label: 'Weak', tone: 'low' };
  if (c / t < 0.8) return { id: 'shaky', label: 'Shaky', tone: 'mid' };
  return { id: 'good', label: 'Good', tone: 'good' };
}
// Rounded down, so 79.9% never shows as "80%, Shaky".
export const percent = (c, t) => (t ? Math.floor((100 * c) / t + 1e-9) : null);

/**
 * How a skill is going now: { c, t, p, level, recent }. Uses the last 10 answers once there are at least 5 of them.
 * Until then it uses all answers so far (kept since before the history existed), and recent is false.
 */
export function skillNow(d, key) {
  const log = d.skillLog?.[key] || [], all = d.skillStats?.[key];
  const recent = log.length >= ENOUGH || !(all?.t > log.length);
  const c = recent ? log.filter((x) => x.right).length : all.c, t = recent ? log.length : all.t;
  return { c, t, p: percent(c, t), level: level(c, t), recent };
}

/** Change over time, from real answers only: the 5 before the latest 5, against the latest 5. null until there are 10. */
export function skillChange(d, key) {
  const log = d.skillLog?.[key] || [];
  if (log.length < KEEP) return null;
  const sum = (l) => l.reduce((n, x) => n + x.right, 0), before = sum(log.slice(0, 5)), now = sum(log.slice(5));
  return { before, now, diff: now - before };
}

/** Every skill tried in a test or AP class: prefix "SAT", "ACT" or "AP|ap-bio". Lowest first, "Not enough yet" last. */
export function skillList(d, prefix) {
  const keys = new Set([...Object.keys(d.skillStats || {}), ...Object.keys(d.skillLog || {})].filter((k) => k.startsWith(`${prefix}|`)));
  return [...keys].map((key) => {
    const [test, sec, ...rest] = key.split('|');
    return { key, test, sec, skill: rest.join('|'), ...skillNow(d, key), change: skillChange(d, key) };
  }).filter((s) => s.t && s.skill && s.skill !== 'undefined')
    .sort((a, b) => (a.level.id === 'none') - (b.level.id === 'none') || a.c / a.t - b.c / b.t || b.t - a.t || a.skill.localeCompare(b.skill));
}

/** Skills to work on (Weak or Shaky), lowest first. */
export const weakSkills = (d, prefix) => skillList(d, prefix).filter((s) => s.level.id === 'weak' || s.level.id === 'shaky');

// ---------- Skill ratings (like chess Elo; Pelánek 2016) ----------
// One number per skill for the hardest questions the student can handle. A question's difficulty (1 to 4, or
// easy/medium/hard) is its rating too. Hard questions answered right move it a lot, easy ones barely do, and the change
// gets smaller as answers add up. data.skillElo[key] = { r, n }.
const HARD = { easy: -1, medium: 0, hard: 1 };
export const difficultyOf = (q) => (typeof q === 'number' ? (q - 2.5) * 0.8 : HARD[String(q || '').toLowerCase()] ?? 0);
/** p = the chance of getting a question of this difficulty right. */
export const chanceRight = (r, diff) => 1 / (1 + Math.exp(-(r - diff)));
export function rate(d, key, right, difficulty) {
  const s = ((d.skillElo ||= {})[key] ||= { r: 0, n: 0 }), b = difficultyOf(difficulty);
  const k = 1.2 / (1 + 0.08 * s.n);
  s.r = +(s.r + k * ((right ? 1 : 0) - chanceRight(s.r, b))).toFixed(3); s.n++;
  return s;
}
/** The rating as a word: which questions they'd get right about 7 times in 10. */
export function ratingWord(r) { return r >= 1.6 ? 'hard' : r >= 0.6 ? 'medium-hard' : r >= -0.4 ? 'medium' : r >= -1.4 ? 'easy-medium' : 'easy'; }
/** For the fox: "Percents: handles medium (12 answers)". */
export function ratingText(d, prefix) {
  return Object.entries(d.skillElo || {}).filter(([k, v]) => k.startsWith(`${prefix}|`) && v.n >= 3).sort((a, b) => a[1].r - b[1].r).slice(0, 8)
    .map(([k, v]) => `${k.split('|').slice(2).join('|')}: handles ${ratingWord(v.r - 0.85)} questions (${v.n} answers)`).join('; ');
}

// ---------- Practice test scores ----------
/** Full practice tests with a real total, oldest first: [{ ts, score, title, id }]. */
export const testScores = (d, test) => (d.attempts || []).filter((a) => a.kind === 'exam' && a.test === test && a.headline != null && /Total|Composite/.test(a.headlineLabel || ''))
  .map((a) => ({ ts: a.date, score: a.headline, title: a.title, id: a.id })).sort((a, b) => a.ts - b.ts);

/**
 * Start, now and goal. "Start" is the last test taken before the range began, or the first one in it.
 * Scores are never estimated between tests. change is null until there are two different tests.
 */
export function scoreStory(scores, from, goal) {
  if (!scores.length) return { points: [], start: null, now: null, change: null, left: null, goal };
  const i = Math.max(0, scores.findLastIndex((s) => s.ts <= from));
  const points = scores.slice(i), start = points[0], now = points[points.length - 1];
  return { points, start, now, change: points.length > 1 ? now.score - start.score : null, left: goal ? Math.max(0, goal - now.score) : null, goal };
}
