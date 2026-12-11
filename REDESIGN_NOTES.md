
## E&M Unit 8 question twins

- `js/content/em/unit8-forces.js` and `unit8-fields.js`: 8 new templates, twins of private references r04, r05, r07, r08, r09, r12, r13 and r15. Each has a gold version and endless remixes.
- `js/content/em/all.js` gathers every template. The bank (`bank.js`), `tools/qcheck/*` and `tools/em-gold/check.mjs` now read it, so new unit files only need adding there.
- New figure kinds: `hang-charge`, `bead-pairs`. Also new: triangle and square corners for `charges-shape`, arc direction/pieces/net and side-by-side arcs, and marked points on `field-lines`. Line counts are now 8 per unit of charge, so they stay proportional.
- 7 new mistakes (each with a picture) and 4 new key ideas: symmetry, field lines, charge per length, equilibrium.
- All 14 templates pass `node tools/qcheck/run.mjs` (gold + 40 remixes each). Lessons are not wired up yet; they come with the Unit 8 lessons.

## E&M Unit 9 question twins

- `js/content/em/unit9-energy.js` (7 templates) and `unit9-potential.js` (4): twins of private references r16, r17, r18, r19, r22, r26, r27, r28, r29, r31 and r32. With the two Unit 9 gold questions, every Unit 9 reference now has a twin.
- New figure kinds: `graph-grid` (a row of graphs to pick from, optionally under a path picture), `equipotentials`, `path-charges`. `charges-shape` gains a pyramid (`tetra`) and side-by-side `panels`.
- 15 new mistakes (each with a picture) and 4 key ideas: equipotential lines, kinetic energy, slope, conservation of energy.
- The proton-energy and two-arc questions vary which wrong answers appear, so the right answer doesn't always sit in the same position.
- All 25 E&M templates pass `node tools/qcheck/run.mjs` (gold + 40 remixes each).

## E&M Unit 10 question twins

- `js/content/em/unit10.js`: 7 templates, twins of private references r01, r02, r10, r11, r21, r24 and r25. With the gold twins of r03 and r23, every reference question in Units 8–10 now has a twin: 32 templates in all.
- The r02 twin asks for a final charge instead of a ranking: after A touches B and then B touches C, B and C always tie, so every wrong method gave the same ranking. The skill and the "halving instead of sharing" trap are unchanged.
- Figures: spheres can carry their own rod, ground wire and charge label; `point` draws a small fixed charge instead of a rod; the electroscope can show a rod, a grounding finger and a caption. Fixed: the plates meter printed "true" when `meter: true`.
- New mistakes: `share-halve`, `positive-moves`.

## E&M Unit 8 lesson questions (lessons 2–5)
- Every E&M template now has a `lesson` (1–10, from `docs/courses/AP_PHYSICS_C_EM.md`). Older templates get theirs from `LESSON_OF` in `js/content/em/all.js`; new ones set it themselves.
- The practice page groups E&M questions by lesson name (`EM_LESSONS` in `bank.js`). The template's own skill moves to `extra.skill`.
- `js/content/em/unit8-lessons.js` adds 11 original questions (not twins):
  - Lesson 2: charge accelerating in a field, scaling a point charge's field, zero field outside two opposite charges.
  - Lesson 3: field on a ring's axis, setting up the integral for a charged rod.
  - Lesson 4: flux through a tilted surface, flux through a closed surface, flux through one face of a cube.
  - Lesson 5: inside and outside a charged ball, two charged sheets, a ball with changing charge density.
- New figure kinds: ring, rod-point, flux-surface, gauss-surface, cube, sheets, sphere-r; the plates figure can show a particle.
- New key ideas: flux, Gauss's law, charge density, integral, acceleration. New mistakes: wrong-mass, wrong-limits, outside-counts, whole-flux, inside-like-point, flux-angle, closed-zero, sheet-conductor, assume-uniform.
- Still to write: more questions for lessons 1, 7, 9 and 10 (capacitors, stored energy, series/parallel, dielectrics).
