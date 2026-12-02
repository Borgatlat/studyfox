# Prompt 4: study plan

Paste everything below into a fresh session.

```xml
<project>
StudyFox, C:\Users\sborg\Downloads\studyfox, branch `redesign`. Plain JS ES modules, hash router in js/app.js.
Read docs/REDESIGN_NOTES.md and the files named below before changing anything.
</project>
<rules>
- Match the canvas https://claude.ai/artifact/6YL4xJvF9fF8fGkHBBaikB. Read the named pages first. Canvas text is
  sample data: show real student data, never invented scores or streaks.
- Keep logic in DOM-free modules, because the iOS app shares js/ code. Export what it needs in mobile/src/lib/shared.ts.
- Every new key in js/store.js needs its own rule in merge(), with a test. Without one, a device with an older or empty
  copy can overwrite the student's data.
- Keep the shapes of progress.stats and progress.ap: class leaderboards in Supabase read them.
- CSS class prefixes must be new (grep css/ first); fx- and fs- are taken. Keep old URLs working.
- Never push, run migrations, touch the ProxI Supabase project, handle keys, or add a paid service without asking.
- No peer tutoring. No copied College Board, ACT or other publishers' questions.
- Build what is listed and nothing extra. If something is impossible, say so instead of faking it.
</rules>
<goal>Give a test date and minutes per day, get a daily plan that adjusts itself.</goal>
<files>js/skills.js from Prompt 3, js/views/dashboard.js Today list, settings.testDate, js/content/ap-exam-dates.js,
js/views/focus.js. Canvas: StudyPlan, PlanSetup, PlanLesson, PlanPractice, PlanCheck, and their phone versions.</files>
<steps>
1. DOM-free js/plan.js: same inputs give the same plan. Weak skills first (short lesson, then practice), retries of old
   misses, flashcards, and a mini mock the day before the test.
2. Never exceed the chosen minutes. A missed day moves forward without blame; if it doesn't fit, say what was dropped.
3. Setup in about a minute: test (SAT, ACT or an AP class, with dates filled in), days, minutes.
4. Home's Today list reads from the plan when there is one. "Do today as a focus session" hands it to Focus.
5. Tasks tick off from real work (answers, lessons, cards), not only by tapping.
</steps>
<not_now>AI-written plans, Goal pages.</not_now>
<evidence>Tests: missed days, test tomorrow, date passed, no data, two devices, daylight saving.</evidence>
<done_when>
`npm test` and the build pass (restore index.html after the build). Checked in the browser at 375 px and desktop: no
console errors, no sideways scroll, dark mode readable. Show the evidence, list what was not tested, update
docs/REDESIGN_NOTES.md, commit on `redesign`, then stop.
</done_when>
```
