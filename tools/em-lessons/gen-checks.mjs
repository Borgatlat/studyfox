// Writes js/content/lessons/em-checks.js and mech-checks.js: the AP Physics C questions used as checks inside the lessons, as plain mcq blocks.
// Why a generated file: every page loads js/content/courses.js, and importing the whole question bank there would
// make every page heavier. Each check is a remix (new numbers) of a bank template, so it isn't the same question
// students meet first in practice.   Run: node tools/em-lessons/gen-checks.mjs   (tests/em.test.js checks it's current)
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { remix } from '../../js/content/em/templates.js';
import { TEMPLATES } from '../../js/content/em/all.js';
import { TEMPLATES as MECH_TEMPLATES } from '../../js/content/mech/all.js';
import { toBlock } from '../../js/content/em/similar.js';

// Template id -> remix seed. Grouped by lesson number in docs/courses/AP_PHYSICS_C_EM.md. (twin) = skill of a reference question.
const PICKS = {
  'em-u8-attract-proof': 7, 'em-l1-split': 7, 'em-u8-triangle': 7, // 1 (twins: attract-proof, triangle)
  'em-l2-field-ratio': 3, 'em-u8-lines-strong': 7, 'em-u8-zero-point': 3, 'em-l2-accel': 7, // 2 (twins: lines-strong, zero-point)
  'em-l3-total-charge': 7, 'em-u8-arc-direction': 3, 'em-l3-ring': 7, 'em-l3-gap': 3, // 3 (twin: arc-direction)
  'em-l4-flux-tilt': 3, 'em-l4-gauss-count': 3, 'em-l4-cube': 3, 'em-l4-changing-field': 3, // 4
  'em-l5-which': 3, 'em-l5-line': 3, 'em-l5-ball': 3, 'em-l5-sheets': 7, 'em-l5-density': 7, // 5
  'em-u9-sign-du': 3, 'em-u9-same-volt': 7, 'em-u9-vx-slope': 3, 'em-u9-speed': 3, 'em-u9-tetra-total': 3, 'em-l6-field-area': 3, // 6 (all twins but the last)
  'em-u9-dipole-points': 3, 'em-l7-ring': 7, 'em-l7-shell': 7, 'em-u9-equi-move': 7, 'em-l7-field-from-v': 3, // 7 (twins: dipole-points, equi-move)
  'em-l8-near-metal': 3, // 8
  'em-u10-share-rank': 7, 'em-u10-grounded-near': 7, 'em-gold-2': 3, 'em-u10-ground-order': 7, 'em-u10-electroscope': 7, // charging (all twins)
  'em-u10-plate-voltage': 3, 'em-l9-geometry': 7, 'em-l9-spherical': 7, 'em-l9-qv-graph': 7, 'em-l9-gap-energy': 3, // 9 (twin: plate-voltage)
  'em-gold-6': 7, 'em-l10-insert': 3, 'em-l10-mixed': 7, 'em-l10-series-voltage': 3, 'em-l10-partial-slab': 7, 'em-l10-energy-left': 3, // 10 (twin: gold-6)
};

// The same for AP Physics C: Mechanics (docs/courses/AP_PHYSICS_C_MECH.md).
const MECH_PICKS = {
  'mech-l1-derive': 3, 'mech-l1-signs': 7, 'mech-l1-turn': 3, 'mech-l1-area': 3, 'mech-l1-integrate': 3, 'mech-l1-two-times': 4, 'mech-l1-chute': 3, 'mech-l1-flatspot': 2, 'mech-l1-gap': 1, // 1
  'mech-l2-parts': 3, 'mech-l2-table': 3, 'mech-l2-top': 3, 'mech-l2-range': 3, 'mech-l2-river': 3, 'mech-l2-minus': 7, 'mech-l2-video': 1, 'mech-l2-jets': 1, 'mech-l2-drones': 4, 'mech-l2-ride': 2, // 2
  'mech-l3-rod': 2, 'mech-l3-third': 2, 'mech-l3-plate': 3, 'mech-l3-density': 3, 'mech-l3-walk': 2, // 3
  'mech-l4-diagram': 1, 'mech-l4-sign': 2, 'mech-l4-lift': 2, 'mech-l4-growing': 2, 'mech-l4-tug': 12, 'mech-l4-contact': 1, // 4
  'mech-l5-static': 2, 'mech-l5-ramp': 2, 'mech-l5-tray': 10, 'mech-l5-buckets': 2, 'mech-l5-table': 1, 'mech-l5-springs': 2, // 5
  'mech-l6-shuttle': 8, 'mech-l6-part': 1, 'mech-l6-graph': 1, 'mech-l6-coast': 2, // 6
  'mech-l7-swing': 2, 'mech-l7-wheel': 7, 'mech-l7-bend': 2, 'mech-l7-high': 2, 'mech-l7-orbit': 8, // 7
  'mech-l8-total': 2, 'mech-l8-slant': 2, 'mech-l8-signs': 7, 'mech-l8-more': 2, 'mech-l8-stop': 2, 'mech-l8-graph': 2, 'mech-l8-integral': 2, // 8
  'mech-l9-strap': 2, 'mech-l9-pads': 7, 'mech-l9-slope': 2, 'mech-l9-valley': 2, 'mech-l9-points': 7, 'mech-l9-raise': 2, // 9
  'mech-l10-throw': 7, 'mech-l10-friction': 2, 'mech-l10-spring': 2, 'mech-l10-loop': 2, 'mech-l10-power': 2, 'mech-l10-cruise': 2, 'mech-l10-steady': 2, // 10
  'mech-l11-center': 3, 'mech-l11-energy': 2, 'mech-l11-triangle': 3, 'mech-l11-compare': 3, 'mech-l11-integral': 3, 'mech-l11-slope': 3, 'mech-l11-bounce': 2, 'mech-l11-slant': 2, 'mech-l11-landing': 2, // 11
  'mech-l12-apart': 3, 'mech-l12-right': 8, 'mech-l12-kind': 2, 'mech-l12-stick': 3, 'mech-l12-angle': 3, 'mech-l12-replace': 8, 'mech-l12-carts': 8, 'mech-l12-graphs': 3, 'mech-l12-slide': 3, // 12
  'mech-l13-rest': 3, 'mech-l13-theta': 2, 'mech-l13-average': 3, 'mech-l13-grow': 2, 'mech-l13-graphs': 2, 'mech-l13-belt': 3, 'mech-l13-wheels': 2, 'mech-l13-roll': 2, 'mech-l13-arrow': 2, // 13
  'mech-l14-net': 3, 'mech-l14-rank': 2, 'mech-l14-length': 3, 'mech-l14-shift': 2, 'mech-l14-spokes': 3, 'mech-l14-integral': 2, // 14
  'mech-l15-seesaw': 2, 'mech-l15-cord': 3, 'mech-l15-wedge': 3, // 15
  'mech-l16-pull': 2, 'mech-l16-one': 2, 'mech-l16-tensions': 2, 'mech-l16-table': 2, 'mech-l16-cut': 3, 'mech-l16-friction': 2, // 16
  'mech-l17-spin': 2, 'mech-l17-graph': 2, 'mech-l17-stop': 2, 'mech-l17-motor': 2, 'mech-l17-drop': 3, 'mech-l17-swing': 2, // 17
  'mech-l18-line': 2, 'mech-l18-push': 2, 'mech-l18-skater': 2, 'mech-l18-star': 2, 'mech-l18-drop': 2, 'mech-l18-rodhit': 3, 'mech-l18-kept': 2, // 18
  'mech-l19-ramp': 2, 'mech-l19-race': 2, 'mech-l19-speed': 2, 'mech-l19-accel': 2, 'mech-l19-friction': 2, 'mech-l19-slip': 2, // 19
  'mech-l20-energy': 2, 'mech-l20-table': 2, 'mech-l20-ellipse': 2, 'mech-l20-escape': 2, // 20
  'mech-l21-three': 3, 'mech-l21-area': 2, 'mech-l21-slope': 3, 'mech-l21-spring': 2, 'mech-l21-kx': 2, 'mech-l21-power': 2, 'mech-l21-most': 2, // 21
};

// The Mechanics file keeps the question, the choices with their reasons, and the seed. The lesson page puts the full explanation
// back from the question bank (fullBlocks in js/content/em/similar.js), so every other page stays light.
const lightBlock = ({ steps, check, see, mistakes, more, concepts, idea, simple, ...b }, seed) => ({ ...b, seed, choices: b.choices.map(({ more, ...c }) => c) });

export function checksSource(picks = PICKS, templates = TEMPLATES, name = 'EM_CHECKS', dir = 'em', light = false) {
  const out = Object.entries(picks).map(([id, seed]) => {
    const t = templates.find((x) => x.id === id);
    if (!t) throw new Error(`No template ${id}`);
    return `  '${id}': ${JSON.stringify(light ? lightBlock(toBlock(remix(t, seed)), seed) : toBlock(remix(t, seed)))},`;
  });
  return `// Generated by tools/em-lessons/gen-checks.mjs from js/content/${dir}/. Don't edit by hand; change the template and rerun.\nexport const ${name} = {\n${out.join('\n')}\n};\n`;
}

export const mechChecksSource = () => checksSource(MECH_PICKS, MECH_TEMPLATES, 'MECH_CHECKS', 'mech', true);

const FILE = new URL('../../js/content/lessons/em-checks.js', import.meta.url);
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  writeFileSync(FILE, checksSource());
  writeFileSync(new URL('../../js/content/lessons/mech-checks.js', import.meta.url), mechChecksSource());
  console.log(`Wrote ${Object.keys(PICKS).length} checks to js/content/lessons/em-checks.js and ${Object.keys(MECH_PICKS).length} to mech-checks.js`);
}
