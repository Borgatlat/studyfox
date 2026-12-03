// The parts of Focus sessions that need no page: the clock, calendar reminders and the "with a friend" link.
export const FOCUS_LENGTHS = [5, 10, 20, 30, 45];

/**
 * A clock that goes by real time, so a slowed-down background tab doesn't stretch a session. All times are ms.
 * If a break runs out while the tab is hidden, the session picks up from the moment the break ended.
 */
export function focusClock(sessionMs, now = Date.now()) {
  let phase = 'session', endsAt = now + sessionMs, breakEnds = 0, held = null; // held: session time left while paused or on a break
  return {
    update(t = Date.now()) {
      if (phase === 'break' && t >= breakEnds) { phase = 'session'; endsAt = breakEnds + held; held = null; }
      if (phase === 'session' && held == null && t >= endsAt) phase = 'done';
      return phase;
    },
    get phase() { return phase; },
    get paused() { return phase === 'session' && held != null; },
    left: (t = Date.now()) => (phase === 'done' ? 0 : held != null ? held : Math.max(0, endsAt - t)),
    breakLeft: (t = Date.now()) => (phase === 'break' ? Math.max(0, breakEnds - t) : 0),
    pause(t = Date.now()) { if (phase === 'session' && held == null) held = Math.max(0, endsAt - t); },
    resume(t = Date.now()) { if (phase === 'session' && held != null) { endsAt = t + held; held = null; } },
    startBreak(ms, t = Date.now()) { if (phase !== 'session') return; held ??= Math.max(0, endsAt - t); phase = 'break'; breakEnds = t + ms; },
    skipBreak(t = Date.now()) { if (phase === 'break') { phase = 'session'; endsAt = t + held; held = null; } },
  };
}

// ---------- Reminders: a repeating event in the student's own calendar ----------
export const WEEKDAYS = [['MO', 'Mon', 1], ['TU', 'Tue', 2], ['WE', 'Wed', 3], ['TH', 'Thu', 4], ['FR', 'Fri', 5], ['SA', 'Sat', 6], ['SU', 'Sun', 0]];
const two = (n) => String(n).padStart(2, '0');
const local = (d) => `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}T${two(d.getHours())}${two(d.getMinutes())}00`;
const TITLE = 'Study with StudyFox', NOTE = 'Just start: 5 minutes counts.';

/** days: ['MO', …], time: '16:30'. Returns the first time it will ring and how it repeats, or null if it isn't valid. */
export function reminder({ days, time, mins = 20 }, now = new Date()) {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time || '');
  const on = WEEKDAYS.filter(([k]) => (days || []).includes(k));
  if (!m || !on.length) return null;
  for (let i = 0; i <= 7; i++) {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, +m[1], +m[2]);
    if (start > now && on.some(([, , n]) => n === start.getDay())) return { start, end: new Date(start.getTime() + mins * 60000), rule: `FREQ=WEEKLY;BYDAY=${on.map(([k]) => k).join(',')}` };
  }
  return null;
}

/** An .ics calendar file. Times have no zone on purpose: 4:30 stays 4:30 wherever the student is, all year. */
export function icsFile(r, url, now = new Date()) {
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//StudyFox//Focus//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:focus-${now.getTime()}@studyfox.org`, `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART:${local(r.start)}`, `DTEND:${local(r.end)}`, `RRULE:${r.rule}`, `SUMMARY:${TITLE}`, `DESCRIPTION:${NOTE}`, `URL:${url}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${TITLE}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
export function googleCalendarUrl(r, url, zone = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  const q = new URLSearchParams({ action: 'TEMPLATE', text: TITLE, details: `${NOTE} ${url}`, dates: `${local(r.start)}/${local(r.end)}`, recur: `RRULE:${r.rule}` });
  if (zone) q.set('ctz', zone);
  return `https://calendar.google.com/calendar/render?${q}`;
}

// ---------- Focus with a friend: both timers follow the start time in the link ----------
const DAY = 864e5;
/** Two minutes from now, on a whole minute, so there's time to send the link. */
export const friendStart = (now = Date.now()) => Math.ceil((now + 120000) / 60000) * 60000;
export const friendHash = (startMs, len) => `#/focus/go?t=${Math.round(startMs / 1000)}&len=${len}`;
/** Read a link. Only known lengths and a start within a day are accepted. { start, len, state: 'wait' | 'live' | 'over' } or null. */
export function readFriend(query, now = Date.now()) {
  const q = new URLSearchParams(query || ''), t = q.get('t'), len = +q.get('len');
  if (!/^\d{9,11}$/.test(t || '') || !FOCUS_LENGTHS.includes(len)) return null;
  const start = +t * 1000;
  if (start > now + DAY) return null;
  return { start, len, state: now < start ? 'wait' : now < start + len * 60000 ? 'live' : 'over' };
}

/**
 * The one thing to do after a session, from what really happened in it.
 * misses: SAT/ACT questions still wrong; apMisses: { classId: n }; lesson: one that was opened but not finished ({ href, title }).
 */
export function nextStep({ misses = 0, apMisses = {}, lesson = null }) {
  const n = (k) => (k === 1 ? 'question' : `${k} questions`);
  const [cid, k] = Object.entries(apMisses).sort((a, b) => b[1] - a[1])[0] || [];
  if (misses && misses >= (k || 0)) return { kind: 'review', title: `Go over the ${n(misses)} you missed`, sub: 'They’re in your Review set, with every choice explained.', href: '#/review', cta: 'Review misses' };
  if (k) return { kind: 'review', title: `Go over the ${n(k)} you missed`, sub: 'Open the class and pick “Retry missed”.', href: `#/ap/${cid}`, cta: 'Review misses' };
  if (lesson) return { kind: 'lesson', title: `Finish ${lesson.title}`, sub: 'Your place is saved.', href: lesson.href, cta: 'Continue lesson' };
  return { kind: 'stop', title: 'This is a good place to stop', sub: 'Nothing left over from this session. Take a real break.', href: '#/dashboard', cta: 'Back to home' };
}
