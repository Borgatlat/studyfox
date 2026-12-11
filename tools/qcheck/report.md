# Question check report

`node tools/qcheck/run.mjs tools/qcheck/fixtures/broken.mjs`. 7 templates, each checked as its gold version plus 40 remixes.
Copying was checked against the private reference questions (only percentages are shown here).

**7 of 7 failed.**

| Template | Concept | Gold | Remixes ok | Different remixes | Answer positions | Overlap with reference |
|---|---|---|---|---|---|---|
| broken-wrong-key | Dielectric with the battery disconnected | FAIL | 0/40 | 20 | 2 | phrases 8%, words 16% |
| broken-trap-mismatch | Net Coulomb force from perpendicular forces | FAIL | 0/40 | 40 | 2 | phrases 0%, words 12% |
| broken-leans | Potential from two charges at different distances | FAIL | 0/40 | 19 | 3 | phrases 2%, words 23% |
| broken-no-figure | Charged pendulum in a uniform field | FAIL | 0/40 | 37 | 4 | phrases 2%, words 26% |
| broken-figure-labels | Grounding a conductor vs an insulator | FAIL | 0/40 | 39 | 4 | phrases 2%, words 27% |
| broken-unclear | Signs of potential energy and work | FAIL | 0/40 | 27 | 4 | phrases 5%, words 18% |
| broken-position | Grounding a conductor vs an insulator | FAIL | 0/40 | 39 | 4 | phrases 2%, words 27% |

What is checked: 4–5 different choices; solve() matches only the marked answer; every wrong choice equals what its
mistake gives (traps()); a reason and "Explain more" on every choice; a known mistake on every wrong choice; at least
3 steps, each standing alone, with a figure on all but one; 2+ common mistakes; the clarity rules (big idea, kid
version, plain titles and one-liners, short sentences, every hard word explained); a figure whose labels all appear
in the stem; under 15% shared phrases and 35% shared words with the reference, and not the reference's numbers.

## broken-wrong-key: problems

Gold version:
- solve() gives "$4$", matching choice(s) B; marked C
- choice B claims mistake null, which traps() does not compute
- choice B names no known mistake (null)
- the right choice has a mistake id

Remixes (40 failed; first 5):
- seed 1: solve() gives "$2$", matching choice(s) B; marked C; choice B claims mistake null, which traps() does not compute; choice B names no known mistake (null); the right choice has a mistake id
- seed 2: solve() gives "$3$", matching choice(s) B; marked C; choice B claims mistake null, which traps() does not compute; choice B names no known mistake (null); the right choice has a mistake id
- seed 3: solve() gives "$2$", matching choice(s) B; marked C; choice B claims mistake null, which traps() does not compute; choice B names no known mistake (null); the right choice has a mistake id
- seed 4: solve() gives "$3$", matching choice(s) B; marked C; choice B claims mistake null, which traps() does not compute; choice B names no known mistake (null); the right choice has a mistake id
- seed 5: solve() gives "$5$", matching choice(s) B; marked C; choice B claims mistake null, which traps() does not compute; choice B names no known mistake (null); the right choice has a mistake id

## broken-trap-mismatch: problems

Gold version:
- choice E is 3.596, but mistake scalar-add gives 2.3973333333333335

Remixes (40 failed; first 5):
- seed 1: choice E is 8.091, but mistake scalar-add gives 5.393999999999999
- seed 2: choice E is 1.6856249999999997, but mistake scalar-add gives 1.1237499999999998
- seed 3: choice E is 1.1986666666666665, but mistake scalar-add gives 0.7991111111111111
- seed 4: choice E is 1.2642187499999997, but mistake scalar-add gives 0.8428124999999999
- seed 5: choice E is 2.696999999999999, but mistake scalar-add gives 1.7979999999999996

## broken-leans: problems

Gold version:
- leans on another part: "As before"

Remixes (40 failed; first 5):
- seed 1: leans on another part: "As before"
- seed 2: leans on another part: "As before"
- seed 3: leans on another part: "As before"
- seed 4: leans on another part: "As before"
- seed 5: leans on another part: "As before"

## broken-no-figure: problems

Gold version:
- stem points to a figure but there is none

Remixes (40 failed; first 5):
- seed 1: stem points to a figure but there is none
- seed 2: stem points to a figure but there is none
- seed 3: stem points to a figure but there is none
- seed 4: stem points to a figure but there is none
- seed 5: stem points to a figure but there is none

## broken-figure-labels: problems

Gold version:
- figure label "A" is not in the question text
- figure label "B" is not in the question text

Remixes (40 failed; first 5):
- seed 1: figure label "A" is not in the question text; figure label "B" is not in the question text
- seed 2: figure label "A" is not in the question text; figure label "B" is not in the question text
- seed 3: figure label "A" is not in the question text; figure label "B" is not in the question text
- seed 4: figure label "A" is not in the question text; figure label "B" is not in the question text
- seed 5: figure label "A" is not in the question text; figure label "B" is not in the question text

## broken-unclear: problems

Gold version:
- big idea missing, has math, or is over 25 words
- kid version missing, too short, or has math

Remixes (40 failed; first 5):
- seed 1: big idea missing, has math, or is over 25 words; kid version missing, too short, or has math
- seed 2: big idea missing, has math, or is over 25 words; kid version missing, too short, or has math
- seed 3: big idea missing, has math, or is over 25 words; kid version missing, too short, or has math
- seed 4: big idea missing, has math, or is over 25 words; kid version missing, too short, or has math
- seed 5: big idea missing, has math, or is over 25 words; kid version missing, too short, or has math

## broken-position: problems

Gold version:
- points at a choice by position ("Only the first"), which breaks when choices are shuffled

Remixes (40 failed; first 5):
- seed 1: points at a choice by position ("Only the first"), which breaks when choices are shuffled
- seed 2: points at a choice by position ("Only the first"), which breaks when choices are shuffled
- seed 3: points at a choice by position ("Only the first"), which breaks when choices are shuffled
- seed 4: points at a choice by position ("Only the first"), which breaks when choices are shuffled
- seed 5: points at a choice by position ("Only the first"), which breaks when choices are shuffled
