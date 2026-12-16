// Talk to "Ask your fox" (netlify/functions/fox.mjs at /api/fox). Chats are kept on this device.
// On localhost, tools/local.mjs answers with the key in key.txt. Without a key, a clearly labeled sample shows how every block type looks.
import { store } from '../store.js';
import { weakSkills as weakest } from '../skills.js';
import { DATA_MODE } from '../data/mode.js';
import { blankMemory, remember, checked, dueSkills, memoryText } from './memory.js';
import { ratingText } from '../skills.js';

const MEM = 'sf_fox_mem', ID = 'sf_fox_id', CHATS = 'sf_fox_chats', LEFT = 'sf_fox_left';
export const DAILY = 20;

function foxId() {
  let id = localStorage.getItem(ID);
  if (!id) { id = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem(ID, id); }
  return id;
}

/** Questions left today, as last reported by the server (or the daily limit). */
export function leftToday() {
  try { const v = JSON.parse(localStorage.getItem(LEFT) || 'null'); return v && v.day === new Date().toISOString().slice(0, 10) ? v.left : DAILY; } catch { return DAILY; }
}
const setLeft = (left) => localStorage.setItem(LEFT, JSON.stringify({ day: new Date().toISOString().slice(0, 10), left }));

/** The skills this student misses most, so the fox can aim its help. */
export function weakSkills() {
  const d = store.data();
  return ['SAT', 'ACT'].flatMap((t) => weakest(d, t)).sort((a, b) => a.c / a.t - b.c / b.t).slice(0, 5).map((s) => s.skill);
}
// What the fox remembers (js/fox/memory.js), per account on this device.
export const memory = () => Object.assign(blankMemory(), store.readLocal(MEM, {}));
const keep = (m) => store.writeLocal(MEM, m);
export const dueForReview = () => dueSkills(memory());
/** A practice question in the chat was answered: right or wrong and how sure (1 to 3). */
export function notePractice(tag, right, sure) { const skill = String(tag || '').split('·').pop().trim(); keep(checked(memory(), skill, right, sure)); }
export const foxName = () => store.data().settings.foxName || '';
export function setFoxName(name) { store.data().settings.foxName = name.trim().slice(0, 30); store.save(); }

/**
 * messages: [{ role: 'user' | 'assistant', content }] (assistant content is the JSON answer as a string).
 * context: { page, question, choices, correct, picked, explanation }.
 * Resolves to { lead, blocks, followups, left } or throws Error(message for the student).
 */
export async function askFox(messages, context = {}) {
  const m = memory();
  const body = { messages, context: { ...context, foxName: foxName(), weak: weakSkills(), memory: memoryText(m), due: dueSkills(m).slice(0, 5), ratings: ratingText(store.data(), 'SAT') } };
  let r;
  try {
    r = await fetch('/api/fox', { method: 'POST', headers: { 'content-type': 'application/json', 'x-fox-id': foxId() }, body: JSON.stringify(body) });
  } catch { r = null; }
  if ((!r || r.status === 404 || r.status === 405 || r.status === 501) && DATA_MODE === 'mock') return demoAnswer(messages[messages.length - 1].content);
  if (!r) throw new Error('Couldn’t reach your fox. Check your connection.');
  const data = await r.json().catch(() => ({}));
  if (data.left != null) setLeft(data.left);
  if (!r.ok) throw new Error(data.error || 'Your fox had a problem. Try again.');
  if (data.memory) keep(remember(memory(), data.memory));
  return data;
}

/**
 * The fox writes what to do in each session of a finals plan (netlify/lib/finals.mjs). Dates and minutes stay StudyFox's.
 * plan: { classes: [{ name, date, level, topics }], sessions: [{ name, date, min, kind, topics }] }, never grades.
 * Resolves to { items: { sessionNumber: text }, tip, left } or throws Error(message for the student).
 */
export async function askFoxFinals(finals) {
  let r;
  try { r = await fetch('/api/fox', { method: 'POST', headers: { 'content-type': 'application/json', 'x-fox-id': foxId() }, body: JSON.stringify({ finals }) }); } catch { throw new Error('Couldn’t reach your fox. Check your connection.'); }
  if ([404, 405, 501].includes(r.status)) throw new Error('Your fox isn’t switched on here.');
  const data = await r.json().catch(() => ({}));
  if (data.left != null) setLeft(data.left);
  if (!r.ok || !data.items) throw new Error(data.error || 'Your fox had a problem.');
  return data;
}

// ---------- Chats on this device ----------
export function chats() { try { return JSON.parse(localStorage.getItem(CHATS) || '[]'); } catch { return []; } }
export function saveChat(chat) {
  const all = chats().filter((c) => c.id !== chat.id);
  all.unshift({ ...chat, ts: Date.now() });
  try { localStorage.setItem(CHATS, JSON.stringify(all.slice(0, 30))); } catch { /* storage full */ }
}
export function deleteChat(id) { localStorage.setItem(CHATS, JSON.stringify(chats().filter((c) => c.id !== id))); }

// ---------- Local demo (localhost only) ----------
function demoAnswer(q) {
  const t = q.toLowerCase();
  const note = { type: 'text', md: '_Sample answer: there’s no OpenAI key on this computer yet. Paste one into .env (or key.txt), save, and ask again for a real answer._' };
  if (/hint/.test(t)) return { lead: 'Here’s a small push.', blocks: [{ type: 'hint', md: 'Which force makes the box speed up along the ramp? Write it in terms of $g$ and $\\theta$ before you plug in numbers.' }, note], followups: ['Another hint', 'Check my answer'], left: DAILY };
  if (/parallel|axis|torque|rotat|roll/.test(t)) {
    return {
      lead: 'The parallel-axis theorem moves rotational inertia to a new axis.',
      blocks: [
        { type: 'text', md: 'If you know an object’s rotational inertia about an axis through its **center of mass**, $I_{cm}$, then about any parallel axis a distance $d$ away: $$I = I_{cm} + Md^2$$ Since $Md^2$ is never negative, spinning about the center of mass is always the easiest.' },
        { type: 'text', md: '**Why not just $I_{cm}$?** That’s the most common slip: when the axis moves, more of the mass is far from it, and mass far from the axis counts with $r^2$.' },
        { type: 'sim', kind: 'incline-race', settings: [{ name: 'shape', value: 'hoop' }], try: 'Compare the hoop and the disk: same mass, but the hoop’s mass is all far from the center.' },
        { type: 'practice', tag: 'AP Physics C · Rotation', question: 'A thin rod of mass $M$ and length $L$ has $I_{cm} = \\tfrac{1}{12}ML^2$. What is its rotational inertia about one end?', choices: ['$\\tfrac{1}{12}ML^2$', '$\\tfrac{1}{4}ML^2$', '$\\tfrac{1}{3}ML^2$', '$\\tfrac{13}{12}ML^2$'], answer: 2, explanation: 'The end is $d = L/2$ from the center: $I = \\tfrac{1}{12}ML^2 + M(\\tfrac{L}{2})^2 = \\tfrac{1}{12}ML^2 + \\tfrac{3}{12}ML^2 = \\tfrac{1}{3}ML^2$.', why_wrong: ['That’s about the center. The axis moved.', 'That’s only the $Md^2$ part. Add $I_{cm}$ too.', '', 'That uses $d = L$, the whole rod. The center is only $L/2$ from the end.'] },
        note,
      ],
      followups: ['Give me a hint', 'Why is it Md² and not Md?', 'Make a similar problem'], left: DAILY,
    };
  }
  return {
    lead: 'Let’s work it out together.',
    blocks: [
      { type: 'text', md: 'What have you tried so far? Tell me your first step and I’ll tell you if it’s on track.' },
      { type: 'graph', expressions: ['y=x^2-4', 'y=2x+1'], xmin: -6, xmax: 6, ymin: -6, ymax: 12, caption: 'Where the two graphs cross, both sides are equal. Drag the graph and click the gray points.' },
      { type: 'fbd', object: 'Box on a ramp', forces: [{ label: 'mg', angle_deg: -90, size: 10 }, { label: 'N', angle_deg: 60, size: 8.7 }, { label: 'f', angle_deg: 150, size: 3 }], caption: 'Gravity straight down, the normal force out of the surface, friction up the ramp.' },
      note,
    ],
    followups: ['Give me a hint', 'Check my work', 'Make a similar problem'], left: DAILY,
  };
}
