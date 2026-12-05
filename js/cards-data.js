// Flashcard progress for the pages: rating cards, what's due, stars. The rules are in js/srs.js. No DOM here.
import { store, today } from './store.js';
import { BUILTIN_DECKS } from './content/decks.js';
import { NEW_PER_DAY, counts, legacy, missed, newToday, prepare, queue, rate } from './srs.js';

export const findDeck = (id) => BUILTIN_DECKS.find((d) => d.id === id) || store.getSet(id);
/** { ids, p } for a deck, with old progress moved over. */
export const deckProg = (set, now = Date.now()) => prepare(set, store.progress(set.id), now);
/** New cards still allowed today, across every deck. */
export const freshLeft = (now = Date.now()) => Math.max(0, NEW_PER_DAY - newToday(store.data().setProgress, now));
/** The cards to study in a deck now. */
export const deckQueue = (set, now = Date.now()) => { const { ids, p } = deckProg(set, now); return queue(ids, p, now, freshLeft(now)); };
/** Due today, new, learned and total for a deck. New is only what today's limit still allows. */
export function deckCounts(set, now = Date.now()) {
  const { ids, p } = deckProg(set, now), c = counts(ids, p, now);
  return { ...c, ready: c.due + Math.min(c.fresh, freshLeft(now)) };
}

const touch = (set, p, ids, n = 1) => {
  const d = store.data();
  p.studied = (p.studied || 0) + n; p.last = Date.now();
  d.activity[today()] = (d.activity[today()] || 0) + n; // flashcards count toward the streak
  legacy(p, ids);
  store.save();
};
/** Again (1), Hard (2), Good (3) or Easy (4). */
export function rateCard(set, id, grade, now = Date.now()) {
  const { ids, p } = deckProg(set, now);
  p.cards[id] = rate(p.cards[id], grade, now);
  touch(set, p, ids);
}
/** A Learn answer: right moves the card's Learn level up, wrong sends it back and, if it was learned, makes it due today. */
export function learnCard(set, id, ok, now = Date.now()) {
  const { ids, p } = deckProg(set, now), e = p.cards[id];
  p.cards[id] = ok ? { ...(e || {}), m: Math.min(2, (e?.m || 0) + 1), ts: now } : missed(e, now);
  if (!p.cards[id].s) p.cards[id].first ||= today(); // a card first seen in Learn counts as started
  touch(set, p, ids);
}
/** Test or Match: misses only. */
export function missCards(set, idList, now = Date.now()) {
  if (!idList.length) return;
  const { ids, p } = deckProg(set, now);
  for (const id of idList) p.cards[id] = missed(p.cards[id], now);
  legacy(p, ids); store.save();
}
export const learnLevel = (set, id) => deckProg(set).p.cards[id]?.m || 0;
export function resetLearn(set) { const { ids, p } = deckProg(set); for (const e of Object.values(p.cards)) e.m = 0, e.ts = Date.now(); legacy(p, ids); store.save(); }
export function resetDeck(set) { const { ids, p } = deckProg(set); p.cards = {}; p.session = null; legacy(p, ids); store.save(); }
export function toggleStar(set, id) { const { ids, p } = deckProg(set); p.stars = p.stars.includes(id) ? p.stars.filter((x) => x !== id) : [...p.stars, id]; legacy(p, ids); store.save(); return p.stars.includes(id); }

/** Your decks (yours, plus free decks you've opened), with what's due, most due first. */
export function dueDecks(now = Date.now()) {
  const d = store.data(), mine = [...d.sets, ...BUILTIN_DECKS.filter((s) => d.setProgress[s.id]?.last)].filter((s) => s.cards?.length);
  return mine.map((set) => ({ set, ...deckCounts(set, now) })).sort((a, b) => b.due - a.due || b.ready - a.ready);
}
/** Cards due today across your decks (not counting new ones). */
export const dueToday = (now = Date.now()) => dueDecks(now).reduce((n, x) => n + x.due, 0);
