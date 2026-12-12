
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

## E&M lesson 9–10 questions (capacitors, dielectrics)
- `js/content/em/unit10-lessons.js` adds 10 original questions (not twins):
  - Lesson 9: plate area and gap, stored energy, pulling plates apart (battery connected or unhooked), field between charged plates, spherical capacitor.
  - Lesson 10: a mixed series/parallel circuit, voltage split in series, a slab filling half the gap or half the area, bound charge or field in a slab, sharing charge between two capacitors.
- New figure kinds: cap-circuit (series, parallel, mixed; with or without a battery) and shells; the plates figure can show a half slab (`part: 'gap' | 'area'`).
- New key idea: combining (series and parallel). New mistakes: no-half, energy-is-charge, one-plate, flat-plates, isolated-sphere, swap-rules, one-rule, equal-split, fills-all, bound-free.
- Where choices are sorted by size, wrong answers vary between versions so the right answer is not always in the same place.

## E&M lesson 1 and 7 questions, and math display fixes
- `js/content/em/lessons-1-7.js` adds 10 original questions (not twins):
  - Lesson 1: counting electrons, net force from charges in a line, speed of a charge circling another, splitting a fixed charge between two beads, a bead floating above another.
  - Lesson 7: potential on a ring's axis, potential beyond a rod's end, field from V(x), potential inside and outside a shell, equipotential circles.
- New figure kinds: line-charges, orbit, float, equi-circles. `ring` can draw the slanted distances (`slant`). A hollow `sphere-r` used to be invisible; fixed.
- New mistakes: electron-direction, lost-minus, shell-everywhere.
- Math fixes: KaTeX 0.16 cannot draw "·" inside `\text{}` (as in N·m²), so `texDots` in `js/util.js` moves it out, for the whole site. Also fixed broken fractions in em-u10-share-rank and stray `$` signs in em-l9-pull.
- `tools/qcheck` now fails unpaired `$` and LaTeX typed with a single backslash.
- Questions per lesson: 1: 11, 2: 5, 3: 4, 4: 3, 5: 3, 6: 9, 7: 9, 8: 7, 9: 6, 10: 6 (63 in all). The plan's goal is 8 to 12 new ones per lesson, so lessons 3, 4 and 5 are the thinnest.

## E&M lesson 3, 4 and 5 questions, second batch
- `js/content/em/lessons-3-5.js` adds 15 original questions (not twins):
  - Lesson 3: size of an arc's field, where a ring's field peaks, field beside the middle of a rod, total charge from a changing λ, a ring with a gap.
  - Lesson 4: net flux in a changing field, flux through a dome or cone, a bigger sphere, finding a hidden charge, a cube with the charge on its face, edge or corner.
  - Lesson 5: a long wire, a coaxial cable, charge in a ball with changing density, when Gauss's law gives the field, a thick charged layer.
- New figure kinds: rod-bisector, rod-density, gap-ring, flux-box, dome, line-cylinder, coax, ball-shell, slab-field. `cube` can place its charge on a face or an edge.
- `tools/qcheck` now matches a λ label in a figure to `\lambda` in the question.
- Questions per lesson: 1: 11, 2: 5, 3: 9, 4: 8, 5: 8, 6: 9, 7: 9, 8: 7, 9: 6, 10: 6 (78 in all).

## E&M lesson 2, 9 and 10 questions, second batch
- `js/content/em/lessons-2-9-10.js` adds 15 original questions (not twins):
  - Lesson 2: two fields at a right angle, an electron bending between plates, field halfway between two charges, stopping distance in a field, a charged drop floating.
  - Lesson 9: energy from a Q–V graph, energy when the gap changes, voltage between a wire and a tube, energy stored in a field, a metal block in the gap.
  - Lesson 10: energy left after sharing charge, what changes when a dielectric goes in, charge on one branch, most energy before a spark, two charged capacitors joined backward.
- New figure kinds: corner-charges, deflect, mid-charges, drop, qv-graph, cable-radii, metal-gap. `cap-circuit` can mark + and − on each plate (`marks`).
- Questions per lesson: 1: 11, 2: 10, 3: 9, 4: 8, 5: 8, 6: 9, 7: 9, 8: 7, 9: 11, 10: 11 (93 in all).

## E&M lesson 6 and 8 questions
- `js/content/em/lessons-6-8.js` adds 10 original questions (not twins), so every lesson now has both twins or earlier questions and new ones:
  - Lesson 6: closest approach to a fixed charge, work along a path with a detour, where the potential is zero, work to bring in a third charge, two free beads flying apart.
  - Lesson 8: charge split between joined spheres of different sizes, where the field is strongest, charge on metal with a cavity, field just outside metal, a charged sphere inside a shell (grounded or not).
- New figure kinds: approach, path-points, two-beads, wired-spheres, cavity, metal-surface, shell-ground.
- Fixed: `bar-compare` showed a "bead 1 / bead 2" legend even for single-part bars. It now shows only for stacked bars.
- Questions per lesson: 1: 11, 2: 10, 3: 9, 4: 8, 5: 8, 6: 14, 7: 9, 8: 12, 9: 11, 10: 11 (103 in all).
