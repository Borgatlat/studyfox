// Make a copy of StudyFox to send to friends:  node tools/pack.mjs   ->  ../StudyFox-for-friends.zip
// The copy holds the website, the tutor and an empty key.txt. It never holds your key, the Git history, backups, or notes:
// only the files listed here go in, and the finished copy is searched for keys before it's zipped.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url))), OUT = resolve(ROOT, '..'), NAME = 'StudyFox-for-friends';
const dir = join(OUT, NAME), zip = join(OUT, `${NAME}.zip`);
export const FILES = ['index.html', 'favicon.ico', 'LICENSE', 'js', 'css', 'assets', 'studyfox-icons', 'courses', 'ap', 'sat-act', 'flashcards', 'netlify/functions/fox.mjs', 'netlify/lib/calc.mjs', 'netlify/lib/limits.mjs', 'netlify/lib/openai.mjs', 'tools/local.mjs'];
export const KEY_TXT = `# Paste your OpenAI key on the line below, right after the = sign, and save this file.
# Anyone who has this file can spend your OpenAI money, so never send it to anyone.
OPENAI_API_KEY=
`;
const README = `STUDYFOX
A test version. Your progress stays on your computer, and there's no need for a real account.

TO START
1. Install Node.js (the LTS version) from https://nodejs.org if you don't have it.
2. Windows: unzip this folder, then double-click "Start StudyFox".
   Mac: open Terminal, type  cd  and a space, drag this folder in, press Return. Then type  node tools/local.mjs  and press Return.
3. Open http://localhost:8081 in your browser. (On Windows it opens by itself.)
Keep the black window open while you use it. Close it to stop.

THE AI TUTOR (optional)
Everything else works without this. To get real answers from the fox, open key.txt, paste your own OpenAI key and save.
The key needs credit in your OpenAI account, and each question costs a little. Never send key.txt to anyone.
`;
const START = `@echo off\r\ncd /d "%~dp0"\r\nwhere node >nul 2>nul\r\nif errorlevel 1 (\r\n  echo StudyFox needs Node.js. Install the LTS version from https://nodejs.org, then open this again.\r\n  pause\r\n  exit /b\r\n)\r\nstart "" http://localhost:8081\r\nnode tools\\local.mjs\r\npause\r\n`;

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  // Only ever clears this script's own output.
  rmSync(dir, { recursive: true, force: true }); rmSync(zip, { force: true });
  mkdirSync(dir);
  for (const f of FILES) if (existsSync(join(ROOT, f))) cpSync(join(ROOT, f), join(dir, f), { recursive: true });
  writeFileSync(join(dir, 'package.json'), '{ "name": "studyfox", "private": true, "type": "module" }\n');
  writeFileSync(join(dir, 'key.txt'), KEY_TXT);
  writeFileSync(join(dir, 'READ ME FIRST.txt'), README.replace(/\n/g, '\r\n'));
  writeFileSync(join(dir, 'Start StudyFox.cmd'), START);
  const bad = walk(dir).filter((p) => /[\\/]\.(env|git)/.test(p) || (/\.(m?js|json|txt|html|css|md|cmd)$/.test(p) && /\bsk-[A-Za-z0-9_-]{20,}|service_role/.test(readFileSync(p, 'utf8'))));
  if (bad.length) { rmSync(dir, { recursive: true, force: true }); console.error(`Stopped: these files may hold a private key:\n${bad.join('\n')}`); process.exit(1); }
  execFileSync(process.platform === 'win32' ? `${process.env.SystemRoot}\\System32\\tar.exe` : 'zip', process.platform === 'win32' ? ['-a', '-cf', zip, '-C', OUT, NAME] : ['-qr', zip, NAME], { cwd: OUT });
  rmSync(dir, { recursive: true, force: true });
  console.log(`Made ${zip} (${Math.round(statSync(zip).size / 1e6)} MB). It has no key in it.`);
}
