// SAT Math questions (docs/SAT_MATH_PLAN.md): every generator makes sound questions, and the rebuilt skills have
// enough different kinds of question at every level that students learn the idea, not one template.
import assert from 'node:assert/strict';

globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const { makeQuestion } = await import('../js/gen/index.js');
const { mathGens } = await import('../js/gen/math.js');
const { parseSpr } = await import('../js/util.js');

const fails = [];
function test(name, fn) { try { fn(); console.log(`  ok   ${name}`); } catch (e) { fails.push(name); console.log(`  FAIL ${name}: ${e.message.split('\n')[0]}`); } }
const SEEDS = 300, sat = mathGens.filter((g) => g.sat);
const plain = (s) => String(s).replace(/<[^>]+>/g, ' ');
// A question's raw output (with its declared kind), and the finished question a student sees.
const raw = (g, d, seed) => { const { rng } = globalThis.__rng; return g.gen(rng(seed), d, 'SAT'); };
globalThis.__rng = await import('../js/util.js');

console.log('SAT Math questions');
test('every SAT Math question is complete: four different choices, one answer, no broken text', () => {
  for (const g of sat) for (let d = 1; d <= 3; d++) for (let i = 1; i <= 60; i++) {
    const q = makeQuestion(g.key, 'SAT', d, i * 7919), where = `${g.key} level ${d} seed ${i * 7919}`;
    const text = plain([q.stem, q.expl, ...(q.choices || []), ...(q.choiceExpl || [])].join(' ')).replace(/\$[^$]*\$/g, ' '); // math like \frac{x}{7} is fine
    assert.ok(!/undefined|NaN|\{[a-z]\}|\[object/.test(text), `${where}: broken text: ${text.match(/.{0,30}(undefined|NaN|\{[a-z]\}|\[object).{0,30}/)?.[0]}`);
    if (q.type === 'mc') {
      assert.equal(q.choices.length, 4, `${where}: ${q.choices.length} choices`);
      assert.equal(new Set(q.choices).size, 4, `${where}: two choices are the same`);
      assert.ok(q.answer >= 0 && q.answer < 4, `${where}: no right answer`);
    } else assert.ok(q.accept?.length, `${where}: no accepted answer`);
  }
});

// The rebuilt skills: each declares how many kinds it has per level (g.shapes).
const rebuilt = sat.filter((g) => g.shapes);
test('rebuilt skills: at least 6 kinds of question at every level, and every kind shows up', () => {
  assert.ok(rebuilt.length >= 1, 'no rebuilt skill yet');
  for (const g of rebuilt) for (let d = 1; d <= 3; d++) {
    assert.ok(g.shapes[d] >= 6, `${g.key} level ${d} has only ${g.shapes[d]} kinds`);
    const seen = new Set();
    for (let i = 1; i <= SEEDS; i++) seen.add(raw(g, d, i * 104729).shape);
    assert.equal(seen.size, g.shapes[d], `${g.key} level ${d}: ${seen.size} of ${g.shapes[d]} kinds appeared in ${SEEDS} questions`);
  }
});
test('rebuilt skills: every wrong choice says which mistake it is', () => {
  for (const g of rebuilt) for (let d = 1; d <= 3; d++) for (let i = 1; i <= SEEDS; i++) {
    const out = raw(g, d, i * 104729);
    out.mc.why.forEach((w, k) => { if (k !== out.mc.answer) assert.ok(String(w).length > 15, `${g.key} level ${d} (${out.shape}): choice ${'ABCD'[k]} has no reason`); });
  }
});
test('rebuilt skills: the typed answer and the right choice are the same number', () => {
  const val = (s) => parseSpr(plain(s).replace(/&#36;|\$|%|,|\{|\}/g, '').trim());
  for (const g of rebuilt) for (let d = 1; d <= 3; d++) for (let i = 1; i <= SEEDS; i++) {
    const out = raw(g, d, i * 104729);
    if (!out.spr) continue;
    const pick = val(out.mc.choices[out.mc.answer]);
    assert.ok(Math.abs(pick - Number(out.spr.accept[0])) < 0.006, `${g.key} level ${d} (${out.shape}): choice says ${out.mc.choices[out.mc.answer]}, typed answer ${out.spr.accept[0]}`);
  }
});

// Percentages: each kind's answer worked out a second way, from the numbers in the question.
test('Percentages: answers solved a second way from the question text', () => {
  const g = sat.find((x) => x.key === 'psda.percent'), n = (s) => Number(String(s).replace(/,/g, ''));
  let checked = 0;
  for (let d = 1; d <= 3; d++) for (let i = 1; i <= SEEDS; i++) {
    const out = raw(g, d, i * 104729), s = plain(out.stem).replace(/&#36;/g, '$'), ans = out.spr ? Number(out.spr.accept[0]) : null;
    const nums = [...s.matchAll(/\d[\d,]*(\.\d+)?/g)].map((m) => n(m[0]));
    const close = (a, b) => assert.ok(Math.abs(a - b) < 0.006, `${out.shape}: expected ${a}, question says ${b}\n${s}`);
    switch (out.shape) {
      case 'percent-of': { const [N, p] = /(\d[\d,]*)\D+?(\d+)%/.exec(s).slice(1).map(n); close((N * p) / 100, ans); break; }
      case 'what-percent': close((100 * nums[1]) / nums[0], ans); break;
      case 'one-discount': close(nums[0] * (1 - nums[1] / 100), ans); break;
      case 'percent-left': close(nums[0] * (1 - nums[1] / 100), ans); break;
      case 'percent-change': close((100 * Math.abs(nums[1] - nums[0])) / nums[0], ans); break;
      case 'original-before-discount': close(nums[1] / (1 - nums[0] / 100), ans); break;
      case 'before-increase': close(nums[0] / (1 + nums[1] / 100), ans); break;
      case 'two-changes': close(nums[0] * (1 + nums[1] / 100) * (1 - nums[2] / 100), ans); break;
      case 'tax-and-tip': close(nums[0] * (1 + (nums[1] + nums[2]) / 100), ans); break;
      case 'big-increase-back': close(nums[1] / (1 + nums[0] / 100), ans); break;
      case 'percent-chain': close(nums[0] * (1 + nums[1] / 100) * (1 - nums[2] / 100), ans); break;
      case 'percent-of-percent': close(100 * (1 + nums[0] / 100) * (1 - nums[1] / 100), ans); break;
      case 'same-percent-up-down': { // try every whole percent: exactly one gives the final price
        const ok = []; for (let p = 1; p < 100; p++) if (Math.abs(nums[0] * (1 + p / 100) * (1 - p / 100) - nums[1]) < 0.006) ok.push(p);
        assert.deepEqual(ok, [ans], `${out.shape}: ${s}`); break;
      }
      case 'markup-discount': close(100 * (1 + nums[0] / 100) * (1 - nums[1] / 100), ans); break;
      case 'combined-groups': close((nums[0] * nums[1] + nums[2] * nums[3]) / (nums[1] + nums[3]), ans); break;
      default: continue; // table and expression kinds: checked by the choice tests above
    }
    checked++;
  }
  assert.ok(checked > 500, `only ${checked} answers were checked`);
});

// How varied each SAT Math skill is today (numbers ignored). Printed to track the plan; only rebuilt skills must pass.
const shapeOf = (s) => plain(s).replace(/\\[a-z]+/g, '').replace(/-?\d[\d,]*(\.\d+)?/g, '#').replace(/\b[A-Z][a-z]+\b/g, 'N').replace(/\s+/g, ' ').slice(0, 70);
console.log('  Kinds of question per level (1 / 2 / 3); * = rebuilt');
for (const g of sat) {
  const row = [1, 2, 3].map((d) => (g.shapes ? g.shapes[d] : new Set(Array.from({ length: 60 }, (_, i) => shapeOf(makeQuestion(g.key, 'SAT', d, i * 7919).stem))).size));
  console.log(`     ${(g.sat.skill + (g.shapes ? ' *' : '')).slice(0, 52).padEnd(53)} ${row.join(' / ')}`);
}
if (fails.length) { console.log(`\n${fails.length} failed`); process.exit(1); }
console.log('SAT Math questions OK.');
