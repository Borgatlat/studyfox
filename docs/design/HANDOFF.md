# StudyFox redesign handoff for Claude Code

Copy of https://claude.ai/artifact/CvEUmSb9mRe88wKq5hfmeJ (rev 8, Nov 24, 2026). The live doc wins if they differ.

## What to build, in what order

Build the StudyFox redesign from the canvas, in three slices, so each one ships before the next starts. The canvas is the source of truth: [StudyFox redesign canvas](https://claude.ai/artifact/6YL4xJvF9fF8fGkHBBaikB). Each page there is a design file (`.dc.html`) at laptop width with a phone version beside it; rebuild them in the site's real stack, don't copy the design runtime.

1. **Slice 1, signed out:** Main (homepage), About, News, Share, Make your fox, Sign up. This is what new students see first.
2. **Slice 2, practice:** SAT & ACT hub, Question player (both looks), Practice test, Review set, Score report, Desmos course.
3. **Slice 3, classes:** Courses, AP hub, AP class, Course page, the lesson pages, Flashcards.

Leave everything else (podcasts, Krillian race, mock exams, physics labs, study plans) until the three slices are live.

Every page also has a phone artboard named `<Page>Phone`. Match it at 390 px wide, with no sideways scrolling and tap targets of at least 44 px.

## Design rules

The look is Apple-plain: a gray page, white cards with no borders, real screenshots, and one green. Put these values into design tokens before building any page.

| Token | Value | Used for |
| --- | --- | --- |
| Page | #f5f5f7 | Page background on marketing pages |
| Card | #ffffff | Cards and panels, no border |
| Green | #1f6b47 | Primary buttons, links, the brand band |
| Ink | #111613 | Headings, dark buttons |
| Gray text | #5b635e | Body copy and nav links |
| Line | #e1e4e2 | Dividers, header bottom edge |
| Fox orange | #f9a825 | Logo fox only |
| Font | Google Sans Flex, 400 to 700 | Every page, with the exceptions below |
| Card radius | 28 px (tiles 24, small 20) | Cards and tiles |
| Content width | 1200 px, side gutter 20 to 40 px | All pages |

- **Buttons:** pills. On hover or keyboard focus the corners go from round to 10 px and an arrow slides in from the left, over 0.32 s. Nothing else on the page bounces.
- **Motion:** sections fade up 24 px as they scroll in, once. With reduced motion turned on, no motion at all: no tilt, no blink, no slide.
- **Headlines:** tight tracking (-0.04em) and weight 650, with `text-wrap: balance`.
- **Exceptions to the font rule:** the question text inside the Question player's "Test day" look, practice tests and the ACT exam uses the serif and layout that imitates the real exam. No College Board logos, and no copied released questions anywhere; questions are originals modeled on real ones.
- **No emoji, no stock illustrations, no gradient blobs.** The one decorative effect is the still green dither behind the sample question on the homepage.

## Header and footer

There is one header component with two variants, chosen by whether the student is signed in. Build it once; every page uses it except the focus pages listed below.

| Variant | Left side | Right side | Logo goes to |
| --- | --- | --- | --- |
| Signed out | Logo, SAT & ACT, AP, Courses, Flashcards, News, About | Share, language menu (globe), Log in, Sign up free | Homepage (Main) |
| Signed in | Same six links | Invite friends with its count (for example 1/3), account button showing the student's fox | Home (dashboard) |

- **Current page:** its nav link is ink and weight 600, with `aria-current="page"`. All other links are gray.
- **Header bar:** sticky, 72 px tall, the page color at 72% with a 20 px backdrop blur, and a 1 px bottom line that fades in once the page scrolls.
- **Below 1180 px wide** the nav gap drops from 28 to 20 px. **Below 760 px** the six links hide. **Below 480 px** the Share button hides and the language menu shows only the globe.
- **Language menu:** a list of 12 languages with English checked, and a "More languages" link to the full language page.
- **Pages that keep their own minimal header on purpose:** Practice test, Mock exam, Focus session, Flashcard study, Krillian race, Desmos try, Lesson player, Plan lesson, Plan practice, Guide review, Language menu. These are timed or full-screen modes, so the only way out is Finish, Leave or Close.
- **Footer:** the same on every page. Study (SAT & ACT, AP, Courses, Flashcards), StudyFox (About, News, Contact, Donate), Follow (Instagram @studyfoxapp, TikTok @studyfoxapp, Privacy, Terms), and the trademark line. There's no iOS app, so the footer has no app download link.

## Live data from Supabase

Every number on the canvas that changes is marked with a `data-live` attribute. Replace each one with a real query; none of these values should be hard-coded.

| `data-live` | Pages | What it shows | Canvas value |
| --- | --- | --- | --- |
| `students-count` | Homepage pill, About | Count of student accounts | 9,392 (live site, Nov 24, 2026) |
| `top-sharers` | About | Top 5 students by friends who joined, with their foxes | Sample from the live site |
| `unlock-progress` | Make your fox | The student's streak, questions answered, lessons finished, friends who joined | Sample account: 6 / 312 / 18 / 3 |
| `share-card` | Share | Streak and progress on the share card | Same sample account |
| `account-fox` | Header (signed in) | The student's saved fox | Sample fox |

- **Course count:** say 40 courses everywhere. The live site says 49 classes today, so update it there too, or better, read the count from the courses table so it can't drift again.
- **Fox items:** the live site already loads extra fox items from an `avatar_items` table (part, item_id, name, art, colors, unlock, sort, hidden). Keep that table and that loader.
- **Check first:** the Supabase project connected to this chat is a different app, not StudyFox. Point Claude Code at StudyFox's own project before it writes any queries.
- Student counts and leaderboards are public, so show them with no login. Everything else is per student and needs Row Level Security.

## Foxes and foil cards

Use the live site's existing fox renderer as is. The canvas copies it exactly, so a fox made on studyfox.org looks the same everywhere in the redesign.

- **Parts:** fur (15), eyes (13), mouth (13), shirt (16), shirt color (18), hat (15), glasses (11). Drawn as SVG at any size, clipped to a circle.
- **Earned items:** Silver fox (1,000 questions), Ambassador sash (5 friends), Gold letter jacket (30-day streak), Crown (10 friends), Streak flame (14-day streak), Laurel wreath (50 lessons), Gold frames (250 questions), StudyFox cap (follow @studyfoxapp), Founder aviators (follow @txdanieljohnson). Locked items show a lock and the sentence that unlocks them.
- **Where the fox appears:** the homepage student pill, the signed-in header's account button, Top sharers, the News banner, Make your fox, and the share cards.
- **Foil:** written from scratch for StudyFox, not taken from the Pokémon cards repo (that one is GPL-3.0). The card tilts up to 9 degrees toward the pointer or finger, a white glare follows it, and a rainbow band slides across with `mix-blend-mode: color-dodge`.
- **When a card is foil:** only when the fox wears an earned item, and on the Streak and Progress share cards. Plain cards get the tilt and glare but no rainbow. The fox drawing sits above the foil so it stays sharp.
- **Reduced motion:** no tilt, and the foil stays as a still shine.
- **Homepage fox:** the fox peeking over the last green band can be dragged left and right along the edge, pops up on hover and blinks every 5.5 s.

## Added since the first handoff

Three new lesson features and a video series. All lesson changes are already in the canvas pages; build them like every other lesson.

| What | Where | Notes |
| --- | --- | --- |
| AP Physics 1 topic 1.5, Vectors and Motion in Two Dimensions | LessonProjectile (+ Phone), linked from topic 1.5 on the AP Physics 1 course page | Full lesson: components, independence, a shortcuts table (time to the top, max height, total flight time for three launch cases), graphs, 3 worked examples, 11 multiple-choice and 3 free-response questions. Uses g = 9.8 m/s². |
| Period formulas | LessonCircular, new "Period formulas" table | T = 2πr/v through Kepler's third law, T = 2π√(r³/GM), with an ISS check (92 min). |
| Acceleration in the projectile simulation | LessonProjectile and the Lab page | Orange arrow (9.8 m/s² down), an acceleration-vs-time graph, acceleration bars and a readout line. The bar chart now takes a `lo` option for a fixed lower bound. |
| Desmos videos | studyfox-video-source.zip (sent in chat; put it in the repo under `/video`) | Manim source for 3 finished silent videos: graph both sides, sliders, tilde regression. The zip's README has setup and render commands. Scripts for all 8 videos are in the StudyFox Desmos Video Scripts doc. |

Where the videos go: at the top of the matching section of the Desmos course ("watch this first, then practice"), and as vertical cuts for TikTok and Reels.

## Desmos, content rules and open items

- **Desmos:** load `https://www.desmos.com/api/v1.12/calculator.js` with the API key 57ec023e5f2d4de4a5ea709ec1d36fd0. It's used in the Desmos course, Desmos try, Practice test, the homepage question of the day and the Question player. Before launch, ask Desmos to allow studyfox.org and the local dev address, or the calculator won't load. The canvas can't load it because the design tool blocks outside scripts, so the canvas shows a drawn stand-in.
- **Explanations:** every question explains every answer choice (why it's tempting, why it's wrong), then a step timeline with "Why" and "Common mistake" on each step, in both a With Desmos and a By hand version. The Question player's hard Module 2 question is the model.
- **Fonts:** Google Sans Flex everywhere except exam-look question text (see Design rules).
- **No peer tutoring** features anywhere.

**Still open**

- [ ] Many course questions still have one-line wrong-answer notes. Bring them up to the Question player's depth.
- [ ] The AP practice bank has no questions with graphs yet. They need an official AP practice test to model from.
- [ ] Change the live site from "49 classes" to 40 courses, or count from the database.
- [ ] Check which Instagram accounts unlock the StudyFox cap and Founder aviators. The canvas assumes @studyfoxapp and @txdanieljohnson.
- [ ] Decide whether About should show Daniel's personal email. It's on the live site today.
- [ ] Connect StudyFox's own Supabase project before writing queries.
- [ ] Check the Practice Test 10 and 11 answers used in the videos against College Board's official explanations before posting.
- [ ] Add voiceovers to the videos (Seba's own recording, or a voice clone of it), then re-time the captions.
- [ ] The 2D kinematics lesson uses g = 9.8 m/s², but its exam-directions box says students may use 10. Pick one.
