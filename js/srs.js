// Spaced repetition for flashcards: each card comes back right before it would be forgotten. No DOM here, and the clock is
// passed in, so it's tested (tests/srs.test.js) and the app can share it.
//
// Cards have stable ids, so adding, removing or moving a card never moves progress to another card. A card without an id gets
// one from its text, which is the same on every device. Progress for each card is kept in setProgress[set].cards[id]:
//   { s: 'learn' | 'review', due (ms), ivl (days), ease, reps, lapses, first (day it was first studied), m (Learn mode level 0-2), ts }
// setProgress.mastery and .starred (by card position) are still written for the iPhone app, which reads them.
import { hashStr } from './util.js';
import { dayKey } from './days.js';

export const NEW_PER_DAY = 20;     // new cards a day, across all decks, so the pile stays small
export const KNOWN_DAYS = 4;       // a card is "learned" once it's scheduled this many days or more out
const MIN = 60e3, DAY = 864e5, START_EASE = 2.5, MAX_IVL = 365;

// ---------- Ids ----------
const clean = (s) => String(s ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
const fromText = (c) => `h${hashStr(`${clean(c.t)}\u0001${clean(c.d)}`).toString(36)}`;
/** One id per card, in order. Cards with the same text get ~2, ~3. */
export function cardIds(set) {
  const seen = new Map();
  return (set.cards || []).map((c) => {
    if (c.id) return c.id;
    const base = fromText(c), n = (seen.get(base) || 0) + 1;
    seen.set(base, n);
    return n === 1 ? base : `${base}~${n}`;
  });
}
/** The cards with their ids written in, for saving a deck. */
export const withIds = (cards) => { const ids = cardIds({ cards }); return cards.map((c, i) => ({ ...c, id: ids[i] })); };

// ---------- Scheduling ----------
const endOfDay = (now) => { const d = new Date(now); d.setHours(23, 59, 59, 999); return +d; };
/** Due by tonight (so a card due at 8 pm shows up in the morning list). */
export const isDue = (e, now) => !!e && e.due <= endOfDay(now);
// Lands a review in the morning of the day it's due, so it's ready all that day.
const onDay = (now, days) => { const d = new Date(now + days * DAY); d.setHours(4, 0, 0, 0); return +d; };

/**
 * The card's next state. grade: 1 Again, 2 Hard, 3 Good, 4 Easy. A new card or one being learned comes back in minutes until
 * Good or Easy. A learned card's gap grows with its ease, which drops a little each time it's hard or forgotten.
 */
export function rate(e, grade, now) {
  const base = { ease: START_EASE, reps: 0, lapses: 0, ivl: 0, m: 0, first: dayKey(new Date(now)), ...e, reps: (e?.reps || 0) + 1, ts: now };
  if (!e || e.s !== 'review') {
    if (grade === 1) return { ...base, s: 'learn', due: now + MIN };
    if (grade === 2) return { ...base, s: 'learn', due: now + 10 * MIN };
    const ivl = grade === 4 ? 4 : 1;
    return { ...base, s: 'review', ivl, due: onDay(now, ivl), m: Math.max(base.m, grade === 4 ? 2 : 1) };
  }
  const d = Math.max(1, e.ivl || 1), late = Math.max(0, (now - e.due) / DAY); // a late review that was still known counts for more
  if (grade === 1) return { ...base, s: 'learn', due: now + 10 * MIN, ivl: 1, lapses: (e.lapses || 0) + 1, ease: Math.max(1.3, base.ease - 0.2), m: 0 };
  // Hard < Good < Easy, always at least a day apart.
  const good = Math.round(Math.max(d + 1, (d + late / 2) * base.ease)), hard = Math.min(good - 1, Math.round(Math.max(d + 1, d * 1.2)));
  const ivl = Math.min(MAX_IVL, grade === 2 ? Math.max(1, hard) : grade === 3 ? good : Math.max(good + 1, Math.round((d + late) * base.ease * 1.3)));
  const ease = grade === 2 ? Math.max(1.3, base.ease - 0.15) : grade === 4 ? base.ease + 0.15 : base.ease;
  return { ...base, s: 'review', ivl, ease, due: onDay(now, ivl), m: grade >= 3 ? Math.max(base.m, ivl >= KNOWN_DAYS ? 2 : 1) : base.m };
}

/** "<1 min", "10 min", "3 days", "2 mo": when a card comes back after each grade, for the buttons. */
export function nextText(e, grade, now) {
  const ms = rate(e, grade, now).due - now;
  if (ms < 2 * MIN) return '<1 min';
  if (ms < 60 * MIN) return `${Math.round(ms / MIN)} min`;
  const days = Math.max(1, Math.round(ms / DAY));
  return days < 30 ? `${days} day${days === 1 ? '' : 's'}` : days < 365 ? `${Math.round(days / 30)} mo` : `${Math.round(days / 36.5) / 10} yr`;
}

/** You missed it in Learn, Test or Match: a learned card comes back today. The schedule isn't otherwise changed. */
export function missed(e, now) {
  return e?.s === 'review' && e.due > now ? { ...e, due: now, m: 0, ts: now } : e ? { ...e, m: 0, ts: now } : { m: 0, ts: now };
}

// ---------- A deck ----------
/**
 * Get a deck's progress ready: per-card progress by id, moving old progress (by position) over once, then the
 * position-based copy for the app. Call before reading or changing it. Returns { ids, p }.
 */
export function prepare(set, p, now = Date.now()) {
  const ids = cardIds(set);
  p.cards ||= {};
  if (!p.v) {
    // Old progress was kept by position. Mastered cards (2) are spread over the next few days so they don't all come due
    // at once; cards on their way (1) come back tomorrow. Unrated cards stay new.
    for (const [i, m] of Object.entries(p.mastery || {})) {
      const id = ids[i];
      if (!id || p.cards[id] || !(m > 0)) continue;
      const spread = 1 + (hashStr(id) % 4);
      p.cards[id] = m >= 2 ? { s: 'review', ivl: KNOWN_DAYS, ease: START_EASE, reps: 1, lapses: 0, due: onDay(now, spread), m: 2, ts: now, first: 'before' } : { s: 'review', ivl: 1, ease: START_EASE, reps: 1, lapses: 0, due: onDay(now, 1), m: 1, ts: now, first: 'before' };
    }
    p.stars = [...new Set((p.starred || []).map((i) => ids[i]).filter(Boolean))];
    p.v = 2;
  }
  p.stars ||= [];
  legacy(p, ids);
  return { ids, p };
}
/** The position-based copy the iPhone app reads (mastery and starred). */
export function legacy(p, ids) {
  p.mastery = {};
  ids.forEach((id, i) => { const m = p.cards[id]?.m; if (m) p.mastery[i] = m; });
  p.starred = ids.map((id, i) => (p.stars.includes(id) ? i : -1)).filter((i) => i >= 0);
}

/** Cards started today across every deck (each new card counts once). */
export function newToday(all, now) {
  const today = dayKey(new Date(now));
  return Object.values(all || {}).reduce((n, p) => n + Object.values(p?.cards || {}).filter((e) => e.first === today).length, 0);
}

/** Ids to study now, in order: cards being learned that are due, then reviews (most overdue first), then up to `fresh` new cards. */
export function queue(ids, p, now, fresh = NEW_PER_DAY) {
  const due = ids.filter((id) => isDue(p.cards[id], now)), at = (id) => p.cards[id].due;
  const learn = due.filter((id) => p.cards[id].s === 'learn' && at(id) <= now).sort((a, b) => at(a) - at(b));
  const rev = due.filter((id) => p.cards[id].s === 'review').sort((a, b) => at(a) - at(b));
  const later = due.filter((id) => p.cards[id].s === 'learn' && at(id) > now).sort((a, b) => at(a) - at(b)); // in a few minutes
  return [...learn, ...rev, ...ids.filter((id) => !p.cards[id]).slice(0, Math.max(0, fresh)), ...later];
}

/** { due, fresh, learned, total }: due today, never studied, scheduled KNOWN_DAYS or more out. */
export function counts(ids, p, now) {
  let due = 0, fresh = 0, learned = 0;
  for (const id of ids) { const e = p.cards?.[id]; if (!e) fresh++; else { if (isDue(e, now)) due++; if (e.s === 'review' && e.ivl >= KNOWN_DAYS) learned++; } }
  return { due, fresh, learned, total: ids.length };
}

/** When the next card comes due after today, or null. */
export function nextDue(ids, p, now) {
  const later = ids.map((id) => p.cards?.[id]?.due).filter((t) => t > endOfDay(now));
  return later.length ? Math.min(...later) : null;
}

/** Two devices: each card keeps whichever copy changed last. */
export function mergeCards(a = {}, b = {}) {
  const out = { ...b };
  for (const [id, e] of Object.entries(a)) if (!out[id] || (e?.ts || 0) > (out[id].ts || 0)) out[id] = e;
  return out;
}
