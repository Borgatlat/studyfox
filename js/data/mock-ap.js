// Sample AP questions for mock mode (localhost), so the AP pages can be built and checked without
// StudyFox's Supabase project. Live mode never reads this file. Original questions written for testing.
const q = (id, unit, concept, difficulty, stem, choices, answer, expl, choiceExpl) => ({ id, unit, concept, difficulty, stem, choices, answer, expl, choiceExpl });

export const MOCK_AP = {
  'ap-physics-1': [
    q(910001, 'Unit 2: Force and Translational Dynamics', 'Newton’s second law', 1, 'A net force of $30$ N acts on a $6$ kg cart. What is its acceleration?', ['$5$ m/s$^2$', '$0.2$ m/s$^2$', '$24$ m/s$^2$', '$180$ m/s$^2$'], 0, '$a = F/m = 30/6 = 5$ m/s$^2$.', ['', 'This divides mass by force.', 'This subtracts.', 'This multiplies.']),
    q(910002, 'Unit 4: Linear Momentum', 'Collisions', 2, 'A $3$ kg cart moving at $4$ m/s sticks to a $1$ kg cart at rest. What is their speed right after?', ['$3$ m/s', '$4$ m/s', '$2$ m/s', '$12$ m/s'], 0, 'Momentum is kept: $(3)(4) = (3+1)v$, so $v = 3$ m/s.', ['', 'The moving mass grew, so the speed has to drop.', 'This averages the two speeds.', 'This is the momentum, not the speed.']),
    q(910003, 'Unit 3: Work, Energy, and Power', 'Energy conservation', 2, 'A block slides from rest down a frictionless ramp $5$ m high. Use $g = 10$ m/s$^2$. How fast is it at the bottom?', ['$10$ m/s', '$50$ m/s', '$7.1$ m/s', '$100$ m/s'], 0, '$mgh = \\frac{1}{2}mv^2$, so $v = \\sqrt{2(10)(5)} = 10$ m/s.', ['', 'This is $gh$.', 'This leaves out the 2.', 'This is $v^2$.']),
  ],
  'ap-physics-c-mech': [
    q(911001, 'Unit 1: Kinematics', 'Derivatives', 1, 'An object’s position is $x(t) = 2t^3$ m. What is its velocity at $t = 2$ s?', ['$24$ m/s', '$16$ m/s', '$12$ m/s', '$48$ m/s'], 0, '$v = dx/dt = 6t^2 = 6(4) = 24$ m/s.', ['', 'This is the position.', 'This uses $6t$ instead of $6t^2$.', 'This forgets to square correctly.']),
    q(911002, 'Unit 5: Torque and Rotational Dynamics', 'Rotational inertia', 3, 'A uniform rod of mass $M$ and length $L$ turns about one end. What is its rotational inertia?', ['$\\frac{1}{3}ML^2$', '$\\frac{1}{12}ML^2$', '$\\frac{1}{2}ML^2$', '$ML^2$'], 0, 'From the center it is $\\frac{1}{12}ML^2$. Moving the axis $L/2$ to the end adds $M(L/2)^2$, which gives $\\frac{1}{3}ML^2$.', ['', 'This is about the center.', 'This is a disk about its center.', 'This puts all the mass at the far end.']),
  ],
  'ap-bio': [
    q(900001, 'Unit 2: Cell Structure and Function', 'Membranes', 1, 'Which part of the cell membrane lets small nonpolar molecules like oxygen pass straight through?',
      ['The phospholipid bilayer', 'Channel proteins', 'Carbohydrate chains', 'The cytoskeleton'], 0,
      'Oxygen is small and nonpolar, so it dissolves through the hydrophobic middle of the bilayer without help.',
      ['', 'Channels help ions and polar molecules. Oxygen doesn\'t need one.', 'These chains help cells recognize each other; they don\'t move molecules across.', 'The cytoskeleton gives the cell shape. It isn\'t part of the membrane\'s barrier.']),
    q(900002, 'Unit 2: Cell Structure and Function', 'Surface area', 2, 'A cell doubles its length, width and height. What happens to its surface-area-to-volume ratio?',
      ['It doubles', 'It stays the same', 'It is cut in half', 'It is cut to one eighth'], 2,
      'Surface area grows by $2^2 = 4$ and volume by $2^3 = 8$, so the ratio becomes $4/8 = 1/2$ of what it was.',
      ['Doubling the sides doesn\'t double the ratio. Area and volume grow at different rates.', 'This would be true only if area and volume grew by the same factor.', '', 'One eighth is how much the volume grew by, flipped. The area also grows, by 4.']),
    q(900003, 'Unit 3: Cellular Energetics', 'Enzymes', 2, 'Adding more substrate no longer speeds up an enzyme reaction. What is the best explanation?',
      ['The enzyme is denatured', 'Every active site is already in use', 'The substrate is an inhibitor', 'The reaction has reached equilibrium'], 1,
      'At high substrate levels the enzymes are saturated: every active site is busy, so extra substrate has to wait.',
      ['A denatured enzyme would make the rate drop, not level off.', '', 'Nothing in the question says the substrate blocks the enzyme.', 'Equilibrium is about forward and reverse rates, not about adding substrate.']),
    q(900004, 'Unit 3: Cellular Energetics', 'Respiration', 3, 'In cellular respiration, which stage makes the most ATP per glucose?',
      ['Glycolysis', 'Pyruvate oxidation', 'The Krebs cycle', 'Oxidative phosphorylation'], 3,
      'The electron transport chain and ATP synthase make about 26 to 28 ATP, far more than the other stages.',
      ['Glycolysis nets only 2 ATP.', 'This step makes no ATP directly; it makes NADH and CO$_2$.', 'The Krebs cycle makes 2 ATP per glucose, plus NADH and FADH$_2$.', '']),
  ],
  'ap-calc-bc': [
    q(900101, 'Unit 6: Integration', 'Antiderivatives', 1, 'What is $\\int 6x^2\\,dx$?', ['$2x^3 + C$', '$12x + C$', '$6x^3 + C$', '$3x^2 + C$'], 0,
      'Raise the power by one and divide by the new power: $6 \\cdot \\tfrac{x^3}{3} = 2x^3$.',
      ['', '$12x$ is the derivative, not the antiderivative.', 'You raised the power but forgot to divide by 3.', 'This halves the coefficient but keeps the same power.']),
    q(900102, 'Unit 10: Series', 'Geometric series', 2, 'What is the sum of $\\sum_{n=0}^{\\infty} \\left(\\tfrac{1}{3}\\right)^n$?', ['$\\tfrac{1}{3}$', '$\\tfrac{2}{3}$', '$\\tfrac{3}{2}$', 'It diverges'], 2,
      'A geometric series with $|r| < 1$ sums to $\\tfrac{a}{1 - r} = \\tfrac{1}{1 - 1/3} = \\tfrac{3}{2}$.',
      ['That is just the ratio, not the sum.', 'That is $1 - r$. Divide 1 by it.', '', 'It converges because $|r| = \\tfrac13 < 1$.']),
  ],
  apush: [
    q(900201, 'Period 3: 1754 to 1800', 'Articles of Confederation', 2, 'Which was a major weakness of the Articles of Confederation?',
      ['Congress could not collect taxes', 'The president had too much power', 'States could not print money', 'It created a strong national court'], 0,
      'Congress could only ask the states for money, so the national government was often broke.',
      ['', 'There was no president under the Articles.', 'States did print their own money, which caused problems.', 'There was no national court system under the Articles.']),
    q(900202, 'Period 4: 1800 to 1848', 'Market Revolution', 2, 'Which change most helped farmers in the Midwest sell crops in East Coast cities by the 1830s?',
      ['The cotton gin', 'The Erie Canal', 'The telegraph', 'The transcontinental railroad'], 1,
      'The Erie Canal (1825) cut the cost of shipping goods between the Great Lakes and New York City.',
      ['The cotton gin mattered for Southern cotton, not Midwestern grain.', '', 'The telegraph came in the 1840s and moved messages, not crops.', 'The transcontinental railroad wasn\'t finished until 1869.']),
  ],
};

/** Counts in the shape apCounts returns: { course_id: { unit: n } }. */
export function mockApCounts() {
  const out = {};
  for (const [cid, qs] of Object.entries(MOCK_AP)) for (const x of qs) (out[cid] ||= {})[x.unit] = (out[cid][x.unit] || 0) + 1;
  return out;
}
