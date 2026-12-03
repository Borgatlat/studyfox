// Focus sessions: days, the clock, calendar reminders and friend links. Times are local, so this runs in any time zone.
import assert from 'node:assert/strict';
import { dayKey, lastDays, streakOf } from '../js/days.js';
import { focusClock, reminder, icsFile, googleCalendarUrl, friendStart, friendHash, readFriend, nextStep } from '../js/focus-tools.js';
const fails = [];
function test(name, fn) { try { fn(); console.log(`  ok   ${name}`); } catch (e) { fails.push(name); console.log(`  FAIL ${name}: ${e.message.split('\n')[0]}`); } }
console.log('Focus');
const MIN = 60000;
test('late evening counts as today, not tomorrow', () => { assert.equal(dayKey(new Date(2026, 11, 2, 23, 30)), '2026-12-02'); assert.equal(dayKey(new Date(2026, 11, 2, 0, 5)), '2026-12-02'); });
test('a week never skips or repeats a day when clocks change', () => {
  for (const now of [new Date(2026, 2, 10, 0, 30), new Date(2026, 10, 3, 23, 30), new Date(2027, 0, 2, 1)]) { const k = lastDays(7, now).map((d) => d.key); assert.equal(new Set(k).size, 7); assert.equal(k[6], dayKey(now)); }
});
test('streaks: alive until today ends, broken by a missed day', () => {
  const now = new Date(2026, 11, 2, 21);
  assert.equal(streakOf({ '2026-12-01': 1, '2026-11-30': 2 }, now), 2); assert.equal(streakOf({ '2026-12-02': 1, '2026-12-01': 1 }, now), 2);
  assert.equal(streakOf({ '2026-11-30': 2 }, now), 0); assert.equal(streakOf({}, now), 0);
});
test('the clock goes by real time, however rarely it is checked', () => { const c = focusClock(5 * MIN, 0); assert.equal(c.left(4 * MIN), MIN); assert.equal(c.update(5 * MIN), 'done'); assert.equal(c.left(9 * MIN), 0); });
test('pausing stops the clock', () => { const c = focusClock(5 * MIN, 0); c.pause(2 * MIN); assert.equal(c.update(60 * MIN), 'session'); assert.equal(c.left(60 * MIN), 3 * MIN); c.resume(60 * MIN); assert.equal(c.left(61 * MIN), 2 * MIN); });
test('a break holds the session, and ends on time in a hidden tab', () => {
  const c = focusClock(20 * MIN, 0); c.startBreak(5 * MIN, 10 * MIN); assert.equal(c.left(12 * MIN), 10 * MIN); assert.equal(c.breakLeft(12 * MIN), 3 * MIN);
  assert.equal(c.update(18 * MIN), 'session'); assert.equal(c.left(18 * MIN), 7 * MIN); assert.equal(c.update(25 * MIN), 'done');
});
test('skipping a break continues right away', () => { const c = focusClock(20 * MIN, 0); c.startBreak(5 * MIN, 10 * MIN); c.skipBreak(11 * MIN); assert.equal(c.left(12 * MIN), 9 * MIN); });
const wed = new Date(2026, 11, 2, 17, 0); // a Wednesday, 5 pm
test('the first reminder is the next chosen day that hasn’t passed', () => {
  const at = (days, time) => reminder({ days, time }, wed)?.start;
  assert.deepEqual(at(['WE'], '18:00'), new Date(2026, 11, 2, 18)); assert.deepEqual(at(['WE'], '16:30'), new Date(2026, 11, 9, 16, 30)); assert.deepEqual(at(['MO', 'TH'], '16:30'), new Date(2026, 11, 3, 16, 30));
  for (const [d, t] of [[[], '16:30'], [['MO'], ''], [['MO'], '25:00'], [['XX'], '16:30']]) assert.equal(at(d, t), undefined);
});
test('the calendar file repeats, rings, and keeps local time', () => {
  const f = icsFile(reminder({ days: ['TH', 'MO'], time: '16:30', mins: 20 }, wed), 'https://studyfox.org/#/focus', wed);
  for (const s of ['DTSTART:20261203T163000\r\n', 'DTEND:20261203T165000\r\n', 'RRULE:FREQ=WEEKLY;BYDAY=MO,TH\r\n', 'BEGIN:VALARM\r\nACTION:DISPLAY\r\n', 'TRIGGER:PT0M\r\n']) assert.ok(f.includes(s), s);
  assert.ok(!/[^\r]\n/.test(f)); assert.ok(f.endsWith('END:VCALENDAR\r\n')); assert.ok(f.split('\r\n').every((l) => l.length <= 75));
});
test('the Google Calendar link has the same times', () => {
  const u = new URL(googleCalendarUrl(reminder({ days: ['TH'], time: '16:30' }, wed), 'https://studyfox.org/#/focus', 'America/Chicago'));
  assert.equal(u.searchParams.get('dates'), '20261203T163000/20261203T165000'); assert.equal(u.searchParams.get('ctz'), 'America/Chicago'); assert.equal(u.searchParams.get('recur'), 'RRULE:FREQ=WEEKLY;BYDAY=TH');
});
test('a friend link reads back the same, and knows waiting, live and over', () => {
  const now = Date.UTC(2026, 11, 2, 17, 0, 20), start = friendStart(now); assert.ok(start - now >= 2 * MIN && start - now < 3 * MIN);
  const q = friendHash(start, 20).split('?')[1];
  assert.deepEqual(readFriend(q, now), { start, len: 20, state: 'wait' }); assert.equal(readFriend(q, start + MIN).state, 'live'); assert.equal(readFriend(q, start + 20 * MIN).state, 'over');
});
test('made-up links are ignored', () => { const now = Date.UTC(2026, 11, 2), s = Math.round(now / 1000); for (const q of ['', 't=abc&len=20', `t=${s}&len=999`, `t=${s}&len=20x`, 't=99999999999&len=20', `t=-${s}&len=20`, `t=${s + 90000}&len=20`]) assert.equal(readFriend(q, now), null, q); });
test('the finish screen suggests one real next step', () => {
  const lesson = { href: '#/learn/a/b', title: 'Torque' };
  assert.equal(nextStep({ misses: 2, lesson }).href, '#/review'); assert.equal(nextStep({ misses: 1, apMisses: { 'ap-bio': 3 } }).href, '#/ap/ap-bio');
  assert.equal(nextStep({ lesson }).href, '#/learn/a/b'); assert.equal(nextStep({}).kind, 'stop'); assert.match(nextStep({ misses: 1 }).title, /the question you/);
});
if (fails.length) { console.log(`\n${fails.length} failed`); process.exit(1); }
console.log('Focus OK.');
