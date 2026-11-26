// Desmos graphing calculator, loaded once on demand. Rejects if it can't load (no network, or the
// domain isn't approved for this API key yet), so callers can show a message instead of a blank box.
const KEY = '57ec023e5f2d4de4a5ea709ec1d36fd0';
let p = null;
export function loadDesmos() {
  if (window.Desmos?.GraphingCalculator) return Promise.resolve(window.Desmos);
  p ||= new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = `https://www.desmos.com/api/v1.12/calculator.js?apiKey=${KEY}`;
    s.async = true;
    s.onload = () => (window.Desmos?.GraphingCalculator ? ok(window.Desmos) : no(new Error('Desmos did not start')));
    s.onerror = () => no(new Error('Desmos could not load'));
    document.head.appendChild(s);
    setTimeout(() => no(new Error('Desmos timed out')), 12000);
  }).catch((e) => { p = null; throw e; });
  return p;
}
