# Redesign notes

Where the redesign stands. Read with [STUDYFOX_REDESIGN.md](STUDYFOX_REDESIGN.md) and [design/HANDOFF.md](design/HANDOFF.md).

**Status:** Phase 1, Slice 1 in progress.

| Step | State |
| --- | --- |
| Foundation: tokens, fonts, header, footer, Button, data layer | done |
| Homepage | done, checked at 1440 and 375 px |
| Motion foundation and landing-page animations ([STUDYFOX_ANIMATIONS.md](STUDYFOX_ANIMATIONS.md)) | done in Chrome; Safari, Firefox and a real phone not tested yet |
| Sign up, Log in | done |
| About | done |
| News | done |
| Make your fox (with foil cards) | done |
| Share dialog | done |
| Slice 1 review | waiting for your OK |

## How to run it locally

Serve the folder (for example `python -m http.server 8080` in the repo) and open `http://localhost:8080`.
On localhost the site runs in **mock** mode: accounts and progress stay on this device and public numbers
(student count, top sharers) are samples from `js/data/mock.js`. Add `?data=live` to the address to use the
real Supabase project instead, and `?data=mock` to switch back (remembered on this device).

## Built so far

- `css/redesign.css`: every color as a token (light and dark), mapped onto the old variable names so older
  pages pick up the new look; shared styles for Button, Card, Tag, headings, ScreenshotTile, reveal motion,
  header, footer and FAQ. `css/home.css`: the homepage.
- `js/ui/`: `button.js` (pill with the sliding arrow), `shell.js` (header in both variants, language menu,
  account menu, footer), `reveal.js`, `logo.js`, `duo-icons.js` (the canvas's 55 icons), `desmos.js`
  (loads the calculator, fails with a message), `dither.js` (the still green dither), `peek-fox.js`.
- `js/data/`: the data layer (`index.js` interface, `mock.js`, `live.js`, `mode.js`).
- Homepage: the sample question is the real SAT question of the day (old behavior), answering it records
  the answer like before, and the Calculator button opens the real Desmos.

## Motion

- `index.html` sets `html.motion-ok` in `<head>` when JavaScript runs and reduced motion is off. Every hidden
  starting state and every movement in CSS sits under that class, so without JavaScript, with the OS setting,
  or with StudyFox's own Settings > Reduce motion, everything shows in its final state.
- `js/ui/motion.js` (reduced-motion check that updates live, `whileVisible`, `onceVisible`), `reveal.js`
  (one shared observer, once, 60 ms staggers, nothing above the fold animates in), `fill.js` (scaleX bars).
- No scroll-driven CSS animations anywhere. The header line uses a top sentinel; the marquee and the fox's
  blink pause when off-screen or in a hidden tab; the floating cards and the fox's peek run once when seen.
- Button arrow: its room is reserved in the padding, so the label and arrow move with transform only.
- **/dev/motion** (localhost only): every animation with Replay, plus a "Force reduced motion" toggle.
- Not checked yet: Safari, Firefox, a real phone, Lighthouse CLS, slow-network throttling.

## Slice 1 notes

- **Sign up / Log in:** the canvas card and tabs. The canvas shows only an email field; the real flow still
  needs first name and password, so those fields stay. The invite banner shows when a friend's referral
  number is waiting (no names, since only the number is known). The site header stays on these pages.
- **About:** text still comes from `site_pages` when it's set; each section's style picks the canvas layout.
  Daniel's personal email is still shown, as on the live site today ([CHECK], open item in the handoff).
- **News:** live posts. Pinned posts without a photo get the green fox banner. Admin tools unchanged.
- **Make your fox:** picks preview right away; **Save fox** stores it. Unsaved changes are also saved when
  you leave the page, because the old page saved every pick and nothing should be lost.
- **Share dialog:** a native `<dialog>` (focus stays inside, Escape closes, focus returns). Signed-out
  visitors only see the StudyFox card. The "My fox" card is web-only for now: the phone app shares
  `js/share-text.js`, which wasn't changed. Image export (story, save) is the existing canvas drawing.
- **Invite friends** still opens the Share dialog; the Invite panel from the canvas comes with the
  signed-in pages.
- Fixed: the app sometimes didn't start when the page's load event fired before the app's code ran.

## Icons ([STUDYFOX_ICONS.md](STUDYFOX_ICONS.md))

- `studyfox-icons/`: the 55 illustrated icons (`svg/<name>.svg`, `icons.json`). **Made from the canvas's Icon
  component**, because `studyfox-icons.zip` wasn't on this computer; same names and art. Drop the zip's
  files over these and run `npm run icons` to use the originals.
- `npm run icons` (`tools/build-icons.mjs`) inlines both sets into `js/ui/sf-icons.js` and `js/ui/ui-icons.js`.
  The allowed Ionicons glyphs are listed in that script.
- `js/ui/icon.js`: `sfIcon(name, size, label)` (StudyFoxIcon) and `uiIcon(name, size)` (UiIcon).
  `tests/icons.test.js` (part of `npm test`) fails on an unknown name or a size that isn't allowed.
- **/dev/icons** (localhost only): both sets for review.

**Replaced across the site.** Every page's old `icon()` / `sticker()` call now goes through `js/ui/icon-map.js`,
which draws the replacement below (glyphs at 16 px, StudyFox icons at 24 px or larger). Calls whose meaning
depends on the spot (right/wrong verdicts, the review prompt, Desmos, marked questions, Contact, Import) call
`sfIcon` / `uiIcon` directly. `js/icons.js` and `js/course-icons.js` stay unchanged because the phone app
(`mobile/`) still draws with them. The old tinted badge boxes go clear when they hold a StudyFox icon
(`css/icons.css`), and the big faded course art on course cards is gone.

### Icon inventory: what's used today and what replaces it

Old icons come from `js/icons.js` (`icon()`, one-color line icons, and `sticker()`), `js/course-icons.js`
(course icons), and inline SVGs. "sf" = StudyFox icon, "ui" = Ionicons glyph. Where one old icon means
different things in different places, the replacement is per use.

| Old icon | Where | Replacement |
| --- | --- | --- |
| arrow, right | account, contributors, dashboard, review, ap, learn, flashcards, lesson player, news, admin | ui `chevron-forward` (rows, See all) |
| left | ap, classes, flashcards, learn, lesson player, admin | ui `chevron-back` |
| up, down | lesson player, runner, admin | ui `chevron-up` / `chevron-down`; ui `download` where it saves a file |
| x | question view, studying, tools, ap, classes, flashcards, lesson player, results, runner, admin | ui `close` (close/remove); sf `incorrect` for a wrong-answer status |
| check | question view, account, ap, flashcards, learn, lesson player, results, sponsor | ui `checkmark` inline; sf `correct` for a right-answer status or "done" |
| plus | studying, classes, admin | ui `add` |
| trash | classes, flashcards, news, admin | ui `trash` |
| edit | classes, dashboard, flashcards, news, admin | ui `create` |
| link | account, classes, flashcards, news | ui `link` |
| mail | review, news, sponsor | ui `mail` in share actions; sf `contact` for Contact |
| upload | dashboard, flashcards, news, sponsor (all are Share) | sf `share` |
| power | account, dashboard, news (sign out) | ui `log-out` |
| search | studying, ap, learn | ui `search` inside the field; sf `search` on its own |
| shuffle | fox editor, flashcards, lesson player | ui `shuffle` |
| swap | flashcards (flip) | ui `swap-horizontal` |
| star | flashcards (starred) | ui `star` |
| star | review (reviews prompt) | sf `correct` [CHECK]; see Icons to draw |
| expand | tools, lesson player, admin | ui `expand` |
| grip | tools (drag) | ui `reorder-three` |
| pause | dashboard | ui `pause` |
| timer | question of the day, runner | ui `timer` |
| bookmark | runner (exam look) | ui `bookmark`; sf `flag` on results (not exam look) |
| highlighter, home, ruler, calculator | runner (exam look) | ui `brush`, `home`, `document-text`, `calculator` (exam screens use utility glyphs only) |
| calculator | lesson player | sf `desmos` |
| globe | language help (i18n) | sf `language`; ui `globe` on the header language button |
| bell | news (pushed tag) | sf `bell` |
| megaphone | news, sponsor (announcements) | sf `news` |
| news | news | sf `news` |
| instagram, tiktok, … | news, footer, about | ui `logo-instagram`, `logo-tiktok`; other platforms: see Icons to draw |
| shield | fox editor (locked) | ui `lock-closed` |
| shield | news, sponsor, admin (admin / privacy) | sf `privacy` |
| heart | donate, speed | sf `donate` |
| coins | sponsor | sf `donate` |
| flame | ap, dashboard, speed | sf `streak` |
| bolt | admin | sf `speed` |
| clipboard | question view, ap, flashcards, lesson player, news | sf `test` |
| chart | flashcards, sponsor, admin | sf `progress` |
| cards | classes, admin | sf `flashcards` |
| brain | question view, ap, flashcards, lesson player (explain / idea) | sf `tutor`; sf `brain` only for Psychology |
| book | ap, news | sf `courses` |
| integral | ap | sf `calculus` |
| puzzle | flashcards (Match game) | sf `flashcards` [CHECK]; see Icons to draw |
| trophy | classes, lesson player, question of the day | sf `race` [CHECK]; see Icons to draw |
| users | account, classes, contributors, dashboard | sf `invite` for friends; classes: see Icons to draw |
| home | runner | see exam look above; elsewhere sf `home` |
| stickers: cards, puzzle / stopwatch / trophy, medal / party / target | flashcards, speed, practice, ap | sf `flashcards` / `speed` / `correct` (64 px); trophy and medal: see Icons to draw |
| course icons (`course-icons.js`), subject icons | learn, ap, admin, homepage chips | sf subject icons: `biology`, `chemistry`, `physics`, `environment`, `precalc`, `calculus`, `area`, `statistics`, `code`, `scroll`, `globe`, `castle`, `capitol`, `coins`, `market`, `brain`, `map`, `pen`, `books`; `sat` for SAT/ACT courses |
| inline: header share, invite, globe, chevron, check, menu | `ui/shell.js` | sf `share`, sf `invite`, ui `globe`, ui `chevron-down`, ui `checkmark`, ui `menu` |
| inline: button arrow, dialog close | `ui/button.js`, `ui/dialog.js` | ui `arrow-forward`, ui `close` |
| inline: right/wrong badges, calculator, FAQ plus, scroll arrow | `views/home.js` | ui `checkmark`, ui `close`, ui `calculator`, ui `add`, ui `arrow-down` |
| inline: text, email, story, copy | `share.js` | ui `chatbubble`, ui `mail`, ui `logo-instagram`, ui `link` |
| inline: lock, shuffle | `avatar-editor.js` | ui `lock-closed`, ui `shuffle` |
| Google, Apple, Microsoft marks | sign in | Kept: each provider's official mark, not an icon |
| logo, fox avatars, peek fox, figures, hand-drawn note arrow and underline | various | Not icons (section 5): unchanged |

### Icons to draw

Features that need an icon the set doesn't have (using the closest one until then):

- **Trophy / leaderboard** (class leaderboards, question-of-the-day race, best scores): using `race`.
- **Medal** (flashcard results): using `correct`.
- **Match game** (flashcards): using `flashcards`.
- **Classes and study groups**: using `invite`.
- **Reviews** (the leave-a-review prompt): using `correct`.
- **Arts, Music, World languages, Study skills** courses: using `pen`, `pen`, `language`, `brain`.
- **YouTube, X, Threads, Discord, LinkedIn** social links: Ionicons has filled logos for these; allowed? [CHECK]

## Slice 2 progress (rebuilt from the current canvas, Nov 27)

- **Page color:** the canvas now uses white for app pages and keeps `#f5f5f7` only on the signed-out pages
  (Main, About, News, Make your fox, Share). `body.page-mkt` does that per route.
- **Home (signed in):** `#/` for students is the canvas Home. The canvas's Ask StudyFox, mock exam upload and
  Krillian tiles aren't built yet (Phase 3), so the four study tools are Practice tests, Your progress,
  Speed rounds and Flashcards, all with real data. Scores, skill mastery, question of the day, news and
  recent activity stay below. The study plan link goes to Settings (test date) until Study plan exists.
- **SAT & ACT hub** (`#/practice`): the canvas SATHub on the real question bank. The rail skips "Plan for
  your goal score" and "Mock exam from your own test" (not built) and adds Hardest questions and Formulas,
  which already exist. The hub has no tab bar; its tiles link to those pages.
- **Review set** (`#/review`), **Score report** (`#/results/:id`), **Question player** (practice sets, the
  StudyFox look): rebuilt. Full practice tests and the test-day look keep the exam screen.
- **Desmos course** (`#/desmos`): the canvas page with all 11 lessons and 38 problems, copied from the canvas
  into `js/content/desmos-course.js`. Desmos steps type each line into the real calculator; By hand; and a
  Video mode that plays the steps on the calculator (no recorded video or voice-over yet [CHECK]). The earlier
  7-lesson Desmos course is still at `#/learn/desmos`, linked from the new page.
- **Practice tests** (`#/exams`) restyled with the hub's tiles; the exam screen has the canvas's
  "This is a StudyFox practice test" banner. The SAT & ACT pages no longer show the old tab bar.
- Most bank questions have a one-line explanation, so the Question player's step timeline is short until
  Phase 2 content.

## Slice 3 progress (Nov 27)

- **Courses** (`#/learn`) and **Course page** (`#/learn/:course`): canvas layouts with real progress. Our courses
  have no units yet, so each course page shows one "All lessons" section. The canvas's "Make a study guide
  from your notes" card isn't built (Phase 3), so it's left out.
- **AP hub** (`#/ap`) and **AP class** (`#/ap/:course`): canvas layouts; units open to their concepts; the AP
  question screen uses the Question player style. The rail uses existing pages (Hardest, Formula sheets,
  AP courses, Review set) instead of the canvas's Physics courses, Physics lab and mock exam tiles, which
  aren't built yet. No exam dates are shown (the canvas has [AP EXAM DATE] placeholders). [CHECK]
- **Mock AP bank:** the AP bank only exists in StudyFox's Supabase, so in mock mode (localhost) the AP pages
  use 8 sample questions in `js/data/mock-ap.js`. Live mode never reads it.
- **Lessons** (`#/learn/:course/:lesson`): the canvas focus page (own header with close, progress segments
  and step count, no site nav) around the existing lesson player, so every lesson type still works.
- **Flashcards** (`#/flashcards`, `#/flashcards/:id`): canvas library and study card with a 3D flip and the
  Again / Hard / Good / Easy ratings (Again and Hard count as "still learning", Good and Easy as "know it").
  Learn, Test, Match, Share, editing and import keep their current screens for now.
- **Not built yet:** the deep canvas lessons (2D kinematics with the projectile simulation, Circular motion
  with period formulas, Collisions, Rotation, Torque and the rest). Each is a large hand-built page with
  simulations; they belong with the Phase 2 deep-course work.
## Remaining pages (Nov 28)

- **Settings** (`#/settings`): the canvas layout (side menu plus sections). Every old option is still there,
  grouped as Profile, Study, Language, Look and accessibility, Privacy, Sign-in, Backup, and Delete account
  (Reset progress for device-only accounts). Each section has its own Save button; they all save everything.
- **Everything else the canvas doesn't cover** (Classes, Speed, Formulas, Calculator, Hardest, Contact,
  Donate, Sponsor, Privacy, Terms, the flashcard editor, Learn, Test and Match, Admin, and the rest) keeps its
  layout, and `css/legacy.css` gives its shared parts the canvas look: canvas-size titles, lined 22 px cards,
  pill buttons that round down on hover, rounded segmented controls and fields, and the account and SAT
  tool tab bars as chips. Narrow pages line up with the header's left edge instead of centering.
- All 32 routes were checked at 390 px: no sideways scrolling and no console errors.
## Physics lessons (Nov 28)

- **Courses:** `#/physics` (AP Physics 1, 8 units, 43 topics) and `#/physics-c` (AP Physics C: Mechanics, 7 units,
  40 topics), from the canvas outlines in `js/content/physics-courses.js`. Topics with a full lesson are marked
  Ready and open it; the rest say Coming soon.
- **Lessons** (`#/physics/:key`): `proj2d` (1.5 Vectors and Motion in Two Dimensions), `circular` (2.9 Circular
  Motion, with the two narrated videos), `rolling` (6.5), `torquec` and `angmomc` (Physics C units 5 and 6),
  and `plates` (charged plates, E&M). `?step` opens step-by-step mode.
- **Lab** (`#/lab`, `#/lab?sim=pendulum`): all 20 simulations from the canvas Lab.
- **How they're built:** these canvas pages run on the canvas's own physics engine ("PL"), and each page
  carries a slightly different version of it. `npm run physics -- <canvas folder>` (tools/build-physics.mjs)
  copies each one into `js/physics/<key>.js` (minified, 400 to 680 KB each, loaded only when that lesson
  opens), points canvas links at site routes, and maps canvas uploads to `assets/physics/` (the two videos,
  6.3 MB and 4.8 MB, and their posters). To update a lesson, re-download the canvas page and run it again.
- **Linked from:** the AP hub's rail (AP Physics 1, AP Physics C, Physics lab tiles) and the AP Physics 1 and
  Physics C class pages.
- **4.4 Collisions and 5.2 Rotation** (`#/physics/collisions`, `#/physics/rotation`): the canvas builds these from
  templates, not on the engine. `js/ui/dc-runtime.js` is a small runtime for canvas templates (`{{bindings}}`,
  `sc-for`, `sc-if`, the Icon component, event handlers) that runs each page's own component, so they match the canvas
  exactly. `npm run canvas-pages -- <canvas folder>` (tools/build-canvas-pages.mjs) copies them into `js/canvas/`.
  It drops the canvas's own header and footer, and the **Ask StudyFox** panel, which is a mock of the AI tutor
  (canned answers, a daily question limit). It comes back when the tutor is built. [CHECK]
- **Not built yet:** the Physics sandbox and the Worked FRQ page. Course progress counts lessons opened, since the engine keeps
  its own progress in the browser.
## Decisions made while building

- **Signed-in header:** the old header's Dashboard, Your fox, Classes, Settings, Support, Admin, dark mode
  and Sign out now live in the account menu under the fox, so nothing disappeared.
- **Phones and tablets:** the canvas hides the nav links below 760 px with no way to reach them, so there's a
  menu button that opens them as a sheet. The links collapse below 1000 px (not 760), because between 760
  and 1000 px the full header didn't fit. Below 1100 px Share and the language name show as icons only.
  Below 480 px, Log in moves into the sheet.
- **Lucas Borgarello's photo** is on his contributor card. That card comes from `js/content/people.js` until
  the live site loads its own copy from Supabase (`contributors` table), so set his `image_url` there too
  (Admin > Content > People and pages) or the live site will keep showing his initials.
- **Invite friends** opens the existing share dialog's invite view until the Invite panel is built.
- **Course count** is read from the course list, so it shows **49**, not 40. [CHECK] which is right.
- **Desmos course link** on the homepage goes to the current calculator page until the course exists (Slice 2).
- **Icons and fox drawings** keep their own art palettes inside `duo-icons.js` and `avatar.js`; every
  other color is a token.
- **Search engines:** the static homepage shell keeps a hidden link list to the static study-guide pages.

## How the app is built today

- **Stack:** plain JavaScript ES modules, no framework. One page (`index.html`) with a hash router in `js/app.js` (`#/practice`, `#/learn/:course/:lesson`, ...). Views in `js/views/` render HTML strings. One stylesheet, `css/styles.css`. Netlify runs `tools/build-web.mjs` (esbuild) on deploy.
- **Static SEO pages:** 375 generated `index.html` pages under `ap/`, `courses/`, `sat-act/`, `flashcards/`, `sitemap/`, built by `tools/build-seo.mjs` and styled by `css/seo.css`. Search engines land here, so they need the new look too.
- **Data:** guests keep everything in localStorage (`js/store.js`). Signed-in students sync one JSON blob per user to the `progress` table (`js/cloud.js`). Content (courses, lessons, decks, questions) ships in `js/content/` and can be overridden from Supabase tables edited in the admin console.
- **Supabase:** the live site is already connected to StudyFox's real project (`js/config.js`). This session can't reach it, and the project Claude can see is a different app; nothing here touches either.
- **Phone app:** `mobile/` is an Expo app that shares `js/content/` and `js/gen/` with the website (`npm test` checks they still match). The redesign is web only, so those shared folders must keep working for it.

## Inventory

Plan key: **rebuild** = build from the canvas page; **restyle** = keep the feature and layout logic, apply new tokens and shared components using the closest canvas pattern; **keep** = leave as is for now.

### Signed-out and account pages

| Feature | Route | In the canvas? | Plan | Notes |
| --- | --- | --- | --- | --- |
| Homepage | `#/` (+ static hero in `index.html`) | yes (Main, Phone) | rebuild, Slice 1 | Fox peeking over the green band, student pill with three foxes, question of the day with Desmos. Static hero in `index.html` must be rewritten to match or the old one flashes first. |
| About | `#/about` | yes (About, AboutPhone) | rebuild, Slice 1 | Top sharers (`top_sharers()` exists). Open item: Daniel's personal email. |
| News | `#/news` | yes (News, NewsPhone) | rebuild, Slice 1 | Same `news` table. Admin status panel inside it stays (restyle). |
| Share dialog | header Share button (`js/share.js`) | yes (Share, SharePhone) | rebuild, Slice 1 | Share cards with foil. |
| Make your fox | `#/fox` | yes (FoxMaker, Phone) | rebuild, Slice 1 | Keep `js/avatar.js` renderer and `avatar_items` loader exactly. Add foil cards and earned-item locks. |
| Sign up | `#/signup` | yes (SignUp, SignUpPhone, SignUpInvite) | rebuild, Slice 1 | Keep email kill switch, Google/Apple/Microsoft, password rules, ads conversion (on `openai-ads-pixel` branch). |
| Log in | `#/login` | partly (same layout as Sign up) | rebuild, Slice 1 | Forgot-password flow stays. |
| Language menu | header | yes (LanguageMenu, LanguagePhone) | rebuild, Slice 1 | Current language system (`js/i18n.js`) translates explanations with the browser Translator API or Google Translate. The menu will drive that, not a full site translation. [CHECK] what "More languages" opens. |
| Onboarding | `#/welcome` | no | restyle | Age gate, terms, how-did-you-hear, referral, class code. Fires the ads conversion. |
| Under 13 | `#/too-young` | no | restyle | |
| Contributors, Top sharers list | `#/contributors`, `#/contributors/sharers` | no (sharers on About) | restyle | |
| Contact / Support | `#/contact` | no | restyle | |
| Donate | `#/donate` | no | restyle | Ko-fi link. |
| Sponsor | `#/sponsor` | no | restyle | |
| Privacy, Terms | `#/privacy`, `#/terms` | no | restyle | Text page pattern. |
| Maintenance screen, announcements | app shell, `js/announce.js` | no | restyle | |

### Signed-in student pages

| Feature | Route | In the canvas? | Plan | Notes |
| --- | --- | --- | --- | --- |
| Student home / dashboard | `#/home`, `#/dashboard` | yes (Home, HomePhone) | rebuild, after Slice 3 | Not in any slice yet; see question 4. |
| Invite friends | header (new) | yes (Invite, InvitePanel, InvitePhone) | rebuild with signed-in header | Uses existing referral numbers (`members.referred_by`). |
| Settings | `#/settings` | yes (Settings, SettingsPhone) | rebuild, after Slice 3 | Keeps export, delete account (type DELETE), email prefs, leaderboard opt-out. |
| Appearance and accessibility settings, dark mode | `js/appearance.js`, `js/a11y.js`, theme button | no | see question 5 | Canvas has no dark mode. |
| Progress | none today | yes (Progress + 3 variants) | Phase 3 | New feature. |
| Classes and study groups | `#/classes`, `#/classes/:id`, `#/join/:code` | no | restyle | Teacher codes, shared sets, class score. |
| Student number badge | header | no | keep inside account menu | |

### SAT and ACT

| Feature | Route | In the canvas? | Plan | Notes |
| --- | --- | --- | --- | --- |
| SAT & ACT hub / question bank | `#/practice` | yes (SATHub, Phone) | rebuild, Slice 2 | |
| Question player | inside practice, `js/qview.js`, `js/explain.js` | yes (QuestionPlayer, Exam, Phone) | rebuild, Slice 2 | Both looks; `js/test-look.js` already has a test-day look. |
| Review / mistake log | `#/review` | yes (ReviewSet, Phone) | rebuild, Slice 2 | |
| Practice tests list | `#/exams` | partly (SATHub) | rebuild, Slice 2 | |
| Practice test runner | `#/test` | yes (PracticeTest, Math, Phone) | rebuild, Slice 2 | Focus page, minimal header. |
| Score report | `#/results/:id` | yes (ScoreReport) | rebuild, Slice 2 | |
| Speed rounds | `#/speed` | no | restyle | |
| Hardest questions | `#/hardest` | no | restyle | |
| Formulas | `#/formulas` | no | restyle | |
| Calculator (Desmos) | `#/calculator` | partly (DesmosTry) | restyle | |
| Desmos course | none today | yes (DesmosCourse, Phone, Regression, Solve, Library) | rebuild, Slice 2 | New. Needs the video zip (not received yet). |
| Question of the day race | homepage card, `qotd_*` tables | partly (Main) | rebuild with homepage | |
| ACT full practice test | none today | yes (ACTExam + 3 versions) | Phase 3 | New. |
| Practice extras (hints, remix, check) | none today | yes (PracticeHint, Remix, Check) | [CHECK] | Remix and Ask StudyFox look AI-generated; see question 6. |

### Classes, courses, flashcards

| Feature | Route | In the canvas? | Plan | Notes |
| --- | --- | --- | --- | --- |
| Courses catalog | `#/learn` | yes (Courses, Phone) | rebuild, Slice 3 | "49 classes" becomes 40 courses, counted from data. [CHECK] the real count: canvas says 40, `js/content` and the homepage say 49. |
| Course page | `#/learn/:course` | yes (CoursePage, PhysicsCourse, PhysicsCCourse) | rebuild, Slice 3 | |
| Lesson player | `#/learn/:course/:lesson`, `js/views/lesson-player.js` | yes (Lesson, LessonProjectile, LessonCircular, LessonRolling, LessonPlates, ...) | rebuild, Slice 3 | One renderer, lessons as data. |
| AP hub | `#/ap` | yes (APHub) | rebuild, Slice 3 | |
| AP class | `#/ap/:course` | yes (APClass, Phone) | rebuild, Slice 3 | |
| Flashcards library | `#/flashcards` | yes (Flashcards) | rebuild, Slice 3 | |
| Flashcard set, edit, new | `#/flashcards/:id`, `/edit`, `/new` | partly (FlashcardMake) | restyle | |
| Flashcard learn | `#/flashcards/:id/learn` | yes (FlashcardStudy, Phone) | rebuild, Slice 3 | Focus page. |
| Flashcard test, match | `#/flashcards/:id/test`, `/match` | no | restyle | |
| Shared deck import | `#/share/:data` | no | keep, restyle | URL must keep working (links already shared). |
| Static SEO pages | `/ap/`, `/courses/`, `/sat-act/`, `/flashcards/`, `/sitemap/` | no | restyle with new header, footer, tokens | 375 pages; update `tools/build-seo.mjs` and `css/seo.css`. |

### Canvas-only features (not in the app today)

| Feature | Canvas pages | Plan | Notes |
| --- | --- | --- | --- |
| Krillian race | KrillianLobby, Join, Race | Phase 3 | Needs realtime multiplayer. |
| Mock exam maker | MockUpload, Settings, Exam, Results, Library, Print | Phase 3 | Builds exams from uploaded photos: needs an AI service. |
| Physics lab and sandbox | Lab*, PhysicsLab, PhysicsSandbox, Sandbox* | Phase 3 | Lesson sims are ported in Slice 3. |
| Study plan, goal plan | StudyPlan, PlanSetup, PlanLesson, PlanPractice, Goal* | Phase 3 | |
| Study guides | StudyGuide, GuideFromNotes, GuideReview, Print | Phase 3 | "From your notes" needs an AI service. |
| Podcasts | Podcast* | Phase 3 | Needs text-to-speech and AI. |
| Focus sessions | FocusSetup, FocusSession | Phase 3 | |
| Ask StudyFox | Tutor*, RotationLessonAsk, PracticeQuestion | [CHECK] | An AI tutor: a paid service. Not peer tutoring, so allowed, but needs a decision. |
| Worked free-response | WorkedFRQ | Slice 3 | Part of the lesson and question format. |
| SAT Reading traps course | ReadingCourse, Drill, Types | Phase 2 | |

### Admin (not shown to students)

| Feature | Route | Plan | Notes |
| --- | --- | --- | --- |
| Admin console | `#/admin` | keep | Status, maintenance, email sign-up switch, announcements, push. Restyle last, if at all. |
| Content editor | `#/admin/content` | keep | Courses, decks, settings, signup sources. |

### Database (existing, all kept)

`progress` (one JSON blob per student), `members` (student numbers, referrals), `avatar_items`, `reviews`, `classes`, `class_members`, `class_sets`, `email_subscribers`, `content_settings`, `signup_sources`, `contributors`, `site_pages`, `qotd_days`, `qotd_attempts`, `admins`, `news`, `site_status`, `courses`, `lessons`, `decks`, `questions`, `hidden_questions`, `ap_questions`, `match_scores`, `match_reports`, `match_blocks`, `user_count`, `push_tokens`.

Existing functions that already cover the canvas's live values: `student_count()` (students-count), `top_sharers()` (top-sharers), `set_my_avatar()` and `member_cards()` (account-fox, foxes on About). Streak, questions answered and lessons finished are already computed from the `progress` blob (unlock-progress, share-card). So Slice 1 likely needs **no new migrations**.

## Where the sources disagree

| Topic | Instructions | Canvas | Going with |
| --- | --- | --- | --- |
| Cards | white, no border | Styles page: white, 1 px border and shadow; panel #f2f4f2 | Instructions (no border). [CHECK] whether the #f2f4f2 panel behind screenshots stays. |
| Font label | Google Sans Flex | Styles page heading says "Type: Inter" but loads Google Sans Flex | Google Sans Flex. |
| Motion | fade up 24 px | Styles page: pictures settle from 106% | Instructions. |
| Env variables | `NEXT_PUBLIC_SUPABASE_URL` | n/a | No build-time env in this stack; the switch goes in `js/config.js`. |
| Course count | 40 | 40 | [CHECK] against the real course data, which has 49. |

## To apply when Supabase is connected

None yet.

## Still open

- Desmos domain approval for studyfox.org and the local dev address.
- `studyfox-video-source.zip` never arrived; the Desmos videos were made fresh in `video/` instead (see below).
- Everything under "Still open" in the handoff doc.

## Desmos course videos (Nov 28)

- 12 silent Manim videos in `assets/desmos/` (9 MB total, 720p): **How to use Desmos** (53 s) and one per
  lesson (22–35 s) that solves the lesson's first problem on a Desmos-style screen, step by step, with captions.
  Lesson 9 uses the "Median vs. mean" problem, since the Easy one doesn't use lists.
- Each lesson on `#/desmos` opens with "Watch this first"; "New to Desmos? Watch the basics" swaps in the
  basics video. The video keeps playing while you pick answers or change steps.
- Source and render steps: `video/README.md`. Voice-over not done yet [CHECK].
- The **Video** tab inside each problem is unchanged (it plays the steps in the real Desmos).

## Course count and AP exam dates (Nov 30)

- **Course count:** keep it the same as studyfox.org (49 today). The redesign already counts from the course
  data, which on the live site comes from Supabase, so it matches automatically. No change needed.
- **AP exam dates:** the 2027 dates from the College Board are in `js/content/ap-exam-dates.js`. They show
  on each AP class page and both physics course pages (with a countdown), on the class cards, and in the AP
  hub's intro. Dates only: start times come from each school's AP coordinator. Past dates hide themselves.
  Update the file each fall for the next year.

## Focus sessions (Dec 1)

- `#/focus` (canvas FocusSetup) and `#/focus/go` (FocusSession), in `js/views/focus.js` and `css/focus.css`.
  Linked from Home's "Today" heading.
- **Pick for me** builds the plan from real data: the Review set (oldest misses first; mixed practice if
  empty), the weakest skill with 3+ answers (or the other section), then the most recent flashcard deck
  (least-known cards first). **Choose** lists the same sources plus each section and up to 3 decks.
- Lengths 10/20/30/45 with the canvas's minute split; 30 and 45 add a 5-minute break. If the planned
  questions run out before the timer, it adds bonus questions on the weakest skill.
- Answers count like any practice (stats, Review set, streak). Flashcard answers update the deck's mastery.
  A session of 10+ minutes counts for the streak even with no questions. Sessions are saved in
  `focusLog` (last 60) for a future Progress page.
- Quiet screen hides the site menu; "Nudge me if I leave" shows "Welcome back" after leaving the tab.
- Sound: Rain and Brown noise are generated in the browser (Web Audio), so no audio files or service.
- Left out from the canvas: the Hint button (bank questions have no hints) and "Remind me tomorrow at
  4:30" (needs notifications) [CHECK]. "Lessons count too" in Choose isn't built yet.

## Desmos course: new numbers, step layout, videos v2 (Dec 1)

- **No copied problems.** The 23 problems that followed Practice Test 11 now have their own numbers and
  wording; every step, answer, wrong-answer note and by-hand step was recomputed (checked numerically). The
  label now reads "Same skill as Practice Test 11 · …" instead of "Modeled on".
- **Percent chains** add one sentence per step (a step with `slot` replaces the same Desmos line, so the
  list grows), starting with the sentence that has a real number. The lesson teaches the trick in its idea,
  rule chips, mistakes, steps and video: *p% greater than* = (100 + p)% of, *p% less than* = (100 − p)% of.
- **Step layout** follows the OnePrep screenshots: a "Step 1: …" timeline, the line to type shown the way
  Desmos shows it (typeset, with its color dot) plus the keys, and plain "Why" / "Watch out" text. The red
  "Common mistake" box and the left color stripes are gone.
- **Videos v2:** math typeset with MathJax so it looks like Desmos; problem card from the first frame and no
  empty stretches; captions say "Step 1: …" and are subtitles, not drawn in, in English, Spanish, Chinese,
  Vietnamese, Korean, Arabic and Hindi (on by default in the student's language). See `video/README.md`.
- Translations were written by Claude, not checked by a native speaker [CHECK].
- Reading traps videos wait on the Reading traps course (canvas ReadingCourse), which isn't built yet.

## Reading traps course (Dec 1)

- `#/reading` (canvas ReadingCourse, ReadingDrill, ReadingTypes): Question types, Trap answers and Spot the
  trap, running as the canvas page (tools/build-canvas-pages.mjs -> js/canvas/reading.js, js/views/reading.js).
  `?view=types|traps|drill` opens a tab. The SAT hub's "Question types and traps" tile links here.
- Only StudyFox's own trap examples are kept. The canvas's second set ("modeled closely" on official
  practice-test items) is stripped out at build time. Canvas [CHECK] notes removed; "Practice 10" goes to
  the SAT question bank.
- A video for each trap (assets/reading/t1..t7, `video/reading_videos.py`): text, question and choices from
  the first frame, then Step 1 read the question, Step 2 highlight the key sentence and say it in your own
  words, Step 3 name the trap in each wrong choice, Step 4 the answer. Subtitles in the same 7 languages.
- New: `js/ui/sub-video.js` (shared subtitled player) and `data-keep` / `afterRender` in dc-runtime, so a
  canvas page can hold a player that survives redraws.

## Physics simulations in the course lessons (Dec 1)

- 15 small simulations in `js/ui/sims/` (kit.js + motion, forces, energy, em), styled like the examples the
  owner shared: motion graphs, projectile, circular motion, block on a ramp (friction, free-body diagram),
  sliding vs. rolling race, tip-over (center of mass and base), seesaw torque, energy track, colliding carts,
  mass on a spring, pendulum, float or sink, series/parallel circuit, charges and field, traveling wave.
  Each has sliders, live numbers, a one-line explanation of what's happening, and a "Try this" prompt.
- New lesson block `{ type: 'sim', kind, params?, try? }` (js/content/blocks.js, drawn by the lesson player).
  `js/ui/sims/index.js` lists every kind with what it shows and its params with ranges, so the admin editor
  and the future AI tutor can place one by name. The iOS app doesn't draw sim blocks yet [CHECK].
- `js/content/physics-sims.js` puts them in Physics Essentials, AP Physics 1 (all 8 units), AP Physics 2
  (electrostatics, circuits, waves), AP Physics C: Mechanics (all 6) and AP Physics C: E&M (Gauss, potential,
  circuits). They're added when a lesson opens, so lessons stored in Supabase get them too, no database change.
- Checked: every sim's numbers against the formulas (e.g. the race: box 1.429 s, disk 1.750 s at 5 m, 30°),
  no console errors, no sideways scroll at 375 px.

## Ask your fox: the AI tutor (Dec 1)

- `#/ask` (canvas Tutor layout, "Ask your fox" with the student's own fox), a side panel from the corner
  button on study pages, and "Ask your fox about this question" under every question explanation. Setup,
  teaching rules and research: `docs/AI_TUTOR.md`. Needs `OPENAI_API_KEY` set in Netlify to work live.
- Answers can include simulations, live Desmos graphs, free-body diagrams and practice questions it checks.
- Tap-to-define glossary on physics pages (`js/ui/glossary.js`, 26 terms, at most 3 per section).
- The engine lessons' "(parallel-axis theorem)" shorthand now says what the theorem is
  (`EXPAND` in tools/build-physics.mjs); all physics lessons were rebuilt from the canvas.
- `#/fox` stays the avatar maker; the tutor is `#/ask`.

## Progress sync and tutor fixes (Dec 2)

- `store.js` merge() now combines AP answers and focus sessions, keeps the lower sprint time, and settles settings by newest
  change (`settingsTs`). Before, signing in on a new device could erase AP history, the test date and goals.
- Home and SAT hub speed cards use the last points mode only (`js/speed-best.js`), never a sprint time.
- Tutor: honest wording, privacy policy draft [CHECK], safer limits, refunds and real math checks (`docs/AI_TUTOR.md`).
  TERMS_VERSION went to 2026-12-02, so signed-in users are asked to accept again once this ships.
- `npm test` now runs `tests/store.test.js` and `tests/fox.test.js`. Prompts for the next features: `docs/prompts/`.

## Focus v2 (Dec 2)

- Home has "Just start: 5 minutes": one tap, one block. The finish screen offers "Keep going: 10 more".
- New blocks: AP questions for the classes a student picked, and the next lesson in a course (normal lesson player, kept
  through every redraw; finishing marks it learned). AP questions that don't load in 8 seconds are swapped, with a note.
- The finish screen gives one next step from that session: go over the misses, finish the lesson, or stop (`nextStep`).
- Reminders: a repeating .ics file with an alarm, or a Google Calendar link. No push notifications.
- Focus with a friend: `#/focus/go?t=<start, seconds>&len=<minutes>`. Both timers follow the link, so there is no pause or
  break. It doesn't show who joined. It trusts each device's clock. Late joiners get the time that's left.
- `js/focus-tools.js` (clock, .ics, links, next step) and `js/days.js` (days, week, streak) have no DOM: `tests/focus.test.js`.
- Streak days are now the student's local day, on the website and in the app (they were UTC). Old days aren't rewritten,
  so right after the update an evening from the day before can show as today.
- [CHECK] The app's week strip uses `lastDays` from shared.ts. Not run on a phone.

## Skill history and Progress (Dec 2)

- `js/skills.js` (no DOM): the last 10 answers per skill in the new store key `skillLog`, for SAT, ACT and AP (by unit). It has
  its own merge rule. `stats`, `skillStats` and `ap` keep their shapes. The Hardest set isn't logged.
- One rule everywhere: under 5 answers "Not enough yet", under 60% "Weak", 60 to 79% "Shaky", 80% and up "Good". Home, the
  question bank, Review, results, Focus, the tutor and the app now use it (they used 75% and 3 answers, or 8).
- Until a skill has 5 logged answers, the all-time totals are used and the row says so. Nothing is guessed about the past.
- `#/progress` (canvas Progress): start, now and goal from full practice tests only, skills, focus time, next steps. Opened from
  Home's "Your progress" card and the account menu. `#/review` is unchanged.
- Different from the canvas: no "estimated score" or "course mastery" line, because we don't have real numbers for them. AP
  classes show lessons, questions right and the exam date. Change is the 5 answers before the latest 5, not "a month ago".
- [CHECK] The app uses the new rule and list, but wasn't run on a phone. It has no new Progress page.

- Review set rows have "Try similar": a new question of the same skill and difficulty (`similar()` in js/gen/index.js). The original
  miss stays until it's answered right or marked fixed. Not in the canvas; the owner asked for it.
- Quick practice no longer erases a paused test. `js/paused.js` sets it aside (`pausedTest`) and brings it back when the quick one is
  finished, ended or discarded. One is kept, and a full test beats a practice set. Starting a new full test still discards both,
  after asking. `runTs` settles two devices, so a finished test doesn't come back after a sync. App code changed too, not run [CHECK].

## Study plan (Dec 2)

- `#/plan` and `#/plan/setup` (canvas StudyPlan, PlanSetup), linked from Home and the account menu. SAT, ACT or an AP class, a date, days and
  minutes. Dates come from Settings or the AP schedule. Saving an SAT/ACT plan for the main test also sets the test date in Settings.
- `js/plan.js` (no DOM, no clock): same inputs, same plan. `js/plan-data.js` collects the inputs, `js/plan-start.js` opens tasks and hands today
  to Focus. Store key `plan` has its own merge rule. Today's list is saved when first opened and stays put; later days are recomputed.
- Never over the minutes (tested for every length and test). Times are estimates: 1.5 min a question, 3 cards a minute.
- Tasks tick off from real answers, lessons, cards and tests, or by tapping. A missed day's open tasks move on; what came off is named.
- The mini mock is timed (70 seconds a question), mixed, with no answers until the end, and not scored. AP gets a mixed check in Focus with feedback, because the AP
  questions can't run in the test screen. It's on the last study day before the test, which can be earlier than the day before.
- Different from the canvas: no unit picker, no "made from your mistakes" mini course (PlanLesson) or slip tracking (PlanPractice). They need
  content we don't have. Real lessons and "old misses" are used instead. The 18-question check is a mixed check that fits the minutes.
- [CHECK] The app shares the merge rule but has no plan screen, and wasn't run. An AP class with fewer questions than a task asks for
  has to be ticked by hand.

## Mock exams (Dec 2)

- `#/mock`: a student uploads homework or a past test and gets a new exam of the same types, timed, scored, explained and printable. Math and physics.
- Design, limits, costs, how to turn it on and what differs from the canvas: `docs/MOCK_EXAMS.md`. Tests: `tests/mock.test.js`.
- $25 a month, 1 free exam, then 3 friends, then 1 a week. Pages are never saved by us. Exams live on the device, outside the synced progress.
- One simple font (the owner asked), not the canvas's serif.
- [CHECK] Never run with a real key, on Netlify, or with the real Supabase. Not in the iPhone app.

## Study Party (Dec 2)

- `#/party` replaces Speed rounds; `#/speed` opens the same page. Solo: Beat the clock, Survival, Sprint (same saved bests) and Deep Dig. Pass the phone, 2 to 6
  players: Deep Dig and Quiz round. The owner also asked for a subject picker: SAT, ACT, Physics (all AP physics classes together, or one), or any AP class.
- Bank questions now come from the question bank, not straight from the generators, so questions added or hidden in Supabase show up (`js/views/party-questions.js`).
  Physics and AP come from `ap_questions`. Quiz round answers don't change anyone's stats, because the phone is shared.
- Deep Dig: `js/content/dig-prompts.js` (60 prompts), `js/dig-check.js` (grading), `js/party.js` (rules). The owner approved the prompts on Dec 2: `docs/DIG_PROMPTS.md`. [CHECK] A teacher hasn't checked the facts.
  Change them live in `content_settings`, key `dig_prompts`: `{ "add": [...], "hide": ["p1"] }`. No migration.
- The depths are our own ratings, and the page says so. Math: alone in the party with an answer digs 5, shared 2, solo play 3.
- "My answer should count" is saved in the new store key `digReview` (own merge rule). **Nothing collects these across students yet.** That needs a table.
- Solo Deep Dig saves only a best (`dig|<kind>`), not a run, because the app's speed screen would crash on a mode it doesn't know.
- Name, prompts, scoring words and the burrow look are ours. The lobby layout follows the canvas. Online play is only designed: `docs/PARTY_ONLINE.md`.
- Fixed on the way: a run with 0 points no longer counts as a personal best.
- [CHECK] App: a `/party` link opens its Speed screen. It has no Deep Dig, pass the phone or Physics group, and still uses generated questions. Not run on a phone.

## Flashcards: spaced repetition (Dec 5)

- `js/srs.js` (no DOM, tested in `tests/srs.test.js`): Again, Hard, Good, Easy. New and forgotten cards come back in minutes; then 1 day, and the gap
  grows with the card's ease (up to a year). A late review that was still known counts for more. Due means due by tonight.
- Cards have stable ids. Saving a deck writes them in; a card without one gets an id from its text, the same on every device. Editing a card's
  text keeps its id, so progress follows cards when a deck is changed, reordered or shortened.
- Progress per card is in `setProgress[deck].cards[id]` and merges card by card across devices (newest wins). Old progress kept by position
  moves over once (`v: 2`): mastered cards are spread over the next 1 to 4 days, cards on their way come back tomorrow, stars follow their cards.
- The iPhone app uses the same code (`js/srs.js`, `js/cards-data.js` through `mobile/src/lib/shared.ts`): a new Review screen
  (`review/[id].tsx`, Again / Hard / Good / Easy), due cards on Today, the deck list and the set page. Its swipe screen is now practice and
  doesn't change the schedule. Learn and Test use each card's id, the editor keeps ids, and stars follow cards.
- `setProgress.mastery` and `.starred` are still written by position, only for app versions already on phones.
  [CHECK] App changes were syntax-checked with esbuild, not type-checked or run: `mobile/` has no installed packages here.
- Deck page: Review (due cards, then new ones, up to 20 new cards a day across all decks) is the default. "Practice every card" is the old
  Know / Still learning round and doesn't change the schedule. Learn and Test misses bring a learned card back today. Match is unchanged.
- Cards due today show on Home (a Today task, and each deck's row), the deck list, Focus (due cards first, rated Good or Again), and the study
  plan (it picks the deck with cards due). Every card studied counts toward the streak.
- Not done: a setting for the 20 new cards a day.

## Site language (Dec 5)

- The header's language menu and Settings > Language only saved the choice; nothing translated the page (GitHub main never had full-page
  translation either, only the "Explain in ..." buttons). Now `js/site-translate.js` loads Google's free Website Translator when the
  language isn't English, sets its `googtrans` cookie and reloads. English never loads Google's code.
- Kept in English: math (KaTeX), code, Desmos, the practice-test runner, and the StudyFox name. The "Explain in ..." buttons hide while the
  whole page is translated.
- Privacy page updated (Google Translate, the cookie); `TERMS_VERSION` is now 2026-12-05. [CHECK] by a parent or lawyer.
- [CHECK] If a synced account brings a different language from another device, the page switches on the next load, not right away.
  Google's widget isn't in the iPhone app.

## E&M figures and richer explanations (Prompt 10, Dec 10)

- **Figure kit** `js/content/em/figures.js`: `figure({ kind, params, alt })` returns an SVG string with no DOM, so the
  app can share it. Lines use `currentColor`, colored parts use `.qf-*` classes (css/sims.css, with dark-mode colors),
  and every figure has `role="img"`, `aria-label` and `<title>`. There are 19 kinds: every kind the gold questions and
  mistakes use, plus field lines, arcs, V/E–x graphs and an electroscope for later units. A question picture never
  draws induced charges unless the spec asks for them, so it can't give the answer away.
- **Shared question code** moved from tools/em-gold into `js/content/em/`: `templates.js` (the six gold twins as remix
  templates), `mistakes.js`, `concepts.js`, and `bank.js`.
  - `bank.js` turns a template into a bank question: the usual fields, plus `extra` in the shape of the new
    `ap_questions.extra` column.
  - `tools/em-gold/check.mjs` imports from there.
- **Built-in E&M questions:** the six gold twins appear in AP Physics C: E&M in both mock and live mode
  (`withLocal`). A server row with the same id replaces the built-in copy.
- **Migration** `supabase/question_extra.sql` adds `extra jsonb`. **Not run yet.** The app works without it:
  questions with no `extra` look exactly as before.
- **Practice bank** (`js/views/ap.js`, rendering in `js/qextra.js`):
  - Before answering: the picture above the question.
  - After answering:
    - the big idea, with an "Explain it like I'm 10" button;
    - each choice's one-line reason, its full reason, its mistake tag, and "Explain more";
    - steps with titles and pictures;
    - common mistakes with pictures, with the one you made first;
    - "Explain more", including "The ideas behind this" (each idea explained simply, then in physics terms);
    - a "Try a remix" button. A remix is inserted next, seeded by position, so it is deterministic.
- **Number choices stay in order:** `shuffled()` keeps `extra.ordered` questions in order, and otherwise moves
  `extra.choices` along with the choices.
- **Remixes don't count as bank answers:** they aren't written to `d.ap`, so "Retry missed" and the plan never point
  at a question that doesn't exist. They still count toward activity and the skill history.
- **Mistake record** (`js/misconceptions.js`, store key `misconceptions`):
  - Each entry is `{ n, last, qids (last 10), fixed, streak }`.
  - A wrong pick tagged with a mistake counts it. A right first try on a question that tests the mistake adds to its
    streak, and 3 in a row marks it fixed.
  - Merge rule: the copy changed last wins, and the count never drops.
  - The "What went wrong?" chips (`mistakeTags`) are unchanged.
- **"Your mistakes"** on the E&M class page shows the top 4 open mistakes, each with "Practice this", which gives
  5 remixes aimed at that trap.
- **Study plan:** retries of questions tied to your top 3 open mistakes come before older misses (`js/plan-data.js`).
- **Lesson checks:** mcq blocks accept the same optional fields (figure, idea, simple, steps
  `[{ title, text, figure }]`, mistakes, more, concepts, and short / more / mistake on choices), and the lesson player
  renders them. `validateBlock` checks figure kinds, step text and mistake text. No lesson uses them yet; Prompts 12–14
  will add them.
- **Fixed in passing:** `rich()` turned newlines inside KaTeX's SVG paths (for example √) into `<br>`, which caused
  console errors.
- **Tests:** `tests/em.test.js` covers every figure kind, old questions without `extra`, shuffling, remix determinism,
  Practice this, the mistake record and its merge, and the lesson block fields. `tests/store.test.js` has a sync test
  for `misconceptions`.
- **Browser check:** 375 px in dark mode and desktop in light mode, with no new console errors. Because onboarding
  asks the user to agree to the Terms, the check mounted the views directly instead of clicking through it.

## E&M question quality loop (Prompt 11, Dec 10)

- **Automatic check:** `node tools/qcheck/run.mjs [templates file] [--remixes N] [--ref reference.json]`. It checks
  each template's gold version and 40 remixes, writes `tools/qcheck/report.md`, and exits 1 on any failure. The
  checks live in `tools/qcheck/checks.mjs`, and `tools/em-gold/check.mjs` (which writes `EM_GOLD_TWINS.md`) uses the
  same ones. The checks:
  - format;
  - `solve()` matches only the marked answer;
  - **every wrong choice equals what its mistake gives.** This is new: each template now has `traps(p)`, which
    recomputes the trap values from the parameters;
  - reasons and "Explain more" on every choice;
  - no step leaning on another;
  - **no text pointing at a choice by position** (new);
  - the clarity rules;
  - a stem that points at a figure has one;
  - **every label the figure draws appears in the stem** (new; `figureLabels()` in the figure kit);
  - copying: under 15% shared phrases and 35% shared words, and **not the reference's numbers** (new).
- **Result:** the 6 gold questions and 240 remixes all pass. Seven deliberately broken questions
  (`tools/qcheck/fixtures/broken.mjs`) are each caught for the right reason, which `tests/qcheck.test.js` checks in
  `npm test`. A made-up reference proves the copying check catches copies.
- **Checklist grader:** `docs/courses/EM_GRADER.md`.
  - `node tools/qcheck/blind.mjs` writes the questions without answers, with the key in a separate file
    (`tools/qcheck/out/`, git-ignored).
  - A fresh session solves them cold, then answers 7 yes/no items. Any "no" sends the question back with a fix.
  - **Not run yet:** it needs a session that didn't write the questions.
- **Your review:** `http://localhost:8081/tools/qcheck/review.html` shows 20 questions (6 gold + 14 seeded remixes;
  `?seed=N` for another 20) with figures and full explanations. You mark each pass or fail, with a reason. Marks are
  kept in the browser and download as JSON. It is `noindex` and contains no reference material.
- **Failure log:** `docs/courses/EM_FAILURES.md` lists every failure type so far, what catches it now, and pass rates
  by stage.
- The figure kit's meter "V" is marked as a symbol (`symbol: true`), so it doesn't count as a label.
- Browser check of the review page: 375 px in dark mode and desktop in light mode, with no new console errors and no
  sideways scroll. The only boxes past the right edge are KaTeX's deliberately clipped √ paths. The download button
  was not clicked.

## E&M Unit 8 lessons (Prompt 12, Dec 12)

- **Five interactive lessons** in `js/content/lessons/`: `em-coulomb`, `em-point-fields`, `em-continuous-charge`,
  `em-flux-gauss`, `em-gauss-symmetry`. Each has an everyday opener, the idea in plain words, worked examples with
  pictures, right vs. wrong, 5-7 checks, and a recap. Lessons 1, 2 and 4 include the two-charge simulation.
- **Ids:** the old short lesson `gauss` is replaced by lesson 4 under the same id, so finished marks stay. Its exam-format
  line moved to lesson 1. The other old lessons are unchanged.
- **Checks from the question bank:** `node tools/em-lessons/gen-checks.mjs` writes `em-checks.js`: 20 remixes (new numbers)
  of bank templates, as plain mcq blocks. It's generated because every page loads `courses.js`, and importing the whole
  bank there would slow every page. Rerun it after changing a template; a test fails if it's out of date.
- **Twins:** lessons 1, 2 and 3 include twins of reference questions. There are no reference questions for flux or
  Gauss's law, so lessons 4 and 5 use original questions only.
- **New block type `figure`** (`{ figure: { kind, params, alt }, caption }`), and `steps` items can be `{ html, figure }`.
  Steps with pictures are edited as JSON in the admin editor, so the pictures aren't lost.
- **iOS app:** the lesson player draws figures too. `figurePlain()` writes every color into the SVG, since the native view
  has no CSS. The app still shows the plain reasons, not the big idea or Explain more. **Not run on a device.**
- **Figure kit:** `field-lines` has `full: true` (arrowheads, and lines arriving from outside the picture). The P label on
  arcs and the R label in the charged ball no longer overlap lines.
- **Math:** the site and the app only read single `$`. Centered formulas are `<p class="lb-eq">$\displaystyle ...$</p>`.
- **Tests:** `tests/em-lessons.test.js` recomputes the numbers in worked examples and typed answers, and checks figures,
  alt text, sentence length and that the checks file is current.
- **Browser check:** all five played from start to finish at 375 px, with no console errors and no sideways scroll; dark
  mode spot-checked on lesson 1. The logged-in route wasn't opened (the same page component was mounted directly).
- **Not live yet:** the live site reads courses from Supabase, so these show only where the built-in copy is used. The
  static pages in `courses/ap-physics-c-em/` weren't regenerated (`npm run seo`); do that when the lessons go live.
- **[CHECK] for a teacher:** the exam format line in lesson 1 (40 questions in 80 minutes, 4 free response in 100 minutes).

## E&M Unit 9 lessons (Prompt 13, Dec 12)

- **Two interactive lessons** in `js/content/lessons/`: `em-potential-energy` (lesson 6) and `em-potential-shapes` (lesson 7).
  Same format as Unit 8: opener, plain-words idea, worked examples with pictures, right vs. wrong, checks, recap.
- **Ids:** lesson 6 replaces the old short lesson under the same id, `potential`, so finished marks stay. Lesson 7 is new:
  `potential-shapes`.
- **Checks:** 10 more remixes of bank questions in `em-checks.js`. All five in lesson 6 are twins, and two in lesson 7.
- **Style fix for every interactive lesson:** callouts, worked examples and "Show me" boxes shared a class name with their
  wrapper, so padding doubled and worked examples had a light frame in dark mode. Fixed in `css/classes.css`.
- **Figure kit:** `equi-circles` rings take `up: true` to put a label at the upper right.
- **Tests:** `tests/em-lessons.test.js` now covers lessons 1-7. The "pushed away" speed is checked by stepping the motion
  through time, and the rod and ball potentials by adding up pieces.
- **Browser check:** both played start to finish at 375 px (light) and 1280 px (dark): no console errors, no sideways
  scroll. The logged-in route and the iOS app weren't opened.
- **Not live yet**, for the same reasons as Unit 8.

## E&M Unit 10 lessons (Prompt 14, Dec 12)

- **Three new interactive lessons** in `js/content/lessons/`: `em-charging` (id `charging`), `em-capacitors` (lesson 9) and
  `em-dielectrics` (lesson 10, id `dielectrics`). Units 8-10 now have all their lessons.
- **Charging is its own lesson**, right after lesson 8. Most of the Unit 10 reference questions are about induction,
  grounding and sharing charge, and lesson 8 was already full.
- **Lesson 8 finished:** pictures for the worked examples and three checks, plus a new check on the field near metal.
- **Ids:** lesson 9 replaces the old short lesson under the same id, `conductors`, so finished marks stay.
- **Checks:** 17 more remixes in `em-checks.js`. All five in the charging lesson are twins, and one each in lessons 9 and 10.
- **Figure kit (also changes bank questions):** captions under the metal/insulator picture take two lines, so they don't
  overlap; the divider shows only with two spheres; charge values on spheres are dark, not white on gray. New options: `sphere-r` `metal: true`, and
  `charges: 'plus near rod, opposite far'` on spheres.
- **Tests:** `tests/em-lessons.test.js` covers all 11 lessons and recomputes the numbers in their worked examples.
- **Browser check:** all four played start to finish at 375 px (light) and 1280 px (dark): no console errors, no sideways
  scroll. The logged-in route and the iOS app weren't opened. **Not live yet**, for the same reasons as Unit 8.

## E&M simulations (Prompt 15, Dec 12)

- **Five new simulations** in `js/ui/sims/electro.js`: `induction`, `charge-share`, `field-map` (1-4 charges and a point P you
  drag, or move with the arrow keys), `plate-energy` (U and K bars) and `capacitor-lab` (battery connected or removed, with a slab).
- **The physics is separate**, in `js/ui/sims/electro-model.js`, so `tests/sims.test.js` (now part of `npm test`) can check
  it against the lessons' formulas. It also checks that every simulation in a lesson exists and its settings are in range.
- **In lessons:** point fields, potential energy, potential shapes, charging (two), capacitors and dielectrics. Each has a task.
- **In the physics lab:** an "Electricity" section under the mechanics lab. `#/lab?em=<kind>` opens one directly.
- **Fox** can show them too, because it reads the same `SIMS` list.
- **Every simulation, old ones too:** sliders lost a stray outline, and dark mode has dark tracks and lighter reading colors.
- **Simplified on purpose:** induction treats the rod as a 6 nC point charge 20 cm away. Field lines are a flat slice of a 3D
  field, so line counts show which charge is bigger, not exact strength. The capacitor ignores fringing at the edges.
- **Browser check:** the six lessons played to the end at 375 px (light), the simulations and lab at 375 px and 1280 px,
  light and dark between them. Not opened: the logged-in routes, the iOS app, a real phone. **Not live yet**, like the lessons.

## E&M videos (Prompt 16, Dec 12)

- **Eight silent videos**, 54-68 seconds each, 9.2 MB in total, 720p: adding forces, Gauss's law, the field of an arc, E as the
  slope of V, energy, induction, dielectrics, and battery on vs. off. Scenes are in `video/em_videos.py`, files in `assets/em/`.
- **In lessons:** one each in lessons on Coulomb's law, continuous charge, Gauss's law, charging, capacitors and dielectrics,
  and two in potential energy.
- **Video blocks** can now use our own files: `{ type: 'video', src: 'assets/em/gauss', caption }`. YouTube links still work.
- **Subtitles** in seven languages sit under the video, so they don't cover the drawing on a phone. The CC menu still works.
  The translations were written by AI and need a check by native speakers.
- **Bug fixed:** a video block's wrapper shared the class `lb-video` with the YouTube frame, which drew a black box around it.
  The frame is now `lb-yt`.
- **Tests:** every video in a lesson has its files, and each translation has the same timing and numbers as the English.
- **iOS app:** `LessonPlayer.tsx` has code to play them from studyfox.org. It hasn't been run or type-checked.
- **Browser check:** all eight load at 375 px (light) and 1280 px (dark), with no sideways scroll. Two were checked mid-video.
  Not checked: full screen, a real phone, the logged-in route. **Not live yet**, like the lessons.

## Supabase file for E&M Units 8-10 (Dec 12)

Nothing has been run on the live database. The iOS app is already out, and installed versions read the same database, so the file
is built to be safe for them.

1. Deploy the new site.
2. In the Supabase SQL editor (StudyFox project), run `supabase/em_units_8_10_lessons.sql`. It ends with 14 lessons, 11 interactive.
3. Run `npm run seo` and deploy again, so the new lessons get their own search pages.

- **New column `lessons.blocks_v2`:** holds the full lessons. The new site and the next app build use it first; installed apps
  ignore it and show the short text. The old quick checks stay for them. In Admin, these lessons save back to `blocks_v2`.
- **Use `blocks_v2` for any lesson** with a simulation, a diagram, one of our own videos, or steps with pictures. In `blocks`,
  those could break installed apps.
- **The 103 questions aren't in the database.** Every one has a diagram, which the app can't draw. The website has them built in,
  and its question counts now include them. Put them in Supabase only once an app that draws diagrams has replaced the old one.
- **To go back:** `supabase/em_units_8_10_undo.sql` restores the six lessons as they were live on Dec 12.
- **Tested** on a local Postgres with a copy of the live E&M rows: run twice, read by the new site's code and by the code on `main`
  (which the installed app is assumed to match), then undone. Not tested on a phone.

## Clearer wrong answers and similar questions in lessons (Dec 12)

- **After a wrong answer,** the student first sees their own pick, the slip in one line, why it's wrong, and what to remember
  (picture behind a button). Then the right answer and the steps. Every choice, common mistakes and "Explain more" are folded.
- **"Try a similar question"** shows after 65 of the E&M lesson questions: every check made from a template (`template`), and 18
  hand-written ones with a matching template (`similar: 'template-id'` on the block). `js/content/em/similar.js` loads only when
  clicked. It doesn't change the lesson score or block Continue. When a template's versions run out, the next one comes from the
  same lesson and says so. Other courses have no templates, so no button.
- Questions from templates are labeled "AP-style question"; four-choice ones written by hand, typing, ordering, matching and
  select-all say "Concept check". Lessons have no free-response questions.
- `toBlock` moved from `tools/em-lessons/gen-checks.mjs` to `similar.js`. The checks file and the Supabase SQL were regenerated.

## Free-response questions and the AP look in lessons (Dec 12)

- **11 original E&M free-response questions** in `js/content/em/frq.js`, one per lesson in Units 8-10, covering all four types on the
  AP Physics C exam (mathematical routines, translation between representations, experimental design, qualitative/quantitative).
  112 points in all. Every point has the line of work that earns it, and every part has a common mistake.
- **`js/ui/frq.js`** shows one: type or work on paper, check a part, tick the points you earned. Students score themselves; no AI.
  Work is saved in `lessonState['frq/<id>']`, so it syncs like lesson progress.
- **In lessons:** an optional last screen, block `{ type: 'frq', id }`. It isn't in the lesson score and never blocks Finish.
  **In AP practice:** a "Free-response questions" list above the units. Other AP courses have none yet.
- **AP look in lessons:** "Test-day look" switch on AP-style questions and free response. It lasts until the student leaves the lesson.
  The look now also works from dark mode, where cards used to stay dark behind black text.
- **iOS app:** shows a line pointing to the website. Not run or type-checked.
- [CHECK] with a physics teacher: the model answers and points, and the suggested time (2.5 minutes a point, from 100 minutes for 40 points).
- Not checked: printing, a real phone, sync between two devices.

## Free response off, and StudyFox with AI on your own computer (Dec 12)

- **Free response is off.** It will start with Mechanics, from questions the owner provides (rewritten as new, original ones). No lesson or
  practice page shows any. The E&M ones and the page that draws them are kept behind `FRQ_ON` in `js/content/em/frq.js`.
- **`npm start`** (`tools/local.mjs`) runs the site and the AI tutor at http://localhost:8081. The OpenAI key goes in `.env` (or `key.txt`, used in the copy for friends),
  which Git ignores. Only this computer can open the site, other websites can't call the tutor, and `key.txt` can't be opened as a page.
  The daily limits work, but start over when the server restarts. Mock exams still show the sample: they need a real sign-in.
- **`npm run pack`** makes `../StudyFox-for-friends.zip` with an empty `key.txt`. It stops if it finds a key in any file.
- Not tested: a real key, the copy on a Mac, double-clicking "Start StudyFox" on another Windows computer.

## AP Physics C: Lessons and Practice tabs (Dec 12)

- Both AP Physics C courses have two tabs at the top, **Lessons** and **Practice**, grouped by the exam's own units (Mechanics 1-7,
  E&M 8-13). `js/content/physics-units.js` holds the units, their topics, and which lesson covers each one.
- Same addresses as before. `#/learn/ap-physics-c-mech` now shows the same page as `#/physics-c`, with its six short lessons inside
  their units. `#/ap/<course>?unit=9` opens Practice at that unit; each unit and the end of each lesson link to it.
- Practice lists each unit's topics with how many are done. Questions keep the unit name they were saved with, so past progress and
  weak-unit history still work; they are only shown under the exam unit (`unitOf`). Older E&M questions share "More from this unit".
- Units 11-13 show their short lesson, marked "Short lesson". Units with no questions say "Questions are coming".
- [CHECK] College Board's outline couldn't be opened, so compare the topic names with it. The exam weights of Units 12 and 13 aren't
  confirmed, so they aren't shown. Mechanics weights were already marked [CHECK].
- Not checked: the live question bank (real questions per unit), and the iOS app, which doesn't have these tabs.

## AP Physics C: Mechanics Unit 1 (Dec 13)

- **Two full lessons:** Motion with calculus (replaces the short Kinematics lesson, same id) and Vectors, projectiles and relative motion.
- **Ten question templates** in `js/content/mech/`, used in the lessons, the practice bank and "Try a similar question".
- **Three free-response questions**, 15 points each, at the end of Unit 1 on the Lessons page and inside Unit 1 on the Practice page.
  `#/ap/ap-physics-c-mech?frq=<id>` opens one. Students write, check, and tick the points they earned. E&M's stay off (`FRQ_ON`).
- Plan, copyright rule and scoring style: `docs/courses/AP_PHYSICS_C_MECH.md`. `node tools/mech-frq-check.mjs` is the copy check.
- The "Ask your fox" button no longer covers Next or Continue on windows under 1340 px, and its text is readable in dark mode.
- The live site needs the course's SQL file before it shows the new lessons. That file comes after Unit 7, or sooner if the owner wants it.
- Not checked: a real phone, printing, the iOS app, and a teacher's review of the scoring guides.
