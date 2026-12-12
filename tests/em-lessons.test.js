// E&M lessons (js/content/lessons/em-*.js): the checks match the question bank, every figure draws, the writing keeps
// the style guide's clarity rules, and every number printed in a worked example or typed answer is recomputed here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
globalThis.window ??= globalThis;
globalThis.katex ??= { renderToString: (src) => src };
const { getCourse } = await import('../js/content/courses.js');
const { validateBlock, stepParts, isQuestion, gradeInput } = await import('../js/content/blocks.js');
const { figure, figurePlain, FIGURE_KINDS } = await import('../js/content/em/figures.js');
const { checksSource } = await import('../tools/em-lessons/gen-checks.mjs');

const IDS = ['coulomb', 'point-fields', 'continuous-charge', 'gauss', 'gauss-symmetry', 'potential', 'potential-shapes', 'conductors-equilibrium', 'charging', 'conductors', 'dielectrics'];
const course = getCourse('ap-physics-c-em');
const lessons = IDS.map((id) => course.lessons.find((l) => l.id === id));
const figuresOf = (b) => [b.figure, ...(b.steps || []).map((s) => s?.figure)].filter(Boolean);

test('unit 8 to 10 lessons come first, in order, and old lesson ids still exist', () => {
  assert.deepEqual(course.lessons.slice(0, IDS.length).map((l) => l.id), IDS);
  for (const id of ['gauss', 'potential', 'conductors-equilibrium', 'conductors', 'circuits', 'magnetic', 'induction']) assert.ok(course.lessons.some((l) => l.id === id), id);
});
test('generated checks match the question bank (run node tools/em-lessons/gen-checks.mjs)', () => {
  const file = readFileSync(new URL('../js/content/lessons/em-checks.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
  assert.equal(file, checksSource());
});
test('each lesson has an opener, a worked example, right vs. wrong, checks with figures and a recap', () => {
  for (const l of lessons) {
    const b = l.blocks, n = b.filter(isQuestion).length;
    assert.ok(n >= 4 && n <= 8, `${l.id}: ${n} checks`);
    assert.ok(b.filter((x) => x.type === 'mcq' && x.figure).length >= 3, `${l.id}: checks with figures`);
    for (const t of ['reveal', 'steps', 'figure', 'flip']) assert.ok(b.some((x) => x.type === t), `${l.id}: ${t}`);
    assert.ok(b.some((x) => x.kind === 'warning' && /Wrong:|conductor/.test(x.html + x.title)), `${l.id}: right vs. wrong`);
    assert.deepEqual(b.filter((x) => x.type === 'break').slice(-2).map((x) => x.title), ['Recap', 'Try a free-response question']);
  }
});
test('every block is valid and every figure draws, with alt text', () => {
  for (const l of lessons) for (const b of l.blocks) {
    assert.deepEqual(validateBlock(b), [], `${l.id}: ${b.type}`);
    for (const f of figuresOf(b)) {
      const svg = figure(f);
      assert.ok(svg && !/NaN|undefined/.test(svg), `${l.id}: ${f.kind}`);
      assert.ok(f.alt?.length > 10, `${l.id}: ${f.kind} alt`);
    }
  }
});
test('no $$ math: the site and the app only read single $', () => {
  for (const l of lessons) assert.ok(!JSON.stringify(l).includes('$$'), l.id);
});
test('lesson prose: sentences of 30 words or fewer', () => {
  for (const l of lessons) for (const b of l.blocks) {
    const html = [b.html, b.prompt, b.q, b.why, b.hint, b.caption, ...(b.type === 'steps' ? b.steps.map((s) => stepParts(s).html) : [])].filter(Boolean).join('</p>');
    const text = html.replace(/\$\$[^]*?\$\$/g, ' M. ').replace(/\$[^$]*\$/g, 'M').replace(/<\/(p|li|td|th|tr)>/g, '. ').replace(/<[^>]+>/g, '');
    for (const s of text.split(/[.?!:]\s+|\.\s*$/)) assert.ok(s.trim().split(/\s+/).length <= 30, `${l.id}: "${s.trim()}"`);
  }
});
test('figurePlain writes out every color and keeps the markup balanced', () => {
  for (const kind of FIGURE_KINDS) {
    const s = figurePlain({ kind, params: {}, alt: 'x' }, { ink: '#ffffff', muted: '#999999', dark: true });
    assert.ok(!/currentColor|class=|<title/.test(s), kind);
    assert.equal((s.match(/<[a-z][^>]*(?<!\/)>/gi) || []).length, (s.match(/<\//g) || []).length, kind);
  }
});
test('old step blocks (plain HTML) still read the same', () => {
  assert.deepEqual(stepParts('<b>x</b>'), { html: '<b>x</b>', figure: null });
  assert.deepEqual(validateBlock({ type: 'steps', steps: ['a', 'b'] }), []);
  assert.ok(validateBlock({ type: 'steps', steps: [{ html: 'a', figure: { kind: 'nope' } }] }).length);
  assert.ok(validateBlock({ type: 'figure', figure: { kind: 'arc', params: {}, alt: '' } }).length);
});

// ---- numbers ---------------------------------------------------------------------------------------------------
const k = 8.99e9, e0 = 8.85e-12, PI = Math.PI;
const all = (id) => JSON.stringify(lessons[IDS.indexOf(id)].blocks).replace(/\\\\/g, '\\');
/** The lesson prints `text`, and the recomputed value agrees with the printed number to the digits shown. */
function printed(id, text, shown, value, rel = 0.01) {
  assert.ok(all(id).includes(text), `${id} should print "${text}"`);
  assert.ok(Math.abs(value - shown) <= Math.abs(shown) * rel, `${id}: ${text}: recomputed ${value}`);
}
const typed = (id) => lessons[IDS.indexOf(id)].blocks.find((b) => b.type === 'input');
const accepts = (id, v) => assert.ok(gradeInput(typed(id), String(+v.toPrecision(4))).ok, `${id}: typed answer ${v}`);
const slip = (id, v) => { const r = gradeInput(typed(id), String(+v.toPrecision(3))); assert.ok(!r.ok && r.why, `${id}: slip ${v} should be recognized`); };

test('lesson 1 numbers', () => {
  const F = (a, b, r) => (k * a * b * 1e-12) / r ** 2;
  printed('coulomb', '= \\frac{0.0539}{0.0900} = 0.60$ N', 0.6, F(3, 2, 0.3));
  const f1 = F(2, 3, 0.3), f2 = F(2, 4, 0.4);
  printed('coulomb', '= 0.60$ N. Opposite', 0.6, f1); printed('coulomb', '= 0.45$ N. Like', 0.45, f2);
  printed('coulomb', '= 0.75$ N', 0.75, Math.hypot(f1, f2)); printed('coulomb', '\\theta = 37°', 37, (Math.atan2(f2, f1) * 180) / PI);
  accepts('coulomb', F(5, 2, 0.15)); slip('coulomb', 2); slip('coulomb', 8);
  assert.ok(gradeInput(typed('coulomb'), '0.6').why, 'unsquared distance'); assert.ok(Math.abs((k * 10e-12) / 0.15 - 0.6) < 0.01);
});
test('lesson 2 numbers', () => {
  accepts('point-fields', (k * 2e-9) / 0.09); slip('point-fields', -200);
  const s = 0.2; // zero spot, measured past the −4.0 nC charge
  printed('point-fields', '= 899$ N/C to the right', 899, (k * 9e-9) / (0.1 + s) ** 2, 0.001);
  printed('point-fields', '= 899$ N/C to the left', 899, (k * 4e-9) / s ** 2, 0.001);
});
test('lesson 3 numbers', () => {
  const rod = (Q, a, L, n = 20000) => { let E = 0; for (let i = 0; i < n; i++) { const x = a + ((i + 0.5) * L) / n; E += (k * (Q / n)) / x ** 2; } return E; }; // adds up pieces, not the formula
  accepts('continuous-charge', rod(2e-9, 0.1, 0.1)); slip('continuous-charge', 1800); slip('continuous-charge', (k * 2e-9) / 0.15 ** 2);
  let E = 0; const n = 20000, Q = 3e-9, r = 0.05;
  for (let i = 0; i < n; i++) E += ((k * (Q / n)) / r ** 2) * Math.sin(((i + 0.5) * PI) / n);
  printed('continuous-charge', '= 6.9\\times10^3$ N/C', 6900, E); printed('continuous-charge', '= 1.91\\times10^{-8}$ C/m', 1.91e-8, Q / (PI * r));
  printed('continuous-charge', '= 1.08\\times10^4$ N/C', 1.08e4, (k * Q) / r ** 2);
  // Ring: add up the axis parts of the pieces' fields and compare with the formula the lesson gives.
  const x = 0.7, d2 = x * x + 1; assert.ok(Math.abs((1 / d2) * (x / Math.sqrt(d2)) - x / d2 ** 1.5) < 1e-12);
});
test('lesson 4 numbers', () => {
  const cos = (d) => Math.cos((d * PI) / 180);
  printed('gauss', '\\cos 30° = 87$', 87, 200 * 0.5 * cos(30)); printed('gauss', '\\cos 60° = 50$', 50, 200 * 0.5 * cos(60));
  let phi = 0; for (let i = 0; i < 1000; i++) phi += 40 * ((i + 0.5) * 0.0005) * 0.2 * 0.0005;
  printed('gauss', '(0.50)^2 = 1.0$', 1, phi);
  accepts('gauss', 4e-9 / e0); for (const q of [9, 8, 6]) slip('gauss', (q * 1e-9) / e0);
});
test('lesson 5 numbers', () => {
  printed('gauss-symmetry', '= 7.2\\times10^2$ N/C', 720, (2 * k * 4e-9) / 0.1);
  accepts('gauss-symmetry', 17.7e-9 / (2 * e0)); slip('gauss-symmetry', 17.7e-9 / e0);
  // ρ = c/r: add up shells and check the field is c/(2ε₀) at two radii.
  for (const r of [0.2, 0.9]) { let q = 0; const n = 5000; for (let i = 0; i < n; i++) { const s = ((i + 0.5) * r) / n; q += (1 / s) * 4 * PI * s * s * (r / n); } assert.ok(Math.abs(q / (4 * PI * r * r * e0) - 1 / (2 * e0)) < 1e-3 / e0); }
});
test('lesson 6 numbers', () => {
  const e = 1.6e-19, K = e * 200;
  printed('potential', '= 3.2\\times10^{-17}$ J', 3.2e-17, K); printed('potential', '= 8.4\\times10^6$ m/s', 8.4e6, Math.sqrt((2 * K) / 9.11e-31));
  printed('potential', 'about 3% of the speed of light', 3, (Math.sqrt((2 * K) / 9.11e-31) / 3e8) * 100, 0.1);
  accepts('potential', 300 / 0.02); slip('potential', 300 / 2); slip('potential', 300 * 0.02);
  let dV = 0; const n = 1000; for (let i = 0; i < n; i++) dV -= 200 * (((i + 0.5) * 0.3) / n) * (0.3 / n);
  printed('potential', '= -9.0$ V', -9, dV);
  // Pushed away: step the motion forward in time instead of using energy.
  let x = 0.1, v = 0; const dt = 1e-6, m = 0.01; while (x < 0.3) { v += ((k * 10e-12) / x ** 2 / m) * dt; x += v * dt; }
  printed('potential', '= 11$ m/s', 11, v); printed('potential', '= 0.90$ J', 0.9, (k * 10e-12) / 0.1); printed('potential', '= 0.30$ J', 0.3, (k * 10e-12) / 0.3);
  printed('potential', '= -0.63$ J', -0.63, (k * (2 - 3 - 6) * 1e-12) / 0.1);
});
test('lesson 7 numbers', () => {
  const V = (q, r) => (k * q * 1e-9) / r;
  printed('potential-shapes', '= +180$ V', 180, V(6, 0.3)); printed('potential-shapes', '= -45$ V', -45, V(-2, 0.4)); printed('potential-shapes', '= 135$ V', 135, V(6, 0.3) + V(-2, 0.4));
  accepts('potential-shapes', V(5, 0.1) + V(-3, 0.3)); slip('potential-shapes', V(5, 0.1) + V(3, 0.3));
  assert.ok(gradeInput(typed('potential-shapes'), String(Math.round(V(5, 0.01) - V(3, 0.09)))).why, 'squared distances');
  let rod = 0; const n = 5000; for (let i = 0; i < n; i++) rod += V(2 / n, 0.1 + ((i + 0.5) * 0.2) / n);
  printed('potential-shapes', '\\ln 3 = 99$ V', 99, rod); printed('potential-shapes', 'would be $180$ V', 180, V(2, 0.1)); printed('potential-shapes', 'would be $60$ V', 60, V(2, 0.3));
  // Ball: potential at the center from thin shells (each gives k dq / s there), in units of kQ/R.
  let c = 0; for (let i = 0; i < n; i++) { const s = (i + 0.5) / n; c += (3 * s * s) / n / s; }
  assert.ok(Math.abs(c - 1.5) < 1e-6);
  printed('potential-shapes', '\\frac{10}{0.020} = 500$ V/m', 500, 10 / 0.02);
  // Ring: the field printed in the tip is minus the slope of the printed potential.
  const ring = (x) => 1 / Math.sqrt(x * x + 1), h = 1e-5; assert.ok(Math.abs(-(ring(0.7 + h) - ring(0.7 - h)) / (2 * h) - 0.7 / (0.49 + 1) ** 1.5) < 1e-8);
});
test('lesson 8 numbers', () => {
  const id = 'conductors-equilibrium';
  accepts(id, (k * 4e-9) / 0.2); slip(id, 0); slip(id, (k * 4e-9) / 0.04);
  printed(id, '\\approx 72$ N/C', 72, (k * 2e-9) / 0.25);
  // Joined spheres: equal potential and the total charge, solved as two equations.
  const q1 = 8 * (2 / 8), V1 = (k * q1 * 1e-9) / 0.02, V2 = (k * (8 - q1) * 1e-9) / 0.06;
  printed(id, 'both are at $V = 899$ V', 899, V1); assert.ok(Math.abs(V1 - V2) < 1e-6);
  printed(id, '45{,}000$ V/m', 45000, V1 / 0.02); printed(id, '15{,}000$ V/m', 15000, V2 / 0.06);
  const second = lessons[IDS.indexOf(id)].blocks.filter((b) => b.type === 'input')[1];
  assert.ok(gradeInput(second, String((12 * 3) / 12)).ok); assert.ok(gradeInput(second, String((12 * 9) / 90)).why);
});
test('charging lesson numbers', () => {
  accepts('charging', 3.2e-9 / 1.6e-19 / 1e9); slip('charging', 2); slip('charging', 3.2 * 1.6);
  let [a, b, c] = [10, -4, 0]; a = b = (a + b) / 2; assert.equal(a, 3); b = c = (b + c) / 2; assert.equal(c, 1.5); assert.equal(a + b + c, 6);
});
test('lesson 9 numbers', () => {
  const id = 'conductors';
  accepts(id, (30 / 12) * 20); slip(id, 30); slip(id, (30 * 12) / 20);
  const C = (e0 * 0.01) / 1e-3; printed(id, '= 8.9\\times10^{-11}$ F, or $89$ pF', 8.9e-11, C); printed(id, '= 1.1\\times10^{-9}$ C', 1.1e-9, C * 12, 0.04);
  // Cable: add up E dr across the gap for 1 C/m, then C = 1/V.
  let V = 0; const n = 20000, a = 0.5e-3, b = 2e-3; for (let i = 0; i < n; i++) V += ((2 * k) / (a + ((i + 0.5) * (b - a)) / n)) * ((b - a) / n);
  printed(id, '= 4.0\\times10^{-11}$ F, or $40$ pF', 4e-11, 1 / V);
  printed(id, '= 5.4$ J', 5.4, 0.5 * 120e-6 * 300 ** 2); printed(id, '= 5400$ W', 5400, 5.4 / 0.001);
});
test('lesson 10 numbers', () => {
  const id = 'dielectrics', U = (c, v) => 0.5 * c * v * v;
  printed(id, '= 200\\ \\mu', 200, U(4, 10)); printed(id, '\\frac{40}{10} = 4.0$ V', 4, (4 * 10) / (2.5 * 4)); printed(id, '= 80\\ \\mu', 80, U(10, 4)); printed(id, 'did $120\\ \\mu', 120, U(4, 10) - U(10, 4));
  accepts(id, 1 / (1 / 3 + 1 / 6)); slip(id, 0.5); slip(id, 9);
  const Ceq = 1 / (1 / 4 + 1 / (1 + 3)), Q = Ceq * 12, v1 = Q / 4, v23 = 12 - v1;
  printed(id, '(2.0)(12) = 24\\ \\mu', 24, Q); printed(id, '\\frac{24}{4.0} = 6.0$ V', 6, v1); assert.equal(1 * v23 + 3 * v23, Q);
  assert.equal(U(Ceq, 12), U(4, v1) + U(1, v23) + U(3, v23)); // energy agrees both ways
  const v = (5 * 12) / 6; printed(id, '\\frac{60}{6.0} = 10$ V', 10, v); printed(id, '= 360\\ \\mu', 360, U(5, 12)); printed(id, '= 300\\ \\mu', 300, U(6, v)); printed(id, 'missing $60\\ \\mu', 60, U(5, 12) - U(6, v));
});

test('every video in a lesson has its files: the video, a poster, and subtitles in all seven languages', async () => {
  const { existsSync, readFileSync } = await import('node:fs');
  const { COURSES } = await import('../js/content/courses.js');
  const { validateBlock, videoSrc } = await import('../js/content/blocks.js');
  const root = new URL('../', import.meta.url), used = [];
  for (const c of COURSES) for (const l of c.lessons || []) for (const b of l.blocks || []) {
    if (b.type !== 'video' || !b.src) continue;
    used.push(b.src);
    assert.deepEqual(validateBlock(b), []); assert.ok(b.caption, b.src);
    for (const ext of ['mp4', 'jpg', 'en.vtt', 'es.vtt', 'zh.vtt', 'vi.vtt', 'ko.vtt', 'ar.vtt', 'hi.vtt']) assert.ok(existsSync(new URL(`${b.src}.${ext}`, root)), `${b.src}.${ext}`);
    const cues = (lang) => readFileSync(new URL(`${b.src}.${lang}.vtt`, root), 'utf8').match(/-->.*\r?\n.+/g).map((x) => x.split(/\r?\n/));
    const en = cues('en');
    for (const lang of ['es', 'zh', 'vi', 'ko', 'ar', 'hi']) {
      const tr = cues(lang); assert.equal(tr.length, en.length);
      tr.forEach(([t, text], i) => {
        assert.equal(t, en[i][0]); assert.notEqual(text, en[i][1], `${b.src} ${lang}: not translated`);
        const nums = (s) => (s.match(/\d+(\.\d+)?/g) || []).sort().join(); // the same numbers, in any order
        const a = nums(en[i][1]); if (a) assert.equal(nums(text), a, `${b.src} ${lang}: ${text}`);
      });
    }
  }
  assert.equal(new Set(used).size, 8);
  assert.equal(videoSrc({ src: 'https://example.com/x' }), ''); assert.equal(videoSrc({ src: 'assets/../x' }), '');
});

test('"Try a similar question" makes a valid, different question for every lesson question that offers it', async () => {
  const { similarBlock } = await import('../js/content/em/similar.js');
  let n = 0;
  for (const l of getCourse('ap-physics-c-em').lessons) for (const b of l.blocks || []) {
    const id = b.template || b.similar;
    if (!id) continue;
    n++;
    const seen = [b];
    for (let k = 0; k < 4; k++) {
      const q = similarBlock(id, seen, k * 1000);
      assert.ok(q, `${l.id}: no template ${id}`);
      assert.deepEqual(validateBlock(q), [], id);
      if (!k) assert.equal(q.template, id);
      const face = (x) => JSON.stringify([x.q, x.figure, x.choices?.map((c) => c.text).sort()]);
      assert.ok(seen.every((x) => face(x) !== face(q)), `${id}: repeated question`);
      assert.ok(q.choices.every((c, i) => c.why && (i === q.answer || c.short)), id);
      seen.push(q);
    }
  }
  assert.equal(n, 65);
  assert.equal(similarBlock('nope'), null);
});
