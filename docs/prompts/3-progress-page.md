# Prompt 3: skill history and Progress page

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
<goal>A Progress page that shows where the student started, where they are and what is weak.</goal>
<why>We only keep lifetime totals per skill, so we can't show change over time. This history also powers Prompt 4.</why>
<files>js/store.js recordAnswer, js/content/ap-bank.js recordAP, js/views/dashboard.js (sparkline, score points).
Canvas: Progress, ProgressAll, ProgressWeek, ProgressPhysics, ProgressPhone.</files>
<steps>
1. New DOM-free js/skills.js and store key skillLog: the last 10 answers per skill as {ts, right}, combined across
   devices by time and trimmed. SAT, ACT and AP. AP stores its unit at answer time.
2. One rule used everywhere: fewer than 5 answers "Not enough yet", under 60% "Weak", 60 to 79% "Shaky", 80% and up "Good".
3. Route #/progress: start, now and goal scores (only from real practice tests), skills with change over time, study time from
   focusLog, what to do next. History starts now, so show an honest empty state and don't guess the past.
4. Link it from Home's "Your progress" card and the account menu. Keep #/review.
</steps>
<not_now>Score predictions, comparing students.</not_now>
<evidence>Tests for the rule, trimming and merging. Screenshots with no data, a little data and a lot.</evidence>
<done_when>
`npm test` and the build pass (restore index.html after the build). Checked in the browser at 375 px and desktop: no
console errors, no sideways scroll, dark mode readable. Show the evidence, list what was not tested, update
docs/REDESIGN_NOTES.md, commit on `redesign`, then stop.
</done_when>
```
