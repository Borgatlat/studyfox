# AP Physics C: Mechanics course plan

Status: **Units 1 to 6 are written and waiting for the owner's review.** Unit 1: 2 lessons, 19 question templates, 5 slider
diagrams, 3 free-response questions. Unit 2: 5 lessons, 26 question templates, 5 slider diagrams, 3 free-response questions.
Unit 3: 3 lessons, 20 question templates, 3 slider diagrams, 3 free-response questions.
Unit 4: 2 lessons, 18 question templates, 3 slider diagrams, 3 free-response questions.
Unit 5: 4 lessons, 24 question templates, 5 slider diagrams, 4 free-response questions. 
Unit 6: 4 lessons, 23 question templates, 4 slider diagrams, 3 free-response questions. 
For all units: the lesson "Height, slope or area?" (`graph-skills`), 7 question templates, 1 slider diagram, a "Graphs only" quiz. Unit 7 is next, after the owner's review. The older full lessons on Torque and Angular Momentum stay as they are.

## Sources and the copyright rule

The owner sent 17 free-response files from past AP Physics C: Mechanics exams (2008 to 2021). They belong to College Board.
**Nothing from them goes into StudyFox, this repository or Supabase.** They stay in a private folder outside the repository.

Each StudyFox free-response question is a *twin*: it practices the same skill with the same kinds of parts and the same way of giving
points, but the situation, numbers, wording and drawings are new. `node tools/mech-frq-check.mjs` compares each twin with the
private files and prints only percentages. Limits: under 15% shared three-word phrases and under 35% shared words, for the
question and for the scoring guide.

The owner also sent 19 multiple-choice screenshots from AP Classroom (9 for Unit 1, 5 for Unit 2, 5 for Unit 4).
Later came 20 more (1 for Unit 2, 5 for Unit 3, 4 for Unit 4, 6 for Unit 5, 4 for Unit 6).
The same rule applies: they stay in the private folder, and each gets a twin. Two full practice exams (2017, 2024) may not be passed on, so they only served as a
list of skills, and their Unit 5 and 6 question texts are in the private copy check. `node tools/qcheck/run.mjs js/content/mech/all.js --ref
<private file>` compares the wording.

## Lessons

New lessons are about 15 to 20 minutes (the two in Unit 1 are 30 to 35): the idea in plain words, a worked example with every step, a common mistake, a simulation or
drawing, 4 to 13 questions with a reason for every choice, "Try a similar question", and a recap. Ids in brackets are kept from the
older short lessons, so nobody loses progress.

| Unit | New lessons | Status |
|---|---|---|
| 1 Kinematics | Motion with calculus [`kinematics`]; Vectors, projectiles and relative motion [`vectors-projectiles`] | Written |
| 2 Forces | Center of mass; Newton's laws and force diagrams [`dynamics`]; Friction, springs and pulleys; Drag and terminal speed; Circular motion and gravity [new ids `center-of-mass`, `friction-pulleys`, `drag`, `circular-gravity`] | Written |
| 3 Energy | Work and kinetic energy [`energy`]; Potential energy and its graphs [new id `potential-energy`]; Conservation of energy and power [new id `energy-conservation`] | Written |
| 4 Momentum | Momentum and impulse [`momentum`]; Collisions [new id `collisions`] | Written |
| 5 Rotation | Rotational motion [`rotation`]; Torque and rotational inertia [new id `torque`]; Balance [new id `balance`]; The two-step: Newton's second law for rotation [new id `two-step`] | Written |
| 6 Rotating systems | Energy and work of turning [`rotating-systems`]; Angular momentum [new id `angular-momentum`]; Rolling [new id `rolling`]; Orbits [new id `orbits`] | Written |
| 7 Oscillations | Simple harmonic motion and springs [`oscillations`]; Pendulums, graphs and energy | |

## Free-response questions (3 per unit, 4 in Unit 5, 15 points each)

| Unit | Questions |
|---|---|
| 1 | A puck shot up an icy hill (derive and sketch); Timing a fall with a phone (experiment and data); A model boat coasting to a stop (read and model motion) |
| 2 | Washers that pull a cart (connected objects and data); A paper lantern in still air (differential equation); Pulling a block of unknown mass (mass and friction from a graph) |
| 3 | A glider between two magnets (motion from an energy function); A toy car shot through a loop (track, loop and spring); A stretchy band that is not a spring (data, then a drop) |
| 4 | A cart meets a springy bumper (impulse from a function); A ball knocks a block off a table (swing, hit and fly); A dart digs into a foam block (clamped, then free) |
| 5 | An oar that gets heavier toward one end (integrals and a new axis); A shelf held up by a cord (balance, then let go); A gate arm swings down (an angular acceleration that changes); A wheel between a spring and a block (balance, then the two-step) |
| 6 | A ball rolls down a board and off a bench (energy, then a fall); A dish dropped on a turntable (experiment and data); A cart on a turning table (spring, then angular momentum) |
| 7 | Twisting pendulum; Swinging bar; Block and spring |

## Unit 1: which lesson part teaches each exam-style question

| Question template | Lesson part that teaches it |
|---|---|
| `mech-l1-two-times` signs of v and a at two times; `mech-l1-chute` speed graph that levels off | The bend shows the acceleration |
| `mech-l1-flatspot` how many turns | A turn, or only a pause? |
| `mech-l1-gap` distance between two carts (choices are graphs) | The gap between two moving things |
| `mech-l2-minus` size of a vector difference | Subtracting arrows |
| `mech-l2-video` table of positions | Reading motion from a table |
| `mech-l2-jets` which lands first | Which one lands first? |
| `mech-l2-drones` one mover seen from another | Who is watching? |
| `mech-l2-ride` a drop inside a braking bus | When the viewer speeds up |

Turning around is taught as "v changes sign". "v = 0 and a is not zero" is mentioned only as a shortcut, because it can fail.

## Unit 2: which lesson part teaches each exam-style question

| Question template | Lesson and part that teaches it |
|---|---|
| `mech-l4-sign` a sign on two cables (two-column table) | Newton's laws: First law: balanced forces |
| `mech-l4-tug` two barges and the third law | Newton's laws: Third law: pushes come in pairs |
| `mech-l5-tray` what to measure to find friction | Friction, springs and pulleys: What do you have to measure? |
| `mech-l5-buckets` two masses over a pulley | Friction, springs and pulleys: Pulleys |
| `mech-l6-shuttle` terminal speed from a drag formula | Drag and terminal speed: Terminal speed |
| `mech-l7-wheel` acceleration of a spot on a rolling wheel | Circular motion and gravity: A spot on a rolling wheel |

## Unit 3: which lesson part teaches each exam-style question

| Question template | Lesson and part that teaches it |
|---|---|
| `mech-l8-total` energy of two things that move in different directions | Work and kinetic energy: Energy has no direction |
| `mech-l9-pads` pick the energy graph from force data | Potential energy: From a force graph to an energy graph |
| `mech-l9-strap` energy of a band that is not an ideal spring | Potential energy: Springs, ideal or not |
| `mech-l10-throw` two throws from a roof, time and landing speed | Conservation of energy: Same height, different throws |
| `mech-l10-power` power at one moment from W(t) | Conservation of energy: Power |

## Unit 4: which lesson part teaches each exam-style question

| Question template | Lesson and part that teaches it |
|---|---|
| `mech-l11-triangle` impulse from a triangle graph | Momentum and impulse: A push over time |
| `mech-l11-compare` which stretch of time changes the momentum more | Momentum and impulse: Time or distance? Look at the axis |
| `mech-l11-bounce` impulse when a ball comes back | Momentum and impulse: A ball off the floor, one small step at a time |
| `mech-l11-slant` direction of the force in a slanted bounce | Momentum and impulse: Bouncing at an angle |
| `mech-l12-right` total momentum of two things at a right angle | Collisions: Two directions at once |
| `mech-l12-angle`, `mech-l12-replace` two that meet at an angle and stick | Collisions: Two that meet at an angle and stick |
| `mech-l12-carts` elastic hit with unequal masses | Collisions: Two carts with magnets, and the three cases |
| `mech-l12-graphs` energy graphs of an elastic hit | Collisions: Energy graphs, one small step at a time |

## Unit 5: which lesson part teaches each exam-style question

| Question template | Lesson and part that teaches it |
|---|---|
| `mech-l13-grow` spin from a changing angular acceleration; `mech-l13-average` average angular velocity | Rotational motion: When α changes |
| `mech-l13-rest` angle turned from rest | Rotational motion: When it speeds up steadily |
| `mech-l13-belt` two wheels and a belt; `mech-l13-wheels` big and small wheels | Rotational motion: From turning to moving |
| `mech-l16-pull` a string pulled off a hovering wheel | The two-step: Strings that unwind, boards that swing |

"Two-step" always means: one equation for the forces, one for the torque, then a = αR ties them together. Every step in those six
questions has its own drawing (a test checks it). Direction of friction is taught one way only: ask how the touching point would slide
without friction, and point the other way. Friction on ramps is in Unit 6, with rolling.

## Unit 6: which lesson part teaches each exam-style question

| Question template | Lesson and part that teaches it |
|---|---|
| `mech-l17-graph` work from a graph of the spin | Energy and work of turning: Read the axes before you use an area |
| `mech-l17-stop` work to stop a wheel | Energy and work of turning: Work, twist times turn |
| `mech-l17-motor` when the spin energy is biggest | Energy and work of turning: When does the energy stop growing? |
| `mech-l19-ramp` which one rolls higher | Rolling: Where the energy goes |

Friction on a ramp uses the same rule as Unit 5 and is checked with the spin: while something rolls, friction points up the ramp on the
way up and on the way down. A test lets the object go on ice first, and reads the direction from how the touching point slides.

## Graphs: height, slope and area

The owner wants every student to know what the height, the slope and the area of a graph mean. One list says it for all of them:
`js/content/mech/graphs.js`. The "Read this graph" boxes in the lessons, the tables and the questions all read from it.

Which graphs get in is decided by the sources (screenshots, free-response questions 2008 to 2022, practice tests 2017 and 2024, and the
2019 E&M practice test), not by what is possible:

| Where the real tests use it | Graphs |
|---|---|
| Multiple choice, again and again | position, velocity and acceleration over time; angular velocity over time; force over position (energy); force over time (momentum) |
| Free response | spring force over stretch; acceleration over net force; the slope of a best-fit line in general; momentum over time |
| Not seen, but asked for by the owner | kinetic energy over position; power and work over time |
| Kept as twins, because the law is official | angular acceleration, torque and angular momentum over time; torque over angle |
| Left out: never asked | friction over normal force; torque over angular acceleration; rotational kinetic energy over angle |

E&M: charge over voltage (capacitance, stored energy), field over position, potential over position. The two short lessons on circuits
and induction have a small table until Units 11 to 13 are written. Then those units need boxes and questions too.

**For Unit 7:** add its graphs to `graphs.js` first. `tests/mech.test.js` fails when a lesson or question draws a graph that is not in the
list, and when a unit is wrong. Likely ones: acceleration over position (slope: minus the square of the angular frequency), and the
squared period over mass (both practice tests use a line like it).

## Explanations

Every question has: why the picked choice was tempting, the idea in everyday words, 3 to 6 steps that each say what we do and why, a
picture for the steps, a quick check of the answer, and a slider where one fits ("See it move"). Lessons with a final check count as
finished only after every question is answered. Then the student may pick "Practice my weak points" or "Mixed practice".

## Study style, weak points and quizzes

- Every lesson has a switch: step by step or one page (`settings.lessonStyle`). Place and answers are kept in `lessonState`.
- The end of a lesson and of a quiz lists each skill as "Got it" or "Needs work" (`js/views/review.js`) and links to 5 new questions.
- Quizzes (`js/content/quizzes.js`): one per unit, "Graphs only", a short one per lesson, and "Make your own quiz" by official topic. No AI needed.
  Links: `#/ap/ap-physics-c-mech?quiz=unit-1`, `?quiz=graphs`, `?quiz=lesson-2`, `?quiz=fix&t=<template ids>`.
- Slider diagrams: `js/ui/sims/explore.js` (Unit 1) `explore-forces.js` (Unit 2), `explore-energy.js` (Unit 3), `explore-momentum.js` (Unit 4) `explore-rotation.js` (Unit 5), `explore-systems.js` (Unit 6) and `explore-graphs.js` (two graphs that belong together).

## How the scoring guides work

- One line for each point, starting with "For ...", and saying what the student has to show.
- A choice ("too big", "decreases") only earns its point together with some reason that fits. The justification is a separate point.
- Derivations earn one point for the starting idea and more for carrying it out.
- Drawings earn separate points for shape, starting and ending values, and agreeing with each other.
- Data questions: one point each for the quantities to plot, scale, axis names with units, the points, and one best-fit line. The slope
  must come from the line, not from two data points.
- A later part can earn full credit with a wrong value carried over from an earlier part. Scoring notes say so where it matters.
- "Another way to earn these points" lists other methods that count.

## Where things are

- Lessons: `js/content/lessons/mech-*.js`. Their multiple-choice questions come from `js/content/mech/unit1*.js`, `unit2*.js`, `unit3*.js`, `unit4*.js`, `unit5*.js`, `unit6*.js` and `graph-skills.js` through
  `node tools/em-lessons/gen-checks.mjs`, which writes `mech-checks.js`. Don't edit that file by hand.
- The same templates feed the practice bank (`js/content/em/bank.js`) and "Try a similar question" (`js/content/em/similar.js`).
- Hard words and mistakes: `js/content/mech/concepts.js`, `concepts-forces.js`, `concepts-energy.js`, `concepts-momentum.js`, `concepts-rotation.js` and `concepts-systems.js`. Drawings: `js/content/mech/figures.js`, `figures-forces.js`, `figures-energy.js`, `figures-momentum.js`, `figures-rotation.js` and `figures-systems.js`.
- Free response: `js/content/mech/frq.js`, `frq-forces.js`, `frq-energy.js`, `frq-momentum.js`, `frq-rotation.js` and `frq-systems.js`, loaded by `js/content/frq.js`, drawn by `js/ui/frq.js`.
- Checks: `node tools/qcheck/run.mjs js/content/mech/all.js`, `node tests/mech.test.js`, `node tools/mech-frq-check.mjs`.

## [CHECK] before launch

- A physics teacher should review the scoring guides, and the 20 minutes suggested for each question. The current exam has 4 free-response
  questions in 100 minutes, and they are worth different numbers of points. These follow the older 15-point style the owner asked for.
- Topic names and exam weights against College Board's current course description.
