// The facts the home page shows about the courses. Used by tools/build-home-summary.mjs (built-in copy, so the home
// page can draw without loading every course) and by the home page itself once live content has loaded.
export const POPULAR_IDS = ['apush', 'sat-math-algebra', 'ap-bio', 'act-english', 'ap-psych', 'how-to-learn'];

export function summarize(courses, subjects) {
  const ap = courses.filter((c) => /^AP /.test(c.title));
  return {
    courses: courses.length,
    lessons: courses.reduce((n, c) => n + c.lessons.length, 0),
    apNames: [...new Set(ap.map((c) => c.title.replace(/^AP /, '').replace(/:.*$/, '').replace(/ and Composition$/, '').trim()))],
    titles: Object.fromEntries(POPULAR_IDS.map((id) => [id, courses.find((c) => c.id === id)?.title]).filter(([, t]) => t)),
    subjects: subjects.map((s) => { const cs = courses.filter((c) => c.subject === s); return [s, cs.length, cs.slice(0, 3).map((c) => c.title)]; }),
  };
}
