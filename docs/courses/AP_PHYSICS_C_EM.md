# AP Physics C: E&M course plan

Status: **Units 8, 9 and 10 (lessons 1-10, plus one on charging) are written and waiting for the owner's review.** Lesson 8 was built first, as the sample
(`js/content/lessons/em-conductors.js`). 103 practice questions cover lessons 1-10. The lessons are at
`#/learn/ap-physics-c-em/<id>`, with ids `coulomb`, `point-fields`, `continuous-charge`, `gauss` (the old short lesson's id)
and `gauss-symmetry`.

## Sources and the copyright rule

The owner sent two copies of the 2019 AP Physics C: E&M practice exam. Both say they may not be posted or shared
electronically, and one is a Studocu copy with someone else's email on every page. **Nothing from them goes into StudyFox or
Supabase:** no questions, figures, answers or explanations. Only the exam's public summary table (which topic each multiple-choice
question tested and what share of students got it right) is used, as aggregate numbers, to decide what to teach first and how
hard practice should be. Every lesson and question here is written by StudyFox, and every number is recomputed with a script.

## What the 2019 exam data says (35 multiple-choice questions)

| Topic | Questions | Right on average |
|---|---|---|
| Conductors in electrostatics | 5 | 45% |
| Magnetic forces on current-carrying wires | 2 | 42% |
| Fields of long wires | 4 | 46% |
| Electric potential (point charges, uniform fields) | 4 | 48% |
| Induction (Faraday's and Lenz's laws) | 3 | 50% |
| Capacitors in circuits (RC) | 4 | 52% |
| Biot-Savart and Ampère's law | 1 | 52% |
| Capacitors | 2 | 55% |
| DC circuits | 3 | 59% |
| Gauss's law | 1 | 61% |
| Coulomb's law | 2 | 72% |
| Dielectrics | 2 | 72% |
| Forces on moving charges | 2 | 73% |

So the hardest topics get the longest lessons and the most practice: conductors, wires and magnetic forces, potential,
induction and RC circuits. The exam format changed after 2019 (it's now 40 multiple-choice questions in 80 minutes and 4 free
response in 100 minutes, and the units were renumbered). [CHECK] the unit names and weights against the current course description.

## Proposed lessons (18), by unit

Each lesson is about 15 to 20 minutes: the idea in plain words, why it works, a worked example step by step, a right-versus-wrong
comparison, a simulation or graph when it helps, 4 to 6 checks with a reason for every choice, then a recap. The 6 short lessons
there now are folded into these, and their ids are kept so nobody loses progress.

**Unit 8: Electric charges, fields, and Gauss's law**
1. Charge and Coulomb's law (vectors and superposition)
2. Electric fields of point charges
3. Fields of continuous charge: rods, rings and arcs (setting up the integral)
4. Electric flux and Gauss's law
5. Gauss's law for spheres, cylinders and sheets, including charge density that changes with r

**Unit 9: Electric potential**
6. Potential and potential energy ($\Delta V = -\int E\,dr$, $E = -dV/dx$)
7. Potential of charge distributions and equipotentials

**Unit 10: Conductors and capacitors**
8. Conductors in electrostatic equilibrium (the sample, built first)
   - Extra lesson, id `charging`: charging, grounding and sharing charge
9. Capacitors: parallel plate, cylindrical, spherical, and stored energy
10. Dielectrics, and capacitors in series and parallel

**Unit 11: Electric circuits**
11. Current, resistance and resistivity (current density, drift speed)
12. DC circuits and Kirchhoff's rules
13. RC circuits: charging and discharging, with the differential equation

**Unit 12: Magnetic fields and electromagnetism**
14. Magnetic force on moving charges and on wires
15. The Biot-Savart law
16. Ampère's law: long wires, thick wires, solenoids, coaxial cables

**Unit 13: Electromagnetic induction**
17. Faraday's and Lenz's laws, and motional emf
18. Inductance and LR circuits [CHECK whether LC circuits are still in the course]

## Practice

- **Per lesson:** 8 to 12 new multiple-choice questions in the AP question bank (Supabase table `ap_questions`, tagged by unit), in
  the exam's style: symbolic answers, graphs and "what happens if" questions, with a reason for every choice. Weighted toward the
  hard topics above.
- **Free response:** one exam-style multi-part problem per unit, with a point guide students score themselves, like mock exams.
- **Unit checks:** a timed 10-question set at exam pace (2 minutes a question).
- Students already get: the study plan picking their weak units, Focus sessions, flashcards that come back on time, and the AI tutor.

## How lessons reach the live site

Courses on the live site load from Supabase (`courses` and `lessons` tables); the files in `js/content/` are the built-in copy used
offline and to seed the database. So a finished lesson needs one more step: an admin pastes it in Admin > Content > Courses, or a
script writes it to `lessons.blocks` (like `tools/deepen-lessons.mjs`). Practice questions go to `ap_questions`. Both need
Supabase access, so the order is: write the lessons here, the owner reviews them, then push them to Supabase in one go.

## Not done

- Units 11-13 (lessons and questions).
- A teacher's review of the physics.
- Pushing anything to Supabase.
