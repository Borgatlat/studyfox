// Real AP free-response questions, by exam year. College Board posts the three most recent years free on
// AP Central; StudyFox links to them and never copies them. Checked against each course's
// "past exam questions" page on Dec 21, 2026. Each year: [[label, pdf file], ...]. When College Board
// posts a new year, add it at the top of that course's years and drop the oldest if AP Central did.
const PDF = 'https://apcentral.collegeboard.org/media/pdf/';
const PAGE = 'https://apcentral.collegeboard.org/courses/';

const one = (f26, f25, f24) => ({ 2026: [['Questions', f26]], 2025: f25, 2024: f24 });
const sets = (base) => [['Set 1', `${base}-set-1.pdf`], ['Set 2', `${base}-set-2.pdf`]];
const single = (f) => [['Questions', f]];

// StudyFox course id -> { exam: College Board course name, page: AP Central slug, years }
const RAW = {
  calculus: { exam: 'AP Calculus AB', page: 'ap-calculus-ab', years: one('ap26-frq-calculus-ab.pdf', single('ap25-frq-calculus-ab.pdf'), single('ap24-frq-calculus-ab.pdf')) },
  'ap-calc-bc': { exam: 'AP Calculus BC', page: 'ap-calculus-bc', years: one('ap26-frq-calculus-bc.pdf', single('ap25-frq-calculus-bc.pdf'), single('ap24-frq-calculus-bc.pdf')) },
  statistics: { exam: 'AP Statistics', page: 'ap-statistics', years: one('ap26-frq-statistics.pdf', single('ap25-frq-statistics.pdf'), single('ap24-frq-statistics.pdf')) },
  'ap-precalc': { exam: 'AP Precalculus', page: 'ap-precalculus', years: one('ap26-frq-precalculus.pdf', single('ap25-frq-precalculus.pdf'), single('ap24-frq-precalculus.pdf')) },
  'ap-bio': { exam: 'AP Biology', page: 'ap-biology', years: one('ap26-frq-biology.pdf', single('ap25-frq-biology.pdf'), single('ap24-frq-biology.pdf')) },
  'ap-chem': { exam: 'AP Chemistry', page: 'ap-chemistry', years: one('ap26-frq-chemistry.pdf', single('ap25-frq-chemistry.pdf'), single('ap24-frq-chemistry.pdf')) },
  'ap-enviro': { exam: 'AP Environmental Science', page: 'ap-environmental-science', years: one('ap26-frq-environmental-science.pdf', sets('ap25-frq-environmental-science'), sets('ap24-frq-environmental-science')) },
  'ap-physics-1': { exam: 'AP Physics 1', page: 'ap-physics-1', years: one('ap26-frq-physics-1.pdf', single('ap25-frq-physics-1.pdf'), single('ap24-frq-physics-1.pdf')) },
  'ap-physics-2': { exam: 'AP Physics 2', page: 'ap-physics-2', years: one('ap26-frq-physics-2.pdf', single('ap25-frq-physics-2.pdf'), single('ap24-frq-physics-2.pdf')) },
  'ap-physics-c-mech': { exam: 'AP Physics C: Mechanics', page: 'ap-physics-c-mechanics', years: one('ap26-frq-physics-c-mech.pdf', single('ap25-frq-physics-c-mech.pdf'), sets('ap24-frq-physics-c-mech')) },
  'ap-physics-c-em': { exam: 'AP Physics C: Electricity and Magnetism', page: 'ap-physics-c-electricity-and-magnetism', years: one('ap26-frq-physics-c-em.pdf', single('ap25-frq-physics-c-em.pdf'), sets('ap24-frq-physics-c-em')) },
  'ap-lang': { exam: 'AP English Language', page: 'ap-english-language-and-composition', years: one('ap26-frq-english-language.pdf', sets('ap25-frq-english-language'), sets('ap24-frq-english-language')) },
  'ap-lit': { exam: 'AP English Literature', page: 'ap-english-literature-and-composition', years: one('ap26-frq-english-literature.pdf', sets('ap25-frq-english-literature'), sets('ap24-frq-english-lit')) },
  'ap-seminar': { exam: 'AP Seminar', page: 'ap-seminar', years: one('ap26-frq-seminar.pdf', sets('ap25-frq-seminar'), sets('ap24-frq-seminar')) },
  apush: { exam: 'AP U.S. History', page: 'ap-united-states-history', years: one('ap26-frq-us-history.pdf', sets('ap25-frq-us-history'), sets('ap24-frq-us-history')) },
  'ap-world': { exam: 'AP World History: Modern', page: 'ap-world-history', years: one('ap26-frq-world-history-modern.pdf', sets('ap25-frq-world-history-modern'), sets('ap24-frq-world-history')) },
  'ap-euro': { exam: 'AP European History', page: 'ap-european-history', years: one('ap26-frq-european-history.pdf', sets('ap25-frq-european-history'), sets('ap24-frq-european-history')) },
  'ap-afam': { exam: 'AP African American Studies', page: 'ap-african-american-studies', years: one('ap26-frq-african-american-studies.pdf', sets('ap25-frq-african-american-studies'), single('ap24-frq-african-american-studies.pdf')) },
  'ap-gov': { exam: 'AP U.S. Government and Politics', page: 'ap-united-states-government-and-politics', years: one('ap26-frq-us-gov-pol.pdf', sets('ap25-frq-us-gov-pol'), sets('ap24-frq-us-gov-pol')) },
  'ap-comp-gov': { exam: 'AP Comparative Government and Politics', page: 'ap-comparative-government-and-politics', years: one('ap26-frq-comp-gov-pol.pdf', sets('ap25-frq-comp-gov-pol'), sets('ap24-frq-comp-gov-pol')) },
  'ap-macro': { exam: 'AP Macroeconomics', page: 'ap-macroeconomics', years: one('ap26-frq-macroeconomics.pdf', sets('ap25-frq-macroeconomics'), sets('ap24-frq-macroeconomics')) },
  'ap-micro': { exam: 'AP Microeconomics', page: 'ap-microeconomics', years: one('ap26-frq-microeconomics.pdf', sets('ap25-frq-microeconomics'), sets('ap24-frq-microeconomics')) },
  'ap-psych': { exam: 'AP Psychology', page: 'ap-psychology', years: one('ap26-frq-psychology.pdf', sets('ap25-frq-psychology'), sets('ap24-frq-psychology')) },
  'ap-hug': { exam: 'AP Human Geography', page: 'ap-human-geography', years: one('ap26-frq-human-geography.pdf', sets('ap25-frq-human-geography'), sets('ap24-frq-human-geography')) },
  'ap-csa': { exam: 'AP Computer Science A', page: 'ap-computer-science-a', years: one('ap26-frq-computer-science-a.pdf', single('ap25-frq-computer-science-a.pdf'), single('ap24-frq-comp-sci-a.pdf')) },
  'ap-csp': { exam: 'AP Computer Science Principles', page: 'ap-computer-science-principles', years: one('ap26-frq-computer-science-principles.pdf', sets('ap25-frq-computer-science-principles'), sets('ap24-frq-csp')) },
  'ap-art-history': { exam: 'AP Art History', page: 'ap-art-history', years: one('ap26-frq-art-history.pdf', single('ap25-frq-art-history.pdf'), single('ap24-frq-art-history.pdf')) },
  'ap-music-theory': { exam: 'AP Music Theory', page: 'ap-music-theory', years: {
    2026: [['Theory', 'ap26-frq-music-theory.pdf'], ['Sight singing', 'ap26-frq-music-theory-sight-singing.pdf']],
    2025: [['Theory', 'ap25-frq-music-theory.pdf'], ['Sight singing', 'ap25-frq-music-theory-sight-singing.pdf']],
    2024: [['Theory', 'ap24-frq-music-theory.pdf'], ['Sight singing', 'ap24-frq-music-theory-sight-singing.pdf']] } },
};

/** { exam, page, years: [{ year, links: [{ label, url }] }] } for a course, newest year first, or null. */
export function pastExams(cid) {
  const r = RAW[cid];
  if (!r) return null;
  const years = Object.keys(r.years).map(Number).sort((a, b) => b - a)
    .map((year) => ({ year, links: r.years[year].map(([label, f]) => ({ label, url: PDF + f })) }));
  return { exam: r.exam, page: `${PAGE}${r.page}/exam/past-exam-questions`, years };
}
export const PAST_EXAM_IDS = Object.keys(RAW);

/** [lowest, highest] grade a class is usually taken in, read from its level text ("AP · Grades 10 to 12"). */
export function courseGrades(c) {
  const m = String(c?.level || '').match(/Grades? (\d+)(?:\s*to\s*(\d+))?/i);
  if (!m) return c?.ap ? [10, 12] : [9, 12];
  return [+m[1], +(m[2] || m[1])];
}
