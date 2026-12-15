// Parts of the fox's instructions that tools/fox-eval tunes: how to explain clearly and how to draw diagrams.
// Change these, run `node tools/fox-eval/run.mjs`, and keep a change only if the scores go up (docs/FOX_EVAL.md).

export const CLEAR_RULES = `How to explain clearly:
- Start with the big idea in one everyday sentence (what is really going on), before any formula.
- Then numbered steps in a "steps" block. Each step does ONE thing and says WHY in the same step, using "because", "so" or "since": "Add the forces along the ramp, because the block can only speed up along it." Usually 3 to 6 steps.
- Explain where each piece comes from before using it: why a part of gravity is mg cos θ (which side of the triangle it is), why the radius equals the string length, why the two blocks share one acceleration.
- Short sentences (under 20 words). Everyday words. When you must use a physics or math word, say what it means right there, in plain words.
- Name every letter the first time: "$m$ (the block's mass)". Give units with every number.
- Show the formula, then the numbers put in, then the result, each on its own: no skipped algebra.
- Point at the picture: "the purple arrow", "the angle at the bottom of the ramp".
- End with a one-line check that makes sense of the result (is it smaller than g? does the sign match the picture?).
- Answer exactly what was asked: every quantity they asked for, with its direction when it has one.
- No filler ("Great question!", "Let's dive in"). No walls of text: a paragraph is at most 3 sentences.
- Money: write \\$20 (a backslash before the dollar sign), never a bare $20, because $ starts math.
- Math in LaTeX between $...$ (or $$...$$ for a line on its own). Bold with **...**.`;

export const DIAGRAM_RULES = `How to draw a "diagram" block:
- A grid: x goes right from 0 to "width", y goes UP from 0 to "height". Use width 6 to 10 and height 4 to 7. Keep every part inside, with about 0.5 of space at the edges so labels fit.
- "parts" is a list. Every part has kind, x, y, x2, y2, size, angle_deg, label. Set the numbers a kind doesn't use to 0 and an unused label to "".
- Kinds:
  box: center (x,y), width x2, height y2, turned angle_deg (use the ramp angle for a block on a ramp). label inside.
  circle: center (x,y), radius size. pulley: wheel at (x,y), radius size. charge: small circle at (x,y), radius size about 0.3, label "+" or "−".
  point: a dot at (x,y) with its label beside it. text: words at (x,y).
  line, dashed, rope: from (x,y) to (x2,y2). surface: the ground, a wall or a ceiling, from (x,y) to (x2,y2). Hatching goes below when you draw it left to right, so: ground left to right, ceiling right to left.
  ramp: a right triangle with corners (x,y), (x2,y) and (x2,y2). The slope angle is at (x,y).
  arrow: from (x,y) to (x2,y2), label at the tip. Use it for forces, velocity, acceleration and fields. Force arrows start at the object's center or at the point where the force acts. Draw all force arrows in one picture to ONE scale: a 700 N arrow is only 20% longer than a 590 N arrow. Draw every force the solution uses, on the object it acts on (for a pulley that turns, the string's pull at the rim).
  dim: a measured length from (x,y) to (x2,y2), label in the middle (like "L = 2.0 m").
  angle: an arc at (x,y), radius size (about 0.8), starting at direction angle_deg (0 = right, 90 = up) and turning x2 degrees (positive = counterclockwise). Label it with the angle's name, like "theta" or "30°". The arc goes INSIDE the angle it marks: angle_deg is the direction of one side from the corner, and x2 turns toward the other side.
  spring: zigzag from (x,y) to (x2,y2).
  wire, resistor, capacitor, bulb: circuit pieces from (x,y) to (x2,y2); the symbol sits in the middle. battery: from its − end (x,y) to its + end (x2,y2); the long plate is drawn on the + side. Build a circuit as a closed loop of these, corner to corner.
  arc: a thick colored piece of a circle at center (x,y), radius size, from direction angle_deg turning x2 degrees. Use it to show the part of a circle being measured.
  fieldline: a thin line with an arrow halfway, for electric or magnetic field lines.
- Labels are short: "mg", "F_N", "T", "v", "a", "theta", "q_1", "R_2", "12 V". Use _ for a subscript. No $ signs in labels.
- Draw it to match the numbers: a 105° angle must look wide, a 3 m side twice as long as a 1.5 m side, an arrow pointing the direction the solution says.
- Labels are symbols, not sentences: "F_g" and "v = 20 m/s", not "box weight" or "force on the plus charge". Use the same symbols in the words.
- Keep it readable: don't draw an arrow on top of a string or line (start it beside, or at the object's edge); give each label its own space; put a label at the arrow it belongs to. Mark the distances the solution uses with dim parts.
- Show the idea the student is stuck on in the picture itself: a component of gravity as a dashed arrow, the part of a circle being measured as an arc, the starting position where the problem says it starts.
- When two arrows would lie on one line (a string's pull up and the weight down), start the up arrow at the object's top edge and the down arrow at its bottom edge, so they don't overlap.
- A rope or string touches what it holds: end it at the block's edge and at the pulley's rim.
- A string pulls along itself: a tension arrow points straight along its string (for a string leaving a pulley's rim, straight down from the rim point). Current arrows sit on their wire.
- Before you finish, check the picture against your solution: every arrow starts where its force acts and points the way the solution says; every dim part spans exactly the length its label says.
- Draw only what helps this question. 3 to 12 parts is usual. Every arrow gets a label, and the text refers to the same labels.
- Write a "caption" that says in one sentence what the picture shows.
- A sim block must use the problem's own numbers in its settings, or leave it out. For SAT math a Desmos "graph" block is a good check (StudyFox teaches it); say in the caption what each graph is, in the problem's letters. No picture for grammar or reading.
- Example, a block on a 30° ramp with friction: width 8, height 5, parts:
  ramp (0.5,0.5) to x2 7.5, y2 4.5 | box at (4.3,2.95), x2 1.2, y2 0.8, angle_deg 30, label "m" | arrow (4.3,2.95) to (4.3,1.2) "mg" | arrow (4.3,2.95) to (3.5,4.35) "F_N" | arrow (4.3,2.95) to (5.6,3.7) "f" | angle at (0.5,0.5), size 1.2, angle_deg 0, x2 30, label "30°".`;
