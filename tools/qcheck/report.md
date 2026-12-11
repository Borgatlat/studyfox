# Question check report

`node tools/qcheck/run.mjs `. 14 templates, each checked as its gold version plus 40 remixes.
Copying was checked against the private reference questions (only percentages are shown here).

**All 14 pass.**

| Template | Concept | Gold | Remixes ok | Different remixes | Answer positions | Overlap with reference |
|---|---|---|---|---|---|---|
| em-gold-1 | Charged pendulum in a uniform field | ok | 40/40 | 37 | 4 | phrases 2%, words 26% |
| em-gold-2 | Grounding a conductor vs an insulator | ok | 40/40 | 39 | 4 | phrases 2%, words 27% |
| em-gold-3 | Signs of potential energy and work | ok | 40/40 | 27 | 4 | phrases 5%, words 18% |
| em-gold-4 | Net Coulomb force from perpendicular forces | ok | 40/40 | 40 | 2 | phrases 0%, words 12% |
| em-gold-5 | Potential from two charges at different distances | ok | 40/40 | 19 | 3 | phrases 2%, words 23% |
| em-gold-6 | Dielectric with the battery disconnected | ok | 40/40 | 20 | 2 | phrases 8%, words 16% |
| em-u8-zero-point | Where the field from two charges is zero | ok | 40/40 | 36 | 4 | not checked |
| em-u8-triangle | Net force on a corner of an equilateral triangle | ok | 40/40 | 12 | 2 | not checked |
| em-u8-attract-proof | What a push or a pull proves about charge | ok | 40/40 | 28 | 4 | not checked |
| em-u8-square | Direction of the net force on a corner of a square | ok | 40/40 | 40 | 5 | not checked |
| em-u8-hanging | Thread tension with a charge below | ok | 40/40 | 29 | 4 | not checked |
| em-u8-arc-direction | Field direction at the center of a charged arc | ok | 40/40 | 39 | 4 | not checked |
| em-u8-two-arcs | Comparing the fields of two charged arcs | ok | 40/40 | 8 | 2 | not checked |
| em-u8-lines-strong | Reading field strength from field lines | ok | 40/40 | 31 | 5 | not checked |

What is checked: 4–5 different choices; solve() matches only the marked answer; every wrong choice equals what its
mistake gives (traps()); a reason and "Explain more" on every choice; a known mistake on every wrong choice; at least
3 steps, each standing alone, with a figure on all but one; 2+ common mistakes; the clarity rules (big idea, kid
version, plain titles and one-liners, short sentences, every hard word explained); a figure whose labels all appear
in the stem; under 15% shared phrases and 35% shared words with the reference, and not the reference's numbers.
