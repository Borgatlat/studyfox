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

// Sample news posts (the pinned one is the live site's Nov 21, 2026 post).
export const MOCK_NEWS = [
  { id: 1, pinned: true, created_at: '2026-11-21T15:00:00Z', image_url: '', cta_url: '/fox', cta_label: 'Make your fox', title: 'Thank you for 1,000+ students! Meet your fox',
    body: "StudyFox just passed 1,000 students, and it's now over 1,300. When I started building this, I hoped it would help a few friends study. Seeing this many of you use it every day means a lot. Thank you for studying here, sharing it with friends, and sending ideas and bug reports. You've made StudyFox better.\n\nTo celebrate, every student now has their own fox. Pick its fur, eyes, mouth, shirt, hat, and glasses, and some items are only for students who earn them: keep a study streak, answer lots of questions, finish lessons, or share StudyFox with friends.\n\nThank you for being here. Keep studying!\nDaniel" },
  { id: 2, pinned: false, created_at: '2026-11-10T15:00:00Z', image_url: '', title: 'Sample post without a photo',
    body: 'Mock data for local work. Unpinned posts without a photo show without a cover.' },
];

const hasProgress =() => { const s = foxStats(); return s.questions || s.lessons || s.streak || s.shares; };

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
