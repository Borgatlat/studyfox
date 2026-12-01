// 2027 AP Exam dates, from the College Board (apstudents.collegeboard.org/exam-dates, read Nov 30, 2026).
// Exams run in schools May 3–7 and May 10–14, 2027. Start times come from each school's AP coordinator,
// so only the date is shown. Update this file each fall when the next year's schedule comes out.
export const AP_EXAM_WINDOW = { year: 2027, first: '2027-05-03', last: '2027-05-14' };

// course id -> [[date, what], ...]. Digital portfolio deadlines are 11:59 p.m. ET.
export const AP_EXAM_DATES = {
  calculus: [['2027-05-10', 'Calculus AB and BC exams']],
  'ap-calc-bc': [['2027-05-10', 'Calculus AB and BC exams']],
  statistics: [['2027-05-11', 'Statistics exam']],
  'ap-precalc': [['2027-05-11', 'Exam']],
  'ap-bio': [['2027-05-03', 'Exam']],
  'ap-chem': [['2027-05-06', 'Exam']],
  'ap-enviro': [['2027-05-13', 'Exam']],
  'ap-physics-1': [['2027-05-05', 'Exam']],
  'ap-physics-2': [['2027-05-06', 'Exam']],
  'ap-physics-c-mech': [['2027-05-03', 'Exam']],
  'ap-physics-c-em': [['2027-05-05', 'Exam']],
  'ap-lang': [['2027-05-12', 'Exam']],
  'ap-lit': [['2027-05-05', 'Exam']],
  'ap-seminar': [['2027-04-30', 'Seminar and Research performance tasks due'], ['2027-05-10', 'AP Seminar exam']],
  apush: [['2027-05-07', 'Exam']],
  'ap-world': [['2027-05-06', 'Exam']],
  'ap-euro': [['2027-05-04', 'Exam']],
  'ap-afam': [['2027-05-06', 'Exam']],
  'ap-gov': [['2027-05-04', 'Exam']],
  'ap-comp-gov': [['2027-05-14', 'Exam']],
  'ap-macro': [['2027-05-07', 'Exam']],
  'ap-micro': [['2027-05-04', 'Exam']],
  'ap-psych': [['2027-05-14', 'Exam']],
  'ap-hug': [['2027-05-03', 'Exam']],
  'ap-csa': [['2027-05-12', 'Exam']],
  'ap-csp': [['2027-04-30', 'Create performance task due'], ['2027-05-14', 'Exam']],
  'ap-art-history': [['2027-05-12', 'Exam']],
  'ap-music-theory': [['2027-05-10', 'Exam']],
  'ap-art-design': [['2027-05-07', 'Portfolio due']],
  'ap-world-languages': [['2027-04-30', 'Personalized Project Reference due'], ['2027-05-03', 'Italian'], ['2027-05-06', 'French'],
    ['2027-05-07', 'German'], ['2027-05-11', 'Japanese'], ['2027-05-13', 'Spanish Language and Chinese'], ['2027-05-14', 'Spanish Literature and Latin']],
};

const day = (iso) => new Date(`${iso}T12:00:00`);
const today = () => { const d = new Date(); d.setHours(12, 0, 0, 0); return d; };
export const daysUntil = (iso) => Math.round((day(iso) - today()) / 864e5);
export const fmtExamDate = (iso, opts = { weekday: 'short', month: 'short', day: 'numeric' }) => day(iso).toLocaleDateString('en-US', opts);

/** Upcoming dates for a course (past ones dropped), or []. */
export const examDatesFor = (id) => (AP_EXAM_DATES[id] || []).filter(([d]) => daysUntil(d) >= 0);
/** The main exam date for a course card: the last upcoming date. */
export const mainExamDate = (id) => { const l = examDatesFor(id); return l.length ? l[l.length - 1][0] : null; };
/** Short label for a class card, like "Exam Mon, May 10", or '' once it's past. */
export function examCardLabel(id) {
  if (id === 'ap-world-languages') return daysUntil('2027-05-14') >= 0 ? 'Exams May 3–14, by language' : '';
  if (id === 'ap-art-design') { const d = mainExamDate(id); return d ? `Portfolio due ${fmtExamDate(d)}` : ''; }
  const d = mainExamDate(id);
  return d ? `Exam ${fmtExamDate(d)}` : '';
}
