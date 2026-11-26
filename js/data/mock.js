// Mock adapter: seeded sample data for local work. Nothing here reaches the network.
// The numbers are samples from the live site on Nov 24, 2026 (handoff doc), not real counts.
import { foxStats, myAvatar } from '../members.js';
import { store } from '../store.js';

const SAMPLE_FOXES = [
  { fur: 'orange', eyes: 'shiny', mouth: 'smile', shirt: 'oxford', color: 'sky', hat: 'none', glasses: 'round' },
  { fur: 'cream', eyes: 'open', mouth: 'grin', shirt: 'hoodie', color: 'sage', hat: 'beanie', glasses: 'none' },
  { fur: 'brown', eyes: 'wink', mouth: 'smile', shirt: 'polo', color: 'navy', hat: 'cap', glasses: 'none' },
  { fur: 'brown', eyes: 'shiny', mouth: 'grin', shirt: 'hoodie', color: 'sky', hat: 'none', glasses: 'none' },
  { fur: 'cream', eyes: 'open', mouth: 'smile', shirt: 'oxford', color: 'navy', hat: 'beanie', glasses: 'round' },
];
const SHARERS = [['Maya', 14], ['Leo', 11], ['Sam', 9], ['Priya', 7], ['Jordan', 6]];
// A sample student, used when this device has no progress yet so pages have something to show.
const SAMPLE_PROGRESS = { streak: 6, questions: 312, lessons: 18, friends: 3 };

const hasProgress = () => { const s = foxStats(); return s.questions || s.lessons || s.streak || s.shares; };

export const mock = {
  name: 'mock',
  async studentsCount() { return 9392; },
  cachedStudentsCount: () => 9392,
  async topSharers(n = 5) {
    return SHARERS.slice(0, n).map(([name, referrals], i) => ({ no: 100 + i * 37, name, referrals, avatar: SAMPLE_FOXES[i] }));
  },
  sampleFoxes: () => SAMPLE_FOXES,
  unlockProgress() {
    if (!store.user() || !hasProgress()) return { ...SAMPLE_PROGRESS };
    const s = foxStats();
    return { streak: s.streak, questions: s.questions, lessons: s.lessons, friends: s.shares };
  },
  accountFox: () => myAvatar(),
};
