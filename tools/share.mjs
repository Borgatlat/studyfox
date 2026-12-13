// Make a copy of StudyFox to put online for friends to try:  npm run share   ->  ../StudyFox-link
// Drag that folder onto https://app.netlify.com/drop to get a link.
// It is locked to test mode: accounts and progress stay in each friend's browser, and the address and key of the real
// database are taken out, so it can't reach real student data. No tutor server either: the fox gives sample answers.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url))), dir = resolve(ROOT, '..', 'StudyFox-link');
const COPY = ['index.html', 'favicon.ico', 'LICENSE', 'js', 'css', 'assets', 'studyfox-icons', 'courses', 'ap', 'sat-act', 'flashcards'];
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

rmSync(dir, { recursive: true, force: true }); // only ever this script's own output
mkdirSync(dir);
for (const f of COPY) if (existsSync(join(ROOT, f))) cpSync(join(ROOT, f), join(dir, f), { recursive: true });

// Change the copy, and stop if the text to change isn't there anymore.
function swap(file, pairs) {
  const p = join(dir, file); let s = readFileSync(p, 'utf8');
  for (const [a, b] of pairs) { const n = s.replace(a, b); if (n === s) throw new Error(`${file}: nothing matched ${a}`); s = n; }
  writeFileSync(p, s);
}
writeFileSync(join(dir, 'js/data/mode.js'), "export const DATA_MODE = 'mock';\n");
swap('js/config.js', [[/SUPABASE_URL = '[^']*'/, "SUPABASE_URL = ''"], [/SUPABASE_ANON_KEY = '[^']*'/, "SUPABASE_ANON_KEY = ''"]]);
swap('js/fox/api.js', [[/_Sample answer:[^']*_/, '_Sample answer: this is a test version, so your fox can’t give real answers here._']]);
swap('js/views/mock-exam.js', [['shown on localhost', 'shown in this test version'], ['nothing was sent from localhost', 'nothing was sent']]);
swap('js/views/mock.js', [['Sample on localhost.', 'Sample in this test version.']]);
const NOTICE = '<p style="margin:0;padding:8px 16px;background:#111613;color:#fff;font:500 14px/1.45 system-ui,sans-serif;text-align:center">Test version. Your progress stays in this browser, and the student numbers are samples. If you sign up, use a made-up email and password.</p>';
swap('index.html', [[/<head>/, '<head>\n  <meta name="robots" content="noindex">'], [/(<body[^>]*>)/, `$1\n  ${NOTICE}`]]);
swap('js/app.js', [['document.body.innerHTML = `<header', `document.body.innerHTML = \`${NOTICE}<header`]]); // the app redraws the page
// Google, Apple and Microsoft sign-in need the real accounts, so the copy only has email.
swap('js/views/account.js', [[/<div class="au-sso">\$\{PROVIDERS[^\n]*\n\s*<div class="au-or">[^\n]*\n/, '<div style="height:20px"></div>\n'], ['It saves your progress, your streak and your review set. Free, no ads.', 'This is a test version: use a made-up email and password. It stays in this browser.']]);

execFileSync(process.execPath, [join(ROOT, 'tools/build-web.mjs'), dir], { stdio: ['ignore', 'ignore', 'inherit'] });
// The pages now run from build/. Only these source files are still loaded by address.
cpSync(join(dir, 'js/physics'), join(dir, 'keep-js'), { recursive: true }); cpSync(join(dir, 'css/seo.css'), join(dir, 'keep.css'));
rmSync(join(dir, 'js'), { recursive: true }); rmSync(join(dir, 'css'), { recursive: true });
cpSync(join(dir, 'keep-js'), join(dir, 'js/physics'), { recursive: true }); cpSync(join(dir, 'keep.css'), join(dir, 'css/seo.css'));
rmSync(join(dir, 'keep-js'), { recursive: true }); rmSync(join(dir, 'keep.css'));
writeFileSync(join(dir, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
writeFileSync(join(dir, '_headers'), `${readFileSync(join(ROOT, '_headers'), 'utf8').trimEnd()}\n/*\n  X-Robots-Tag: noindex\n`);

const files = walk(dir), bad = files.filter((p) => /[\\/]\.|key\.txt$/.test(p.slice(dir.length)) || (/\.(m?js|json|txt|html|css)$/.test(p) && /\bsk-[A-Za-z0-9_-]{20,}|service_role|sb_publishable_|xibimlvnjdkwayqmsmms/.test(readFileSync(p, 'utf8'))));
if (bad.length) { rmSync(dir, { recursive: true, force: true }); console.error(`Stopped: these files may hold a key or the real database's address:\n${bad.join('\n')}`); process.exit(1); }
console.log(`Made ${dir} (${files.length} files, ${Math.round(files.reduce((n, p) => n + statSync(p).size, 0) / 1e6)} MB). Test mode only, with no keys in it.`);
