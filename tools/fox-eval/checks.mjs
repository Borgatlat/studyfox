// Automatic checks on one fox answer: no AI, no network. Each failed check is one plain sentence.
import { drawDiagram } from '../../js/fox/diagram.js';

const FILLER = /\b(great question|let'?s dive|i'?d be happy|absolutely!|certainly!|as an ai)\b/i;
const REASON = /\b(because|so |so,|since|which|this (is|means|gives|tells)|that'?s why|to (find|get|make|keep|see|cancel)|then|means)\b/i;
const plain = (s) => String(s ?? '').replace(/\$\$[^$]*\$\$|\$[^$]*\$/g, 'X').replace(/\*\*/g, '');
const sentences = (s) => plain(s).split(/(?<=[.!?])\s+(?=[A-Z0-9(])/).map((x) => x.trim()).filter((x) => x.split(/\s+/).length > 2);
const words = (s) => plain(s).split(/\s+/).filter(Boolean).length;

/** q: a test question; a: the fox's reply ({ lead, blocks, ... } or { error }). Returns { pass, fails: [] , stats }. */
export function check(q, a) {
  const fails = [];
  if (!a || a.error) return { pass: false, fails: [`no answer: ${a?.error || 'nothing came back'}`], stats: {} };
  const blocks = a.blocks || [];
  const texts = [a.lead, ...blocks.flatMap((b) => (b.type === 'steps' ? b.items : b.type === 'text' || b.type === 'hint' ? [b.md] : []))].filter(Boolean);
  const all = texts.join('\n');
  const sents = texts.flatMap(sentences), lens = sents.map(words);
  const diagrams = blocks.filter((b) => b.type === 'diagram');
  const steps = blocks.filter((b) => b.type === 'steps').flatMap((b) => b.items || []);
  const stats = { words: words(all), sentences: sents.length, longest: Math.max(0, ...lens), avg: lens.length ? +(lens.reduce((x, y) => x + y, 0) / lens.length).toFixed(1) : 0, steps: steps.length, diagrams: diagrams.length };

  const hintOnly = /^give me a hint/i.test(q.ask), checking = /^check my work/i.test(q.ask);
  const full = !hintOnly && !checking && /full solution|explain|walk me through|step by step|how (do|can|to)|why|what is|which way|when do/i.test(q.ask);

  if (FILLER.test(all)) fails.push('uses filler like "Great question"');
  if (stats.longest > 32) fails.push(`a sentence is ${stats.longest} words long (keep under 32)`);
  if (stats.avg > 19) fails.push(`sentences average ${stats.avg} words (keep under 19)`);
  for (const b of blocks) if ((b.type === 'text' || b.type === 'hint') && sentences(b.md).length > 4) { fails.push('a paragraph has more than 4 sentences'); break; }
  if (hintOnly) {
    if (stats.words > 70) fails.push(`a hint should be short, this one is ${stats.words} words`);
    if (steps.length) fails.push('a hint gave a full list of steps');
  }
  if (full && q.diagram !== false && /full solution|walk me through|step by step/i.test(q.ask)) {
    if (steps.length < 3) fails.push('a full solution needs at least 3 numbered steps');
    if (steps.length > 9) fails.push(`too many steps (${steps.length})`);
    const why = steps.filter((s) => REASON.test(plain(s))).length;
    if (steps.length && why / steps.length < 0.6) fails.push(`only ${why} of ${steps.length} steps say why`);
  }
  if (q.diagram && !diagrams.length && !blocks.some((b) => b.type === 'fbd' || b.type === 'sim' || b.type === 'graph')) fails.push('this question needs a picture, and there is none');
  for (const d of diagrams) {
    const { issues } = drawDiagram(d);
    for (const i of issues) fails.push(`diagram: ${i}`);
    const unl = (d.parts || []).filter((p) => p.kind === 'arrow' && !String(p.label).trim()).length;
    if (unl) fails.push(`diagram: ${unl} arrow(s) without a label`);
    if ((d.parts || []).length < 2) fails.push('diagram: almost empty');
    if (!String(d.caption || '').trim()) fails.push('diagram: no caption');
    // Labels in the picture should show up in the words, so the student can match them.
    const labels = (d.parts || []).filter((p) => p.kind === 'arrow' && p.label && !/\d/.test(p.label) && String(p.label).length <= 8).map((p) => String(p.label).replace(/[_{}\\$]/g, '').toLowerCase());
    const said = plain(all.replace(/[_{}\\$]/g, '')).toLowerCase() + ' ' + all.replace(/[_{}\\$]/g, '').toLowerCase();
    const missing = labels.filter((l) => l.length && !said.includes(l.replace(/theta/, 'θ')) && !said.includes(l));
    if (missing.length) fails.push(`diagram labels not used in the words: ${missing.join(', ')}`);
  }
  return { pass: !fails.length, fails, stats };
}
