# Prompt 2: Focus v2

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
<goal>A student who is procrastinating can start in one tap and know what to do next.</goal>
<why>Staying focused and procrastinating were the top two problems (17 of 29 each). Today the shortest session is 10
minutes, it's easy to miss, and it only has SAT/ACT questions and cards.</why>
<files>js/views/focus.js, css/focus.css, js/views/dashboard.js, js/content/ap-bank.js, js/views/lesson-player.js,
js/views/learn.js. Canvas: FocusSetup, FocusSession.</files>
<steps>
1. "Just start: 5 minutes" on the signed-in Home: one tap opens a one-block session. At the end offer "Keep going: 10 more".
2. AP questions as a block for classes in settings.studying: load with apQuestions, pick with pickAP, save with
   recordAP. Handle loading, offline and no questions. AP text must go through rich() from js/views/ap.js.
3. The next lesson in a course as a block, using mountLessonPlayer with withSims. Finishing it marks it learned. The
   once-a-second timer must not reset the lesson.
4. Finish screen: one next step (review misses, continue lesson, or stop), from this session's real results.
5. Reminders: choose days and a time, then download a repeating .ics with an alarm or open a Google Calendar link. Use
   local time. No push notifications yet.
6. Focus with a friend: a link carrying the start time and length, so both timers run together. Say that it doesn't show
   who joined. Handle links that are late or finished, and limit the values read from the link.
7. Use real elapsed time, because background tabs slow setInterval. Put streak and date logic in one local-time helper.
</steps>
<not_now>Friends' live status, push notifications, blocking other sites (a web page can't).</not_now>
<evidence>Tests for the .ics text, the shared link and the clock. Screenshots of Home, a lesson block and the finish screen.</evidence>
<done_when>
`npm test` and the build pass (restore index.html after the build). Checked in the browser at 375 px and desktop: no
console errors, no sideways scroll, dark mode readable. Show the evidence, list what was not tested, update
docs/REDESIGN_NOTES.md, commit on `redesign`, then stop.
</done_when>
```
