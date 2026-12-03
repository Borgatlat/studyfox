// Calendar days in the student's own time zone. Streaks and the week strip use these everywhere (website and app).
// (They used to be UTC days, so evening study in the US landed on tomorrow.) No DOM here.
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** The last n days, oldest first: [{ key, date, today }]. Counts calendar days, so clock changes don't matter. */
export const lastDays = (n, now = new Date()) => Array.from({ length: n }, (_, i) => {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (n - 1 - i), 12);
  return { key: dayKey(date), date, today: i === n - 1 };
});

/** Days in a row with activity. A streak is still alive until today ends. */
export function streakOf(activity, now = new Date()) {
  let n = 0;
  const at = (back) => activity?.[dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - back, 12))];
  let back = at(0) ? 0 : 1;
  while (at(back)) { n++; back++; }
  return n;
}
