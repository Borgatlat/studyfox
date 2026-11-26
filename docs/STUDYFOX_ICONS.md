StudyFox icons: instructions for Claude Code

Put this file in the repo at docs/STUDYFOX_ICONS.md, next to STUDYFOX_REDESIGN.md and STUDYFOX_ANIMATIONS.md. Unzip studyfox-icons.zip into the repo too.

Paste this to start

Read docs/STUDYFOX_ICONS.md. Copy the studyfox-icons folder into the app and build the <StudyFoxIcon> component from section 2. Then build the small <UiIcon> component on Ionicons 8 for utility glyphs only (section 3). Before changing pages, add an icon inventory to docs/REDESIGN_NOTES.md: every place an icon appears today, and which StudyFox icon or Ionicons glyph replaces it. Then replace every icon in the app. Build a /dev/icons page showing both sets so I can review them, and show it to me before going page by page.

1. The two icon sets and when to use each

The look of StudyFox depends on its own illustrated icon set: 55 icons drawn for us in the brand colors (two greens, cream, fox orange, a soft ground shadow). They're what make the app look designed rather than generated. They're in studyfox-icons/ (open preview.png to see them all) and are already used across about 50 pages of the design canvas through its Icon component.

Set	What it is	Use it for
StudyFox icons (main)	55 full-color illustrated SVGs, 48 × 48 grid	Anything that names a thing or place: features, app sections, subjects, study tools, statuses (correct, wrong, streak), feature tiles, course cards, empty states, menus with room for color
Ionicons 8 (utility only)	Thin one-color line glyphs, MIT license	Tiny controls where a colorful illustration would be too heavy: chevrons, arrows, close, menu, copy, download, show/hide, play/pause in simulations

Rule of thumb: if it's bigger than 20 px or it labels a feature, it's a StudyFox icon. If it's a 16–20 px control inside a button or a row, it can be an Ionicons glyph. Never use both for the same meaning; for example, Share is always the StudyFox share icon, never Ionicons share-social.

2. StudyFox icons (main set)
Files
studyfox-icons/svg/<name>.svg: one file per icon, viewBox 0 0 48 48, colors baked in.
studyfox-icons/icons.json: { name, label, group } for each icon (groups: features, app, subjects, tools).
Component

Build one <StudyFoxIcon name="…" size={…} label="…" /> component.

Rendering:
inline the SVG at build time, using an SVG import or loader for this stack, so it ships in the HTML with no flash and no layout shift;
no <img> tags for icons above the fold.
name must be one of the 55 names. Type it as a union or an enum so a typo fails the build.
Sizes: 24, 32, 40, 48, 56 or 64 px only.
Size	Use
24	In a list row or a menu, next to 15–16 px text
32	Course rows, settings rows, small cards
40	Feature cards on hub pages
48	Course cards, subject tiles
56	The homepage feature grid, the icon sheet
64	Empty states, big moments (a finished test, an unlocked item)
Don't recolor them. Their colors are part of the design. No CSS filters, no currentColor overrides, no opacity tricks.
Don't put them on a tinted badge: no circle or rounded square behind them. They already have their own shapes and shadow.
Accessibility: aria-hidden="true" unless label is passed; then role="img" with aria-label. When an icon sits next to visible text that says the same thing, leave label off.
Map: which icon goes where

Features:

Icon	Name	Use for
Question bank	bank	Question bank, practice hub entry
SAT & ACT	sat	SAT & ACT hub, SAT courses
AP practice	ap	AP hub, AP practice
Courses	courses	Courses page, "all 40 courses"
Flashcards	flashcards	Flashcards, flashcard decks
Practice tests	test	Practice tests, score report
Speed practice	speed	Timed / speed drills
Graphing calculator	desmos	The Desmos course, "With Desmos" explanations, the calculator button
Formula sheets	formulas	Formula and reference sheets
Mistake log	mistakes	Review set, mistake log, "review your misses"
Progress	progress	Progress page, stats
Streak	streak	Streak counter, streak unlocks
Your language	language	Language menu, language page

App:

Icon	Name	Use for
StudyFox	fox	Brand moments only (not a replacement for the logo or the student's fox)
Home	home	Home / dashboard
Search	search	Search
Profile	profile	Profile, account (when the student's fox can't load)
Settings	settings	Settings
Notifications	bell	Notifications, reminders
Test date	calendar	Test date, schedule
Share	share	Share, Share a fox
Mark for review	flag	Flagging a question
Correct	correct	Right answer, done
Wrong	incorrect	Wrong answer
News	news	News
Donate	donate	Donate
Contact	contact	Contact
Privacy	privacy	Privacy, data and safety

Subjects (course cards, AP class list, subject filters):

Name	Subject	Name	Subject
biology	Biology	scroll	History (US)
chemistry	Chemistry	globe	World history
physics	Physics 1, 2 and C	castle	European history
environment	Environmental science	capitol	Government
precalc	Precalculus	coins	Economics
calculus	Calculus AB / BC	market	Business, markets
area	Geometry	brain	Psychology
statistics	Statistics	map	Human geography
code	Computer science	pen	English language, writing
		books	English literature, reading

Study tools:

Name	Use for
mockexam	Mock exams
focus	Focus session
plan	Study plan
race	Krillian race
guide	Study guide from notes
invite	Invite friends
tutor	Help on a question (the AI explanation helper). Never peer tutoring
traps	Common traps, "why it's tempting" sections

Missing an icon? If a feature needs one that doesn't exist, don't borrow an Ionicons glyph at large size and don't draw a quick one. Use the closest StudyFox icon, list the gap in REDESIGN_NOTES.md under "Icons to draw," and I'll get a matching one made in the same style: 48 grid, the same palette, a ground shadow.

3. Ionicons 8 (utility glyphs only)
npm install ionicons@^8.1.1 (latest is 8.1.1, MIT license).
Build <UiIcon name="…" size={16 | 20} />:
inline the SVG from ionicons/dist/svg/<name>-outline.svg at build time; no <ion-icon> web component, no CDN script;
currentColor, one stroke weight everywhere (Ionicons' default 32 on its 512 grid);
aria-hidden unless it's the only content of a button, in which case the button gets the aria-label and a 44 × 44 px tap target.
Outline style only. Never sharp, and never mixed into a row of StudyFox icons as an equal.
Allowed glyphs (add to this list in the same commit if you need another):
Glyph	Use
arrow-forward	The pill button's sliding arrow
chevron-forward / chevron-down	Row chevrons, "See all", dropdowns
close	Close dialogs and menus
menu	The phone nav menu button
copy, link, download	Share dialog actions
create	Edit
eye / eye-off	Show / hide password
play, pause, refresh	Simulation controls, video replay
timer	The test timer in focus and exam pages
checkmark	Inline "saved" / "copied" confirmations
alert-circle	Form errors
help-circle	Small "what's this?" tooltips
logo-instagram, logo-tiktok	Footer social links (brand logos, so filled)
4. Rules that keep it from looking generated
Restraint. Icons go where they help someone scan or act: feature grids, course cards, list rows, statuses, toolbars. Not on every heading, every paragraph or every button.
The six desktop header links stay text only, matching the canvas. Icons appear in the phone menu and the account menu.
One meaning, one icon, across the whole app. Check REDESIGN_NOTES.md before picking.
Never use emoji, generic "sparkles" or "rocket" icons, or icons inside pastel circles.
Exam-look screens (Test-day Question player, practice test, mock exam, ACT exam) imitate the real test: plain Ionicons utility glyphs only, no illustrated icons, no College Board logos.
5. What is not an icon (leave these alone)
the StudyFox logo and its orange fox;
every fox avatar (the fox renderer and its parts; the fox icon above is a separate small brand mark);
lesson figures, diagrams, free-body diagrams, graphs, simulations, charts;
the hand-drawn underline on the homepage headline;
the calculator drawings in the Desmos videos.
6. Done when
Every icon in the app is either a StudyFox icon (<StudyFoxIcon>) or an allowed Ionicons utility glyph (<UiIcon>). grep finds no other raw <svg> icon markup outside section 5.
The /dev/icons page shows:
all 55 StudyFox icons grouped as in icons.json, at 24, 48 and 64 px;
every Ionicons glyph in use, at 16 and 20 px, in gray #5b635e, ink #111613 and green #1f6b47.
REDESIGN_NOTES.md has the icon inventory and an "Icons to draw" list (empty is fine).
Before-and-after screenshots of the homepage, Courses, AP hub, Question player and Make your fox, at 1440 and 390 px.