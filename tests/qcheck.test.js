// The question checker must pass the gold questions and catch every deliberately broken one
// (tools/qcheck/fixtures/broken.mjs), each for the right reason. Run with `node tests/qcheck.test.js`.
import assert from 'node:assert/strict';
const { TEMPLATES, remix } = await import('../js/content/em/templates.js');
const { TEMPLATES: BROKEN } = await import('../tools/qcheck/fixtures/broken.mjs');
const { problems, copying } = await import('../tools/qcheck/checks.mjs');

const fails = [];
function test(name, fn) { try { fn(); console.log(`  ok   ${name}`); } catch (e) { fails.push(name); console.log(`  FAIL ${name}: ${e.message.split('\n')[0]}`); } }
const gold = (t) => ({ id: t.id, params: t.gold, ...t.make(t.gold) });

console.log('Question checker');
test('every gold question and 10 remixes of each pass', () => {
  for (const t of TEMPLATES) {
    assert.deepEqual(problems(gold(t), t), [], t.id);
    for (let s = 1; s <= 10; s++) assert.deepEqual(problems(remix(t, s), t), [], `${t.id} seed ${s}`);
  }
});
test('there are at least 5 broken questions', () => assert.ok(BROKEN.length >= 5));
for (const t of BROKEN) {
  test(`catches ${t.id}`, () => {
    const p = problems(gold(t), t);
    assert.ok(p.some((x) => t.expect.test(x)), `expected ${t.expect}, got: ${p.join(' | ') || 'no problems'}`);
  });
}
test('catches a copy of the reference, and a rewording that keeps its numbers', () => {
  const g = gold(TEMPLATES.find((t) => t.id === 'em-gold-6'));
  assert.match(copying(g, g.stem).problems.join(), /too close/);
  assert.match(copying(g, 'Totally different words about plates hooked to a 12 volt source.').problems.join(), /reference's numbers/);
  assert.deepEqual(copying(g, 'A sphere of radius 7 cm holds 5 nC.').problems, []);
  assert.deepEqual(copying(g, null).problems, []);
});
test('a template without traps() is flagged', () => {
  const t = { ...TEMPLATES[0], traps: undefined };
  assert.match(problems(gold(t), t).join(), /no traps\(\)/);
});

if (fails.length) { console.log(`\n${fails.length} failed.`); process.exit(1); }
console.log('All good.');
