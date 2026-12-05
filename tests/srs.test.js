// Flashcard spaced repetition: intervals, old progress, editing a deck mid-way, and two devices.
import assert from 'node:assert/strict';
import * as S from '../js/srs.js';

const fails = [];
function test(name, fn) { try { fn(); console.log(`  ok   ${name}`); } catch (e) { fails.push(name); console.log(`  FAIL ${name}: ${e.message.split('\n')[0]}`); } }
const T0 = new Date(2026, 11, 5, 15, 0).getTime(), H = 36e5, D = 864e5;
const days = (e, from) => Math.round((e.due - from) / D);
const deck = (n) => ({ id: 's', cards: Array.from({ length: n }, (_, i) => ({ t: `term ${i}`, d: `def ${i}` })) });

console.log('Intervals');
test('a new card: Again in a minute, Hard in 10, Good tomorrow, Easy in 4 days', () => {
  assert.equal(S.rate(null, 1, T0).due - T0, 60e3); assert.equal(S.rate(null, 2, T0).due - T0, 600e3);
  assert.equal(days(S.rate(null, 3, T0), new Date(2026, 11, 5, 4).getTime()), 1); assert.equal(S.rate(null, 4, T0).ivl, 4);
  assert.equal(S.rate(null, 1, T0).s, 'learn'); assert.equal(S.rate(null, 3, T0).s, 'review');
});
test('remembering it again and again spreads the gaps out, but never past a year', () => {
  let e = S.rate(null, 3, T0), t = T0; const gaps = [e.ivl];
  for (let i = 0; i < 12; i++) { t = e.due + H; e = S.rate(e, 3, t); gaps.push(e.ivl); }
  assert.deepEqual(gaps.slice(0, 5), [1, 3, 8, 20, 50]); assert.ok(gaps.every((g, i) => !i || g > gaps[i - 1] || g === 365)); assert.equal(gaps.at(-1), 365);
});
test('Hard grows slowly, Easy grows fast, and ease is kept in bounds', () => {
  const e = { s: 'review', ivl: 10, ease: 2.5, due: T0, reps: 3 };
  const h = S.rate(e, 2, T0), g = S.rate(e, 3, T0), y = S.rate(e, 4, T0);
  assert.ok(h.ivl === 12 && g.ivl === 25 && y.ivl > g.ivl); assert.equal(h.ease, 2.35); assert.equal(y.ease, 2.65);
  let x = e; for (let i = 0; i < 20; i++) x = S.rate({ ...x, s: 'review' }, 2, T0); assert.equal(x.ease, 1.3);
});
test('Hard, Good and Easy always give different gaps, shortest to longest', () => {
  for (const ivl of [1, 2, 3, 5, 10, 40]) for (const ease of [1.3, 2.5, 3]) { const e = { s: 'review', ivl, ease, due: T0 }; const [h, g, y] = [2, 3, 4].map((x) => S.rate(e, x, T0).ivl); assert.ok(h < g && g < y, `${ivl}/${ease}: ${h} ${g} ${y}`); }
});
test('forgetting a learned card: back in 10 minutes, counted as a lapse, easier next time', () => {
  const f = S.rate({ s: 'review', ivl: 30, ease: 2.5, due: T0, m: 2 }, 1, T0);
  assert.equal(f.s, 'learn'); assert.equal(f.due - T0, 600e3); assert.equal(f.lapses, 1); assert.equal(f.ease, 2.3); assert.equal(f.m, 0);
  assert.equal(S.rate(f, 3, T0 + 700e3).ivl, 1);
});
test('a review done late, and still known, counts for more', () => { const e = { s: 'review', ivl: 4, ease: 2.5, due: T0 }; assert.ok(S.rate(e, 3, T0 + 10 * D).ivl > S.rate(e, 3, T0).ivl); });
test('button labels', () => { assert.equal(S.nextText(null, 1, T0), '<1 min'); assert.equal(S.nextText(null, 2, T0), '10 min'); assert.equal(S.nextText(null, 3, T0), '1 day'); assert.equal(S.nextText({ s: 'review', ivl: 100, ease: 2.5, due: T0 }, 3, T0), '8 mo'); });
test('a reviewed card due tonight is due today, in the morning list', () => {
  const e = S.rate(null, 3, T0); assert.ok(!S.isDue(e, T0)); assert.ok(S.isDue(e, T0 + D - 2 * H)); assert.equal(new Date(e.due).getHours(), 4);
});

console.log('Decks');
test('ids are stable: same text gives the same id on every device, and copies of a card stay apart', () => {
  const a = S.cardIds(deck(3)), b = S.cardIds(deck(3)); assert.deepEqual(a, b); assert.equal(new Set(a).size, 3);
  const dup = S.cardIds({ cards: [{ t: 'x', d: 'y' }, { t: ' X ', d: 'y' }, { t: 'x', d: 'y', id: 'keep' }] }); assert.equal(dup[0] + '~2', dup[1]); assert.equal(dup[2], 'keep');
  assert.deepEqual(S.withIds(deck(2).cards).map((c) => c.id), S.cardIds(deck(2)));
});
test('old progress (by position) moves to the right cards, once, with stars', () => {
  const s = deck(5), p = { mastery: { 0: 2, 1: 1, 3: 0, 9: 2 }, starred: [1, 4, 9], studied: 7 };
  const { ids } = S.prepare(s, p, T0);
  assert.equal(p.cards[ids[0]].m, 2); assert.equal(p.cards[ids[0]].s, 'review'); assert.ok(p.cards[ids[0]].due > T0 && p.cards[ids[0]].due < T0 + 5 * D);
  assert.equal(p.cards[ids[1]].ivl, 1); assert.ok(!p.cards[ids[3]] && !p.cards[ids[2]]); assert.equal(Object.keys(p.cards).length, 2);
  assert.deepEqual(p.stars, [ids[1], ids[4]]); assert.equal(p.v, 2); assert.equal(p.studied, 7);
  assert.equal(S.counts(ids, p, T0).fresh, 3); assert.equal(S.counts(ids, p, T0).due, 0);
  const again = JSON.stringify(p); S.prepare(s, p, T0 + D); assert.deepEqual(p.cards, JSON.parse(again).cards);
  assert.equal(S.newToday({ s: p }, T0), 0); // moving old progress doesn't use today's new cards
});
test('editing a deck mid-way: adding, removing or moving cards keeps each card’s progress', () => {
  const s = { cards: S.withIds(deck(4).cards) }, p = {}; let { ids } = S.prepare(s, p, T0);
  p.cards[ids[2]] = S.rate(null, 4, T0); p.stars = [ids[3]]; S.legacy(p, ids); assert.deepEqual(p.mastery, { 2: 2 }); assert.deepEqual(p.starred, [3]);
  s.cards = [{ t: 'new', d: 'card' }, s.cards[3], s.cards[2], s.cards[0]]; // card 1 deleted, a new one first, the rest moved
  ({ ids } = S.prepare(s, p, T0));
  assert.equal(p.cards[ids[2]].m, 2); assert.deepEqual(p.mastery, { 2: 2 }); assert.deepEqual(p.starred, [1]); assert.ok(!p.cards[ids[0]]);
  s.cards[2] = { ...s.cards[2], d: 'fixed a typo' }; ({ ids } = S.prepare(s, p, T0)); assert.equal(p.cards[ids[2]].m, 2); // an id survives an edit
});
test('a deck edited the old way, before it had ids, keeps progress for cards that didn’t change', () => {
  const s = deck(3), p = {}; let { ids } = S.prepare(s, p, T0); p.cards[ids[1]] = S.rate(null, 3, T0);
  s.cards.unshift({ t: 'first', d: 'now' }); ({ ids } = S.prepare(s, p, T0)); assert.equal(p.cards[ids[2]].s, 'review'); assert.deepEqual(p.mastery, { 2: 1 });
});
test('what to study: due learning first, then reviews (most overdue first), then new up to the daily limit, then soon', () => {
  const s = deck(30), p = {}; const { ids } = S.prepare(s, p, T0);
  p.cards[ids[5]] = { s: 'review', ivl: 3, due: T0 - 2 * D }; p.cards[ids[6]] = { s: 'review', ivl: 3, due: T0 - 5 * D }; p.cards[ids[7]] = { s: 'learn', due: T0 - 1 };
  p.cards[ids[8]] = { s: 'learn', due: T0 + 5 * 60e3 }; p.cards[ids[9]] = { s: 'review', ivl: 9, due: T0 + 3 * D };
  const q = S.queue(ids, p, T0, 3); assert.deepEqual(q, [ids[7], ids[6], ids[5], ids[0], ids[1], ids[2], ids[8]]);
  assert.deepEqual(S.queue(ids, p, T0, 0).length, 4); assert.deepEqual(S.counts(ids, p, T0), { due: 4, fresh: 25, learned: 1, total: 30 }); assert.equal(S.nextDue(ids, p, T0), T0 + 3 * D);
});
test('new cards are capped across decks for the day', () => {
  const a = { cards: { x: { first: '2026-12-05' }, y: { first: '2026-12-05' }, z: { first: '2026-12-04' } } };
  assert.equal(S.newToday({ a, b: { cards: { w: S.rate(null, 3, T0) } } }, T0), 3);
});
test('a miss in Learn, Test or Match brings a learned card back today, and leaves new ones new', () => {
  const e = { s: 'review', ivl: 20, due: T0 + 10 * D, m: 2 }; assert.equal(S.missed(e, T0).due, T0); assert.equal(S.missed(e, T0).ivl, 20); assert.equal(S.missed(null, T0).s, undefined);
});
test('two devices: each card keeps its latest copy', () => {
  const a = { x: { ts: 5, ivl: 3 }, y: { ts: 1, ivl: 1 } }, b = { x: { ts: 2, ivl: 9 }, y: { ts: 4, ivl: 7 }, z: { ts: 1 } };
  assert.deepEqual(S.mergeCards(a, b), { x: { ts: 5, ivl: 3 }, y: { ts: 4, ivl: 7 }, z: { ts: 1 } }); assert.deepEqual(S.mergeCards(undefined, b), b); assert.deepEqual(S.mergeCards(a, undefined), a);
});

if (fails.length) { console.log(`${fails.length} flashcard test(s) failed.`); process.exit(1); }
console.log('Spaced repetition OK.');
