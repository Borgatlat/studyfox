# StudyFox redesign: instructions for Claude Code

Put this file in the repo at docs/STUDYFOX_REDESIGN.md and keep it there. Every session, read it first.

## Paste this to start Phase 1

> Read docs/STUDYFOX_REDESIGN.md all the way through before doing anything. You have the current StudyFox app in this repo, but not the redesign or the decisions behind it; that file has them. Start Phase 1: first inventory every route and feature in the current app and write docs/REDESIGN_NOTES.md, then propose a plan for the foundation (tokens and shared components) and Slice 1. Wait for my OK on the plan before writing code. Work on a branch called redesign, commit after each step, and never push to main.

## 1. What this project is

StudyFox (studyfox.org) is a free study site for high school students: SAT, ACT, AP classes and general courses, with practice questions, lessons, flashcards, a customizable fox avatar and sharing. About 9,400 students use it today.

We designed a full redesign outside the code. Your job is to rebuild the app in that design, keep everything that already works, and make it feel like one product.

Sources of truth, in order:

1. This file. Rules and decisions.
2. The handoff doc: https://claude.ai/artifact/CvEUmSb9mRe88wKq5hfmeJ (build order, design tokens, header and footer, live data, foxes and foil, open items). A copy is in docs/design/HANDOFF.md.
3. The design canvas: https://claude.ai/artifact/6YL4xJvF9fF8fGkHBBaikB. Every page at laptop width, with a phone version named `<Page>Phone` (390 px). Pages are .dc.html design files: use them as the visual and behavioral spec. Rebuild them in this repo's real stack. Do not copy the design-tool runtime (`<x-dc>`, DCLogic, sc-for, sc-if, dc-import). The JavaScript inside lesson pages (simulations, figure helpers, the fox renderer, the foil effect) is ours, so you may lift and adapt it.
4. The current repo: how the app works today: auth, data, routes, the fox loader, the avatar_items table.

If you can't open the claude.ai links, stop and tell me. I'll export the doc as Markdown and the canvas pages as HTML files into docs/design/.

When the sources disagree: this file wins, then the handoff doc, then the canvas, then the old app's look. The old app's behavior (what a feature does, what data it saves) wins over the canvas unless this file says otherwise.

## 2. Rules that apply everywhere

### Look

| Token | Value | Used for |
| --- | --- | --- |
| --page | #f5f5f7 | Page background (marketing pages) |
| --card | #ffffff | Cards and panels, no border |
| --green | #1f6b47 | Primary buttons, links, brand band, the one accent color |
| --green-soft | #e1efe6 | Selected states, soft badges |
| --ink | #111613 | Headings, dark buttons |
| --gray | #5b635e | Body copy, nav links |
| --line | #e1e4e2 | Dividers, header bottom edge |
| --fox | #f9a825 | The logo fox only |
| --red | #b42318 | Wrong answers, "trap" and "common mistake" notes |
| Radius | 28 px cards, 24 tiles, 20 small | |
| Content width | 1200 px max, 20 to 40 px side gutter | |

- **Font:** Google Sans Flex (400 to 700) on every page. The one exception: question text inside exam-look screens (the Question player's "Test day" look, practice tests, mock exams, the ACT exam) uses the serif and layout that imitate the real test.
- **Math:** KaTeX for formulas inside lessons and explanations.
- **Headlines:** weight 650, letter-spacing -0.04em, text-wrap: balance.
- **Buttons:** pills. On hover or keyboard focus the corners go from round to 10 px and an arrow slides in from the left (0.32 s). Nothing else bounces.
- **Motion:** sections fade up 24 px once as they scroll in. With prefers-reduced-motion: no motion, no tilt, no blink.
- **Never:** emoji, stock illustrations, gradient blobs, "AI-looking" glow, College Board logos, copied released test questions. Questions are originals modeled on real ones.
- **Phones:** every page works at 390 px wide. No sideways scrolling, tap targets at least 44 px. Check each page at 1440 and 390 before calling it done.
- **Accessibility:** real buttons and links, visible focus rings, alt text on screenshots and foxes, color never the only signal (right/wrong also gets an icon or word).

### Words and facts

- Always "40 courses", ideally read from the courses table so it can't drift. The old site says "49 classes"; replace it.
- No iOS app. No App Store links anywhere.
- No peer tutoring features anywhere, even though old surveys mention it.
- Live numbers (student count, streaks, leaderboards) are never hard-coded; see section 5.
- Plain, specific copy. If a number isn't real, show it as [CHECK] and list it in REDESIGN_NOTES.md rather than inventing one.

### Header and footer

One header component, two variants (see the handoff doc for the full spec):

- **Signed out:** logo, SAT & ACT, AP, Courses, Flashcards, News, About | Share, language globe, Log in, Sign up free.
- **Signed in:** same six links | Invite friends (with a count like 1/3), account button showing the student's fox.
- Current page link: ink, weight 600, aria-current="page". Sticky, 72 px, page color at 72% with a 20 px backdrop blur.
- Below 1180 px the nav gap drops to 20 px; below 760 px the links hide into a menu; below 480 px Share hides and the language menu shows only the globe.
- Focus pages keep a minimal header on purpose (only Finish / Leave / Close): Practice test, Mock exam, Focus session, Flashcard study, Krillian race, Desmos try, Lesson player, Plan lesson, Plan practice, Guide review, Language menu.
- One footer everywhere: Study (SAT & ACT, AP, Courses, Flashcards), StudyFox (About, News, Contact, Donate), Follow (Instagram @studyfoxapp, TikTok @studyfoxapp, Privacy, Terms), trademark line.

## 3. What to do with features that already exist

You know the current app; I know the redesign doesn't cover all of it. The rule:

1. **Inventory first.** Before changing code, list every route, page, feature and data table in the current app in docs/REDESIGN_NOTES.md, as a table with these columns: Feature, Route, In the canvas? (yes / partly / no), Plan (rebuild from canvas / restyle / keep as is for now), Notes.
2. **Keep every feature.** Nothing a student can do today should disappear. If it's not in the canvas, restyle it with the new tokens and shared components so it looks like it belongs. Don't invent new layouts for it; reuse the closest canvas pattern (card grid, list page, focus page, and so on).
3. **Don't break data.** Keep existing tables, columns, URLs and saved student data. If a URL must change, add a redirect.
4. **Ask before deleting** any route, table or feature. List candidates in the notes instead.
5. **Old features that come later** (podcasts, Krillian race, mock exams, physics labs, study plans): in Phase 1, just restyle their entry points and pages so they don't look broken. They get rebuilt in Phase 3.

## 4. How to structure the code

- **Design tokens in one place** (CSS variables plus the theme config if the stack uses one). No hex codes in components.
- **Shared components built once and used everywhere:**
  - layout: Header (both variants), Footer, Button (pill with the arrow), Card, Tag;
  - content: SectionHeading, ScreenshotTile, Fox (the SVG renderer), HoloCard (foil);
  - lessons and practice: QuestionPlayer, ExplanationTabs, LessonRenderer, Simulation, Figure, KaTeX.
- **Content is data, not markup.** Lessons, questions and courses live as structured data files (or database rows later), rendered by one renderer, so adding a course means adding data, not pages. Mirror the canvas lesson format:
  - Lesson: title, crumb (e.g. "AP Physics 1 / Unit 1: Kinematics"), sections. Section types: idea, steps, table, figure, simulation, worked examples, mistakes, check-yourself. Each step has a heading, text, an optional "more", an optional visual, optional reasons, and an optional Common mistake.
  - Multiple-choice question: prompt, options, answer, idea, why, a per-wrong-option explanation (why it's tempting, why it's wrong), hints, and a step timeline where each step has a "Why" and a "Common mistake". Where Desmos applies, a With Desmos and a By hand version.
  - Free response (AP): parts with a rubric, scoring points, example answers, steps, concepts, mistakes.
- **Explanations** show every answer choice in A–D tabs, then the step timeline. The Question player's hard Module 2 question in the canvas is the model for depth.
- **Desmos:** load https://www.desmos.com/api/v1.12/calculator.js with API key 57ec023e5f2d4de4a5ea709ec1d36fd0. Used in the Desmos course, Desmos try, Practice test, the homepage question of the day and the Question player. The domain must be approved by Desmos before launch (studyfox.org plus the dev address); until then, fail gracefully with a message, not a blank box.
- **Simulations and figures** (projectile launcher with velocity and acceleration arrows, graphs, free-body diagrams) are in the canvas lesson pages. Port them as components that read their settings from the lesson data.
- **Videos:** the Manim source is in studyfox-video-source.zip. Put it in /video with its README. Rendered videos go at the top of the matching Desmos-course section ("watch this first, then practice"). They're silent for now; voiceovers come later.

## 5. Supabase: write the code, don't connect yet

StudyFox's Supabase project isn't connected to this session.

> **Warning:** any Supabase project you can see through tools is a different app (not StudyFox). Never read from or write to it.

Write everything so it works with mock data now and switches to the real project by setting environment variables later.

- **Data layer behind one interface** (e.g. lib/data/), with two adapters:
  - mock: seeded sample data, used by default in development;
  - supabase: real queries, turned on with NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY (or the stack's equivalent).
  - Components never call Supabase directly.
- **Live values:** every changing number in the canvas has a data-live attribute. Each becomes one data-layer function:
  - students-count: number of student accounts (homepage pill, About). Public.
  - top-sharers: top 5 students by friends who joined, with their foxes (About). Public.
  - unlock-progress: streak, questions answered, lessons finished, friends joined (Make your fox). Per student.
  - share-card: streak and progress on share cards. Per student.
  - account-fox: the student's saved fox (signed-in header). Per student.
- **Migrations:** write SQL migrations in supabase/migrations/ for anything the redesign needs that the current schema lacks (for example: course and lesson progress, question attempts, streak days, referrals, saved fox config). Read the current schema in the repo first and extend it; don't duplicate tables. Keep the existing avatar_items table and its loader as is (part, item_id, name, art, colors, unlock, sort, hidden).
- **Row Level Security** on every per-student table: a student reads and writes only their own rows. Counts and leaderboards are exposed through views or functions that return only public fields.
- **Do not run the migrations.** List them in REDESIGN_NOTES.md under "To apply when Supabase is connected", with a one-line purpose each.

## 6. The phases

### Phase 1: the redesign, working (this session and the next few)

Goal: the whole site in the new design, decently functional, with mock data where Supabase would go.

1. **Inventory and plan:** section 3. Wait for my OK.
2. **Foundation:** tokens, fonts, the shared components in section 4, the data-layer interface with the mock adapter.
3. **Slice 1, signed out:** Main (homepage), About, News, Share (the share-a-fox dialog), Make your fox (with foil cards and earned-item locks), Sign up, Log in. Include:
   - the homepage fox that peeks over the green band (drag left and right, pops up on hover, blinks every 5.5 s);
   - the student pill with three foxes;
   - the language menu.
4. **Slice 2, practice:**
   - SAT & ACT hub, Question player (both the StudyFox look and the Test-day look), Practice test, Review set, Score report;
   - the Desmos course with the videos.
5. **Slice 3, classes:**
   - Courses, AP hub, AP class, Course page, Flashcards;
   - the lesson pages, including AP Physics 1 topic 1.5, Vectors and Motion in Two Dimensions (LessonProjectile: shortcuts table, 11 multiple-choice and 3 free-response questions, the projectile sim with acceleration), and Circular Motion with the new period formulas.
6. **Restyle everything else** from the inventory so nothing looks old.

Phase 1 is done when:

- every page in the canvas exists and matches it at 1440 and 390 px;
- every old feature still works and looks like the new design;
- sign-up, log-in, answering questions, finishing a lesson, making and saving a fox, and sharing all work end to end against the mock adapter;
- no hard-coded live numbers, no emoji, no hex codes outside the tokens;
- REDESIGN_NOTES.md lists what's left, the [CHECK] items and the migrations to apply.

After each slice: screenshots at 1440 and 390, a short list of what changed, and anything you weren't sure about. Then wait for my OK.

### Phase 2: deep courses (separate sessions; I'll start each one)

We're going deep on a few main courses instead of thin coverage of all 40. Older courses stay as they are until rebuilt. Each new course uses the lesson and question format in section 4 at the depth of the 2D kinematics lesson:

- detailed explanations, diagrams and graphs;
- contrastive "why the wrong answer is tempting" explanations;
- common mistakes on every step, and shortcuts tables;
- multiple-choice questions modeled on official practice tests, plus free response for AP.

Planned order (I'll confirm each):

1. SAT Math and the Desmos course: all eight Desmos tricks, with videos, practice and the With Desmos / By hand explanations.
2. AP Physics C: Mechanics: unit by unit, following the class schedule.
3. AP Calculus BC.
4. SAT Reading and Writing.

For each course I'll give you the unit list and an official practice test to model questions from. Never copy released questions word for word.

### Phase 3: everything else (later)

- Rebuild podcasts, Krillian race, mock exams, physics labs, study plans and flashcard spaced repetition in the new design.
- Connect StudyFox's real Supabase project: apply the migrations, switch the adapter, test RLS with two student accounts.
- Voiceovers for the videos.
- Anything else on the "Still open" list in the handoff doc.

## 7. How to work with me

- **Read before writing.** When unsure what the old app does, check the code. When unsure what the design wants, check the canvas page and its phone version.
- **Small, reviewable steps.** One slice at a time, a commit per meaningful step, on the redesign branch.
- **Ask before:**
  - deleting anything;
  - changing a URL without a redirect;
  - touching anything Supabase outside migrations and the data layer;
  - adding a paid service or a large dependency.
- **If something in the canvas doesn't make sense in real code,** say so and propose the closest thing that works. Don't silently skip it.
- **Keep docs/REDESIGN_NOTES.md up to date.** It's how I'll know where things stand.
