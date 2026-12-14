// Finds a free-response question by id and says which courses show them. The question files load only when one is needed.
// Mechanics (js/content/mech/frq.js) is on. E&M (js/content/em/frq.js) is written but stays hidden while its FRQ_ON is false.
const SETS = {
  'ap-physics-c-mech': { prefix: 'mech-frq-', load: () => import('./mech/frq.js').then((m) => m.MECH_FRQS) },
  'ap-physics-c-em': { prefix: 'em-frq-', load: () => import('./em/frq.js').then((m) => m.FRQS.map((f) => ({ ...f, kind: m.FRQ_TYPES[f.type].name }))), on: () => import('./em/frq.js').then((m) => m.FRQ_ON) },
};
/** Units with free-response questions, so a lesson can mention them without loading the files. A test keeps this in step. */
export const FRQ_UNITS = { 'ap-physics-c-mech': [1, 2, 3, 4, 5, 6] };
/** The questions a course shows, in unit order. Empty for courses without any. */
export async function loadFrqs(cid) {
  const s = SETS[cid];
  return s && (!s.on || await s.on()) ? s.load() : [];
}
/** Every question written for a course, also the ones its pages don't list yet. Practice tests use these (js/content/practice-test.js). */
export const allFrqs = async (cid) => (SETS[cid] ? SETS[cid].load() : []);
/** One question by id, from any course (also one that is hidden from the lists), or null. */
export async function getFrq(id) {
  const s = Object.values(SETS).find((x) => String(id).startsWith(x.prefix));
  return s ? (await s.load()).find((f) => f.id === id) || null : null;
}

export const frqPoints = (f) => f.parts.reduce((n, p) => n + p.pts.length, 0);
/** Suggested time. Questions without their own time use the current exam's pace: 100 minutes for 40 points. */
export const frqMinutes = (f) => f.mins || Math.round(frqPoints(f) * 2.5);
/** "a", or "a (i)" when a letter has more than one part. Older questions have one letter for each part. */
export const partName = (f, i) => { const at = f.parts[i].at; return at ? `${at[0]}${at[1] ? ` (${at[1]})` : ''}` : 'abcdefgh'[i]; };
