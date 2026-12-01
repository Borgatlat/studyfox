// TeX -> SVG with MathJax (the same TeX font look as Desmos), for the Manim videos. No LaTeX install needed.
//   node tex2svg.mjs <out.svg> <tex>
import { writeFileSync } from 'node:fs';
import { mathjax } from 'mathjax-full/js/mathjax.js';
import { TeX } from 'mathjax-full/js/input/tex.js';
import { SVG } from 'mathjax-full/js/output/svg.js';
import { liteAdaptor } from 'mathjax-full/js/adaptors/liteAdaptor.js';
import { RegisterHTMLHandler } from 'mathjax-full/js/handlers/html.js';
import { AllPackages } from 'mathjax-full/js/input/tex/AllPackages.js';

const [out, tex] = process.argv.slice(2);
const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
const doc = mathjax.document('', { InputJax: new TeX({ packages: AllPackages }), OutputJax: new SVG({ fontCache: 'none' }) });
const node = doc.convert(tex, { display: false });
let svg = adaptor.innerHTML(node);
// Plain paths in black so Manim can recolor them; drop the error/marker attributes Manim doesn't need.
svg = svg.replace(/currentColor/g, '#000000').replace(/ data-[a-z-]+="[^"]*"/g, '');
writeFileSync(out, svg);
