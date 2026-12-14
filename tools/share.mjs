// Make a copy of StudyFox to put online for friends to try:  npm run share   ->  ../StudyFox-link
// Double-click "Put StudyFox online.cmd" in that folder to put it on Netlify and get a link (tools/put-online.mjs).
// It is locked to test mode: accounts and progress stay in each friend's browser, and the address and key of the real
// database are taken out, so it can't reach real student data. The fox runs as a Netlify Function with low daily limits. The
// OpenAI key is never in this folder: the person putting it online pastes it, and it's kept in Netlify's private settings.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url))), dir = resolve(ROOT, '..', 'StudyFox-link');
const COPY = ['index.html', 'favicon.ico', 'LICENSE', 'js', 'css', 'assets', 'studyfox-icons', 'courses', 'ap', 'sat-act', 'flashcards'];
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

// .netlify only remembers which Netlify site this folder belongs to, so an update keeps the same link.
const site = join(dir, '.netlify/state.json'), siteId = existsSync(site) ? readFileSync(site, 'utf8') : '';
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
swap('js/fox/api.js', [[/_Sample answer:[^']*_/, '_Sample answer: your fox isn’t switched on in this test version._']]);
swap('js/views/mock-exam.js', [['shown on localhost', 'shown in this test version'], ['nothing was sent from localhost', 'nothing was sent']]);
swap('js/views/mock.js', [['Sample on localhost.', 'Sample in this test version.']]);
const NOTICE = '<p style="margin:0;padding:8px 16px;background:#111613;color:#fff;font:500 14px/1.45 system-ui,sans-serif;text-align:center">Test version. Your progress stays in this browser, and the student numbers are samples. No account needed.</p>';
swap('index.html', [[/<head>/, '<head>\n  <meta name="robots" content="noindex">'], [/(<body[^>]*>)/, `$1\n  ${NOTICE}`]]);
swap('js/app.js', [['document.body.innerHTML = `<header', `document.body.innerHTML = \`${NOTICE}<header`]]); // the app redraws the page
// Google, Apple and Microsoft sign-in need the real accounts, so the copy only has email.
swap('js/views/account.js', [[/<div class="au-sso">\$\{PROVIDERS[^\n]*\n\s*<div class="au-or">[^\n]*\n/, '<div style="height:20px"></div>\n'], ['It saves your progress, your streak and your review set. Free, no ads.', 'This is a test version: use a made-up email and password. It stays in this browser.']]);

// No accounts in this copy: every page opens right away, and progress is kept in the browser as a guest.
swap('js/app.js', [['if (!store.user() && !PUBLIC.includes(path)) {', "if (['/login', '/signup', '/welcome'].includes(path)) { location.replace('#/dashboard'); return; }\n  if (false) {"]]);
swap('js/ui/shell.js', [['<a class="sfh-login" href="#/login">Log in</a>', '<a class="sfh-login" href="#/finals">Finals</a>'], ["goBtn('Sign up free', { href: '#/signup' })", "goBtn('My home', { href: '#/dashboard' })"], ['<a href="#/login">Log in</a>', '<a href="#/dashboard">My home</a><a href="#/finals">Finals study planner</a><a href="#/practice-test">Practice tests</a><a href="#/progress">Your progress</a><a href="#/settings">Settings</a>']]);
swap('js/views/home.js', [['<a href="#/signup" class="sf-join', '<a href="#/dashboard" class="sf-join'], [/signedIn \? '#\/practice' : '#\/signup'/g, "'#/practice'"], ['Free account. Sign up with <b class="sf-b">Google, Apple, or Microsoft</b>.', 'Free. <b class="sf-b">No account needed.</b>'],
  [/\['Do I need an account\?', '[^\n]*'\],/, "['Do I need an account?', 'No. Everything in this test version opens right away.'],"], [/\['Where is my data stored\?', '[^\n]*'\],/, "['Where is my data stored?', 'Only in this browser. If you clear your browser or switch devices, your progress starts over.'],"], ['Sign up to keep this and track every skill.', 'Keep practicing to track every skill.']]);
swap('js/views/qotd-card.js', [[/'<a class="btn primary" href="#\/login">Sign in to play<\/a>[^\n]*?<\/p>'/, "'<a class=\"btn primary\" href=\"#/practice\">Practice questions</a><p class=\"muted small\">The daily race isn’t part of this test version.</p>'"]]);
swap('js/views/classes.js', [['Sign in to join a class or study group.</p><a class="btn primary" href="#/login">Sign in</a>', 'Classes need a real account, so they aren’t part of this test version.</p><a class="btn primary" href="#/dashboard">My home</a>']]);
swap('index.html', [['href="#/login">Log in', 'href="#/finals">Finals'], ['href="#/signup">Sign up free', 'href="#/dashboard">My home'], ['href="#/signup">Start practicing', 'href="#/practice">Start practicing']]);

execFileSync(process.execPath, [join(ROOT, 'tools/build-web.mjs'), dir], { stdio: ['ignore', 'ignore', 'inherit'] });
// The pages now run from build/. Only these source files are still loaded by address.
cpSync(join(dir, 'js/physics'), join(dir, 'keep-js'), { recursive: true }); cpSync(join(dir, 'css/seo.css'), join(dir, 'keep.css'));
rmSync(join(dir, 'js'), { recursive: true }); rmSync(join(dir, 'css'), { recursive: true });
cpSync(join(dir, 'keep-js'), join(dir, 'js/physics'), { recursive: true }); cpSync(join(dir, 'keep.css'), join(dir, 'css/seo.css'));
rmSync(join(dir, 'keep-js'), { recursive: true }); rmSync(join(dir, 'keep.css'));
writeFileSync(join(dir, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
writeFileSync(join(dir, '_headers'), `${readFileSync(join(ROOT, '_headers'), 'utf8').trimEnd()}\n/*\n  X-Robots-Tag: noindex\n`);

// Netlify Drop can leave out a folder named "build", and then the page shows with no styling or code. So it's "site" here.
renameSync(join(dir, 'build'), join(dir, 'site'));
for (const f of ['index.html', '_headers']) { const p = join(dir, f), s = readFileSync(p, 'utf8'); writeFileSync(p, s.replaceAll('"build/', '"site/').replaceAll('/build/*', '/site/*')); }
if (/\bbuild\//.test(readFileSync(join(dir, 'index.html'), 'utf8'))) throw new Error('index.html still points at build/');

// The fox's server part, in one file with everything it needs. Low limits, because every question costs money.
const FN = join(dir, 'netlify/functions'), LIB = join(dir, 'netlify/lib');
mkdirSync(FN, { recursive: true }); mkdirSync(LIB, { recursive: true });
await build({ entryPoints: [join(ROOT, 'netlify/functions/fox.mjs')], bundle: true, platform: 'node', format: 'esm', target: 'node20', outfile: join(LIB, 'fox.mjs'), logLevel: 'error', banner: { js: "import { createRequire as sfRequire } from 'node:module'; const require = sfRequire(import.meta.url);" } });
swap('netlify/lib/fox.mjs', [['FOX_DAILY_LIMIT || 20', 'FOX_DAILY_LIMIT || 15'], ['FOX_IP_LIMIT || 100', 'FOX_IP_LIMIT || 30'], ['FOX_GLOBAL_LIMIT || 3e3', 'FOX_GLOBAL_LIMIT || 60']]);
writeFileSync(join(FN, 'fox.mjs'), "import fox from '../lib/fox.mjs';\nexport default fox;\nexport const config = { path: '/api/fox' };\n");
writeFileSync(join(dir, 'netlify.toml'), '[build]\n  publish = "."\n[functions]\n  directory = "netlify/functions"\n');
cpSync(join(ROOT, 'tools/put-online.mjs'), join(dir, 'put-online.mjs'));
writeFileSync(join(dir, 'Put StudyFox online.cmd'), '@echo off\r\ncd /d "%~dp0"\r\nnode put-online.mjs\r\npause\r\n');

const files = walk(dir), bad = files.filter((p) => /[\\/]\.|key\.txt$/.test(p.slice(dir.length)) || (/\.(m?js|json|txt|html|css)$/.test(p) && /\bsk-[A-Za-z0-9_-]{20,}|service_role|sb_publishable_|xibimlvnjdkwayqmsmms/.test(readFileSync(p, 'utf8'))));
if (bad.length) { rmSync(dir, { recursive: true, force: true }); console.error(`Stopped: these files may hold a key or the real database's address:\n${bad.join('\n')}`); process.exit(1); }
if (siteId) { mkdirSync(join(dir, '.netlify')); writeFileSync(site, siteId); }
console.log(`Made ${dir} (${files.length} files, ${Math.round(files.reduce((n, p) => n + statSync(p).size, 0) / 1e6)} MB). Test mode only, with no keys in it.`);
