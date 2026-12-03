// Question bank questions for Study Party. SAT and ACT come from the numbered bank (including questions added in the admin
// console, without the ones hidden there). AP and physics come from the Supabase table ap_questions. So edits in Supabase show up here.
import { regen } from '../gen/index.js';
import { bank } from '../gen/bank.js';
import { COURSES } from '../content/courses.js';
import { PHYSICS, isPhysics } from '../party.js';
import { apCounts, apQuestions, pickAP } from './ap.js';

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/** AP classes that have questions: [course]. */
export const apWithQuestions = async () => { const n = await apCounts(); return COURSES.filter((c) => c.ap && n[c.id]); };
export const physicsIn = (list) => list.filter((c) => isPhysics(c.id)).map((c) => c.id);

/** cfg: { test: 'SAT' | 'ACT' | 'AP', section, ap, diff }. Returns next(n), which resolves to up to n new questions. */
export function questionSource(cfg) {
  let left = null, pool = null;
  const hard = (q) => cfg.diff === 'mixed' || q.difficulty === +cfg.diff;
  return async function next(n) {
    if (cfg.test === 'AP') {
      if (!pool) {
        const ids = cfg.ap === PHYSICS ? physicsIn(await apWithQuestions()) : [cfg.ap];
        const all = (await Promise.all(ids.map(async (cid) => (await apQuestions(cid)).map((q) => ({ ...q, cid }))))).flat();
        pool = all.filter(hard); if (!pool.length) pool = all;
        left = new Set(pool.map((q) => q.id));
      }
      if (left.size < Math.min(n, pool.length)) pool.forEach((q) => left.add(q.id));
      const got = pickAP(pool.filter((q) => left.has(q.id)), n);
      got.forEach((q) => left.delete(q.id));
      return got.map((q) => ({ ...q, uid: `ap${q.id}`, ap: true, type: 'mc', skill: q.concept || q.unit }));
    }
    if (!pool) pool = bank(cfg.test).filter((e) => e.section === cfg.section && hard(e)).map((e) => e.id);
    const out = [];
    for (let i = 0; out.length < n && i < n + 20 && pool.length; i++) {
      if (!left?.length) left = shuffle([...pool]);
      const q = regen(left.pop());
      if (q && !out.some((x) => x.uid === q.uid)) out.push(q);
    }
    return out;
  };
}
