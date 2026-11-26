// Which data the site runs on.
//   live: StudyFox's Supabase project (js/config.js). Always used on studyfox.org.
//   mock: no network. Accounts, progress and foxes stay on this device, and public numbers
//         (student count, top sharers) come from seeded sample data in js/data/mock.js.
// On localhost the default is mock, so local work never touches real student data.
// Switch with ?data=live or ?data=mock in the address bar (remembered on this device).
function pick() {
  try {
    const q = new URLSearchParams(location.search).get('data');
    if (q === 'mock' || q === 'live') localStorage.setItem('sf_data', q);
    const s = localStorage.getItem('sf_data');
    if (s === 'mock' || s === 'live') return s;
  } catch {}
  return typeof location !== 'undefined' && /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ? 'mock' : 'live';
}
export const DATA_MODE = pick();
