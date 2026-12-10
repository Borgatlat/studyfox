# E&M question style guide (Units 8–10)

What makes the AP-style questions the owner practiced hard, described in our own words so StudyFox can write original
questions with the same feel. The 32 reference questions are College Board's and live outside the repo
(`C:\Users\sborg\Downloads\em-reference\`). This file contains no text, numbers or figures from them.

## What the reference set covers

| Unit | Questions | Skills |
|---|---|---|
| 8: charges, fields | 11 | Coulomb vector sums (triangle, square, axes), zero-field points, field-line density, fields of arcs by symmetry, charged pendulum in a field, hanging sphere above a fixed charge |
| 9: potential | 13 | V superposition, V–x graphs and slopes, equipotential maps, U of 3- and 4-charge systems, signs of U and external work, energy conservation (released charges, accelerated particles) |
| 10: conductors, capacitors | 8 + charging | Grounding, induction, electroscopes, charge sharing by contact, conductor vs insulator, dielectrics with the battery removed, parallel-plate formulas |

## Patterns that make them hard

1. **Reasoning over plugging.** About two thirds need no numbers: signs, ratios, rankings, directions.
2. **Change one thing.** "If gravity is smaller / the charge doubles / the slab goes in, what changes?" Students must find the
   governing relation (tan θ = qE/mg, V = Σkq/r, C = κC₀) and scale it.
3. **Symmetry decides it.** Arcs, triangles, pyramids, squares: the answer comes from which components cancel.
4. **Process stories.** Charging questions describe a sequence (rod near, ground on, ground off, rod away). The order matters.
5. **System thinking.** Energy belongs to the system of charges; external work is not the field's work.
6. **Graphs as evidence.** Read E from the slope of V, not from V itself.

## Question formats (aim for this mix)

| Format | Share | Example shape |
|---|---|---|
| Symbolic answer | 20% | Choices like $\frac{kQ^2}{L}$ multiples, $\sqrt{2kqQ/(mr)}$ variants |
| Number with units | 15% | One perpendicular-vector or energy calculation |
| Ranking / comparison | 20% | $E_1 < E_2 < 2E_1$, $Q_1 = Q_3 > Q_2$ |
| Sign table | 10% | Two columns (for example U and W) with + / − rows |
| Claim and reason | 20% | "It becomes positive, because electrons leave through the ground wire" |
| Pick a picture | 15% | Direction arrows, which graph, which point |

Roughly 60% have a figure. Difficulty mix: 25% level 1, 50% level 2, 25% level 3.

## Trap list (each wrong choice should be one of these)

- Grounding always makes an object neutral.
- Insulators charge like conductors when grounded.
- Positive charges move in metals.
- Adding force or field magnitudes as scalars; using sin where cos is needed.
- Forgetting the square in $r^2$, or squaring in $V = kq/r$.
- Opposite charges' fields cancel between them (they add).
- Symmetry means the field is zero (only components cancel).
- V is zero wherever E is zero, or E is zero wherever V is zero.
- Ranking E by the value of V instead of its slope.
- Electrons move with the field / toward lower potential.
- Ignoring the sign of q in $\Delta U = q\Delta V$.
- Confusing external work with the field's work.
- Counting the wrong number of pairs in a system's U.
- Inverting a ratio (κ, C, scaling factors).
- Multiplying or adding scale factors instead of recomputing the sum.
- A heavier particle gets less kinetic energy from the same ΔV.

## Where the owner slipped (weight these)

Ratio reasoning with two changing quantities, conductor vs insulator grounding, and signs of external work.
Each gets extra practice and a gold twin.

## Clear first

Every explanation is written so a 10-year-old can follow the idea and an AP student can follow the math: a big idea in
one sentence, an "Explain it like I'm 10" version with an everyday comparison, plain step titles, a plain one-liner for
every choice, and every hard word explained twice (simply, then properly) from `tools/em-gold/concepts.mjs`.

## Twin rules

A twin keeps the skill, figure type, format, difficulty and trap. It changes the situation, every number, the wording
and the drawing, and may change which choice is right. Shared phrasing with its reference stays under 15% (3-word runs) and shared words under 35% (`tools/em-gold/check.mjs`).
