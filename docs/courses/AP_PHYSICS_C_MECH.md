# AP Physics C: Mechanics course plan

Status: **Unit 1 is written and waiting for the owner's review** (2 lessons, 10 question templates, 3 free-response questions).
Units 2 to 7 follow one at a time, each with its own review. The older full lessons on Torque and Angular Momentum stay as they are.

## Sources and the copyright rule

The owner sent 17 free-response files from past AP Physics C: Mechanics exams (2008 to 2021). They belong to College Board.
**Nothing from them goes into StudyFox, this repository or Supabase.** They stay in a private folder outside the repository.

Each StudyFox free-response question is a *twin*: it practices the same skill with the same kinds of parts and the same way of giving
points, but the situation, numbers, wording and drawings are new. `node tools/mech-frq-check.mjs` compares each twin with the
private files and prints only percentages. Limits: under 15% shared three-word phrases and under 35% shared words, for the
question and for the scoring guide.

## Lessons

Each one is about 15 to 20 minutes: the idea in plain words, a worked example with every step, a common mistake, a simulation or
drawing, 4 to 8 questions with a reason for every choice, "Try a similar question", and a recap. Ids in brackets are kept from the
older short lessons, so nobody loses progress.

| Unit | New lessons | Status |
|---|---|---|
| 1 Kinematics | Motion with calculus [`kinematics`]; Vectors, projectiles and relative motion [`vectors-projectiles`] | Written |
| 2 Forces | Center of mass; Newton's laws and force diagrams [`dynamics`]; Friction, springs and pulleys; Drag and terminal speed; Circular motion and gravity | |
| 3 Energy | Work and kinetic energy [`energy`]; Potential energy and its graphs; Conservation of energy and power | |
| 4 Momentum | Momentum and impulse [`momentum`]; Conservation and collisions | |
| 5 Rotation | Rotational motion, and linking it to straight-line motion [`rotation`] | |
| 6 Rotating systems | Rolling; Orbits | |
| 7 Oscillations | Simple harmonic motion and springs [`oscillations`]; Pendulums, graphs and energy | |

## Free-response questions (3 per unit, 15 points each)

| Unit | Questions |
|---|---|
| 1 | A puck shot up an icy hill (derive and sketch); Timing a fall with a phone (experiment and data); A model boat coasting to a stop (read and model motion) |
| 2 | Connected blocks, with data; Drag; Mass and friction from a graph |
| 3 | Motion from a potential energy function; Track, loop and spring; Stretchy cord |
| 4 | Impulse from a force graph; Swing, hit, then fly off a table; Stopped by a fixed block, then a free one |
| 5 | Uneven rod; Beam held by a cord; Falling rods |
| 6 | Rolling down, then off an edge; Dropping an object on a turntable; Sliding mass on a spinning platform |
| 7 | Twisting pendulum; Swinging bar; Block and spring |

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

- Lessons: `js/content/lessons/mech-*.js`. Their multiple-choice questions come from `js/content/mech/unit1*.js` through
  `node tools/em-lessons/gen-checks.mjs`, which writes `mech-checks.js`. Don't edit that file by hand.
- The same templates feed the practice bank (`js/content/em/bank.js`) and "Try a similar question" (`js/content/em/similar.js`).
- Hard words and mistakes: `js/content/mech/concepts.js`. Drawings: `js/content/mech/figures.js`.
- Free response: `js/content/mech/frq.js`, loaded by `js/content/frq.js`, drawn by `js/ui/frq.js`.
- Checks: `node tools/qcheck/run.mjs js/content/mech/all.js`, `node tests/mech.test.js`, `node tools/mech-frq-check.mjs`.

## [CHECK] before launch

- A physics teacher should review the scoring guides, and the 20 minutes suggested for each question. The current exam has 4 free-response
  questions in 100 minutes, and they are worth different numbers of points. These follow the older 15-point style the owner asked for.
- Topic names and exam weights against College Board's current course description.
