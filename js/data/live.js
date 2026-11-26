// Live adapter: StudyFox's Supabase project, through the functions that already exist there
// (student_count, top_sharers) and the student's synced progress.
import { db } from '../cloud.js';
import { foxStats, myAvatar, topSharers } from '../members.js';

const COUNT_KEY = 'sf_student_count';
const SAMPLE_FOXES = [
  { fur: 'orange', eyes: 'shiny', mouth: 'smile', shirt: 'oxford', color: 'sky', hat: 'none', glasses: 'round' },
  { fur: 'cream', eyes: 'open', mouth: 'grin', shirt: 'hoodie', color: 'sage', hat: 'beanie', glasses: 'none' },
  { fur: 'brown', eyes: 'wink', mouth: 'smile', shirt: 'polo', color: 'navy', hat: 'cap', glasses: 'none' },
];

export const live = {
  name: 'live',
  /** Count of student accounts. Public. Resolves the last saved count if the request fails, else 0. */
  async studentsCount() {
    let saved = 0; try { saved = +localStorage.getItem(COUNT_KEY) || 0; } catch {}
    try {
      const sb = await db();
      if (!sb) return saved;
      const { data, error } = await sb.rpc('student_count');
      if (error || !(data > 0)) return saved;
      try { localStorage.setItem(COUNT_KEY, String(data)); } catch {}
      return data;
    } catch { return saved; }
  },
  cachedStudentsCount() { try { return +localStorage.getItem(COUNT_KEY) || 0; } catch { return 0; } },
  /** Top students by friends who joined, with their foxes. Public. */
  async topSharers(n = 5) { return topSharers(db(), n); },
  // Foxes shown beside the student count. These are styles, not real students.
  sampleFoxes: () => SAMPLE_FOXES,
  /** Streak, questions answered, lessons finished, friends who joined, for the signed-in student. */
  unlockProgress() {
    const s = foxStats();
    return { streak: s.streak, questions: s.questions, lessons: s.lessons, friends: s.shares };
  },
  accountFox: () => myAvatar(),
};
