// Imported first by app.js. Some in-app browsers, embedded frames and privacy modes block web storage, so even
// reading window.localStorage throws a SecurityError (Sentry STUDYFOX-WEB-J: 79 errors from 64 students, Dec 8 to 13).
// When that happens, swap in an in-memory store for this visit so the site still opens and works. Progress then
// lasts until the tab closes, and a signed-in student's progress still syncs to their account.
function memoryStorage() {
  const m = new Map();
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => (m.has(String(k)) ? m.get(String(k)) : null),
    setItem: (k, v) => { m.set(String(k), String(v)); },
    removeItem: (k) => { m.delete(String(k)); },
    clear: () => m.clear(),
  };
}
for (const name of ['localStorage', 'sessionStorage']) {
  let ok = false;
  try { const s = window[name]; s.setItem('__sf_test', '1'); s.removeItem('__sf_test'); ok = true; } catch {}
  if (!ok) { try { Object.defineProperty(window, name, { value: memoryStorage(), configurable: true }); } catch {} }
}
