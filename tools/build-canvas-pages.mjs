// Copies canvas "Design" pages that are built from templates (not on the physics engine) into the site, for
// js/ui/dc-runtime.js to render: js/canvas/<key>.js with the page's styles, template, default props and
// Component class. The canvas's own site header and footer are dropped; the site supplies them.
//
//   node tools/build-canvas-pages.mjs <folder with the canvas .dc.html files>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = process.argv[2];
if (!SRC) { console.error('Usage: node tools/build-canvas-pages.mjs <canvas project folder>'); process.exit(1); }

// key -> [canvas page, prop overrides]. The Ask StudyFox panel starts hidden: the AI tutor isn't built yet.
const PAGES = {
  collisions: ['CollisionLesson', { panel: 'Hidden', ask: 'Empty' }],
  rotation: ['RotationLesson', { panel: 'Hidden', ask: 'Empty', parts: 'Hidden' }],
  reading: ['ReadingCourse', {}],
};
// Page-specific fixes, applied to the template (html) and the Component code (code).
const FIX = {
  reading: {
    html: (h) => h
      // Canvas review notes.
      .replace(/\s*<span style="color: #8a6d1f">\[CHECK[^\]]*\]<\/span>/g, '')
      // The writing questions already have their own courses.
      .replace('The writing questions (transitions, notes, grammar) get their own section.', 'The writing questions have their own courses: <a href="#/learn/grammar">SAT Grammar Rules</a> and <a href="#/learn/sat-rw">SAT Reading and Writing</a>.')
      // A spot for each trap's video (filled by js/views/reading.js; data-keep keeps it across redraws).
      .replace('<div style="margin-top: 20px; display: flex; flex-wrap: wrap; gap: 14px">', '<div class="rd-vid" data-keep="{{trap.n}}"></div>\n<div style="margin-top: 20px; display: flex; flex-wrap: wrap; gap: 14px">'),
    // Keep only StudyFox's own examples. The EX set was "modeled closely" on official practice-test items.
    code: (c) => c.replace(/\n\s*\/\/ Examples modeled closely[\s\S]*?\n\s*TRAPS\.forEach\(function \(t\) \{ var e = EX\[t\.name\];[^\n]*/, ''),
  },
};
const LINKS = {
  PhysicsCourse: '#/physics', PhysicsCCourse: '#/physics-c', LessonProjectile: '#/physics/proj2d', LessonCircular: '#/physics/circular',
  LessonRolling: '#/physics/rolling', LessonTorqueC: '#/physics/torquec', LessonAngMomC: '#/physics/angmomc', LessonPlates: '#/physics/plates',
  CollisionLesson: '#/physics/collisions', RotationLesson: '#/physics/rotation', Lab: '#/lab', PhysicsLab: '#/lab', PhysicsSandbox: '#/lab',
  APHub: '#/ap', SATHub: '#/practice', ReadingCourse: '#/reading', PracticeQuestion: '#/practice', Courses: '#/learn', Flashcards: '#/flashcards', Home: '#/', Main: '#/', Settings: '#/settings',
};
const link = (s) => s.replace(/([A-Za-z0-9]+)\.dc\.html(#[\w-]+)?/g, (m, page, anchor) => (LINKS[page] || '#/physics') + (anchor === '#step' ? '?step' : ''));

// Remove every <sc-if value="{{flag}}"> block, including any <sc-if> nested inside it.
function dropIf(html, flag) {
  const open = `<sc-if value="{{${flag}}}"`;
  for (let i = html.indexOf(open); i >= 0; i = html.indexOf(open)) {
    let depth = 0, j = i;
    const re = /<sc-if\b|<\/sc-if>/g;
    re.lastIndex = i;
    for (let m; (m = re.exec(html));) {
      depth += m[0] === '</sc-if>' ? -1 : 1;
      if (depth === 0) { j = m.index + m[0].length; break; }
    }
    if (j === i) throw new Error(`unbalanced <sc-if> for ${flag}`);
    html = html.slice(0, i) + html.slice(j);
  }
  return html;
}

mkdirSync(join(ROOT, 'js/canvas'), { recursive: true });
for (const [key, [file, over]] of Object.entries(PAGES)) {
  const t = readFileSync(join(SRC, `${file}.dc.html`), 'utf8');
  const x = t.slice(t.indexOf('<x-dc>') + 6, t.indexOf('</x-dc>'));
  const helmet = x.slice(x.indexOf('<helmet>'), x.indexOf('</helmet>') + 9);
  const css = [...helmet.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n')
    .replace(/body\{[^}]*\}/g, '') // the site owns <body>
    .replace(/(^|\})\s*a\{color:[^}]*\}a:hover\{[^}]*\}/g, '$1'); // and link colors
  let html = x.replace(helmet, '');
  html = html.replace(/<header\b[\s\S]*?<\/header>/, ''); // the canvas's copy of the site header
  const fi = html.lastIndexOf('<footer');
  if (fi > 0) html = html.slice(0, fi) + html.slice(html.indexOf('</footer>', fi) + 9);
  // The Ask StudyFox panel is a mock of the AI tutor (canned answers, "18 of 20 questions left"). The tutor
  // isn't built and needs a paid AI service, so the button and the panel are left out until it is.
  for (const flag of ['panelClosed', 'panelOpen']) html = dropIf(html, flag);
  html = link(html).replace(/\n\s*\n/g, '\n').trim();
  if (FIX[key]?.html) html = FIX[key].html(html);
  const sm = t.match(/<script type="text\/x-dc"[^>]*data-props='([^']*)'[^>]*>([\s\S]*?)<\/script>/);
  if (!sm) throw new Error(`${file}: no component script`);
  const spec = JSON.parse(sm[1]);
  const props = Object.fromEntries(Object.entries(spec).filter(([k, v]) => k[0] !== '$' && v && 'default' in v).map(([k, v]) => [k, v.default]));
  Object.assign(props, over);
  let code = link(sm[2]).trim();
  if (FIX[key]?.code) code = FIX[key].code(code);
  writeFileSync(join(ROOT, `js/canvas/${key}.js`), `/* GENERATED by tools/build-canvas-pages.mjs from the redesign canvas (${file}.dc.html). Don't edit by hand. */
export const css = ${JSON.stringify(css)};
export const html = ${JSON.stringify(html)};
export const props = ${JSON.stringify(props)};
export function make(DCLogic) {
${code}
return Component;
}
`);
  console.log(`js/canvas/${key}.js`, Math.round((css.length + html.length + code.length) / 1024), 'KB');
}
