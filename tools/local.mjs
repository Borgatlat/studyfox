// Run StudyFox on this computer, with the AI tutor:  node tools/local.mjs [port]   (default 8081)
// The OpenAI key is read from the file .env (or key.txt) next to index.html (OPENAI_API_KEY=...). It stays in this program: it is never
// sent to the browser, printed or served as a file. They are read again when they change, so there's no need to restart.
// Git ignores both files, and tools/pack.mjs leaves them out of the copy for friends.
// Only this computer can open the site. Without a key everything works, and the tutor shows its sample answer.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync, statSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.vtt': 'text/vtt; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.pdf': 'application/pdf' };
// Only website files are served. Everything else in the folder (key.txt, .git, backups, server code) is refused.
const OPEN = new Set(['js', 'css', 'assets', 'studyfox-icons', 'build', 'ap', 'sat-act', 'courses', 'flashcards', 'sitemap', 'index.html', 'app-auth.html', 'verified.html', 'favicon.ico', 'robots.txt', 'sitemap.xml']);

/** The file for a web path, or null when it isn't a website file. */
export function fileFor(path, root = ROOT) {
  let p;
  try { p = decodeURIComponent(path.split(/[?#]/)[0]); } catch { return null; }
  const parts = p.split(/[\\/]+/).filter(Boolean);
  if (!parts.length) return join(root, 'index.html');
  if (!OPEN.has(parts[0]) || parts.some((x) => x.startsWith('.') || /[:\0]/.test(x))) return null;
  const f = resolve(root, ...parts);
  return f.startsWith(root + sep) ? f : null;
}

const KEYS = ['OPENAI_API_KEY', 'OPENAI_MODEL', 'FOX_DAILY_LIMIT', 'FOX_IP_LIMIT', 'FOX_GLOBAL_LIMIT'];
/** .env or key.txt as { NAME: value }. A key pasted on its own line, without the name, works too. */
export function readKeyFile(text) {
  const env = parseEnv(text.replace(/^\uFEFF/, ''));
  if (!env.OPENAI_API_KEY?.trim()) env.OPENAI_API_KEY = text.match(/^\s*(sk-\S+)\s*$/m)?.[1] || '';
  return env;
}
let seen = '';
function loadKey() {
  // .env is the usual place; key.txt is the easy-to-find one in the copy for friends. .env wins if both have a key.
  const files = ['.env', 'key.txt'].map((f) => join(ROOT, f));
  const now = files.map((f) => { try { return statSync(f).mtimeMs; } catch { return 0; } }).join();
  if (now === seen) return;
  seen = now;
  const envs = files.map((f) => { try { return readKeyFile(readFileSync(f, 'utf8')); } catch { return {}; } });
  const env = envs.find((e) => e.OPENAI_API_KEY?.trim()) || {};
  for (const k of KEYS) { const v = (env[k] || '').trim(); if (v) process.env[k] = v; else delete process.env[k]; }
}

// Counts questions in memory, in the shape netlify/lib/limits.mjs expects from Netlify Blobs.
export function memoryStore() {
  const m = new Map();
  let n = 0;
  return {
    async getWithMetadata(k) { const v = m.get(k); return v ? { data: v.data, etag: v.etag, metadata: {} } : null; },
    async get(k) { return m.get(k)?.data ?? null; },
    async set(k, data, o = {}) {
      const v = m.get(k);
      if ((o.onlyIfNew && v) || (o.onlyIfMatch && v?.etag !== o.onlyIfMatch)) return { modified: false };
      const etag = `"${++n}"`;
      m.set(k, { data, etag });
      return { modified: true, etag };
    },
    async delete(k) { m.delete(k); },
  };
}

// What went wrong at OpenAI, in words the person who added the key can act on.
const WHY = {
  401: 'OpenAI didn’t accept the key. Check that the whole key is in your .env file (or key.txt).',
  403: 'OpenAI said this key isn’t allowed to do that. Check the key’s permissions in your OpenAI account.',
  404: 'This OpenAI account can’t use the tutor’s AI model. Put a model you can use in .env (or key.txt), as OPENAI_MODEL=...',
  429: 'OpenAI says the account is out of credit or is asking too fast. Check your billing in OpenAI.',
};

const usage = memoryStore();
async function tutor(req, res, port) {
  const send = (status, body) => { res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(body); };
  // Another website open in the browser must not be able to spend the key.
  const origin = req.headers.origin;
  if (origin && ![`http://localhost:${port}`, `http://127.0.0.1:${port}`].includes(origin)) return send(403, '{"error":"Not allowed."}');
  loadKey();
  if (!process.env.OPENAI_API_KEY) return send(404, '{"error":"No key yet."}'); // the page falls back to its sample answer
  let body = '';
  for await (const c of req) { body += c; if (body.length > 400000) return send(413, '{"error":"That message is too long."}'); }
  let status = 0;
  const watch = async (...a) => { const r = await fetch(...a); status = r.status; return r; };
  const { handle } = await import('../netlify/functions/fox.mjs');
  const r = await handle(new Request(`http://localhost:${port}/api/fox`, { method: req.method, headers: { 'content-type': 'application/json', 'x-fox-id': String(req.headers['x-fox-id'] || '') }, body: req.method === 'POST' ? body : undefined }), { ip: 'local' }, { store: usage, fetch: watch });
  const out = await r.text();
  if (r.status === 502 && WHY[status]) return send(502, JSON.stringify({ ...JSON.parse(out), error: WHY[status] }));
  send(r.status, out);
}

async function page(req, res) {
  const f = fileFor(req.url);
  try {
    if (!f) throw 0;
    const s = await stat(f), file = s.isDirectory() ? join(f, 'index.html') : f;
    const data = await readFile(file), head = { 'content-type': TYPES[extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store', 'accept-ranges': 'bytes' };
    const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || ''); // videos ask for pieces
    if (m && +m[1] < data.length) {
      const a = +m[1], b = Math.min(m[2] ? +m[2] : data.length - 1, data.length - 1);
      res.writeHead(206, { ...head, 'content-range': `bytes ${a}-${b}/${data.length}`, 'content-length': b - a + 1 });
      return res.end(data.subarray(a, b + 1));
    }
    res.writeHead(200, { ...head, 'content-length': data.length });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('Not found'); }
}

export function serve(port) {
  return createServer(async (req, res) => {
    // Only names for this computer, so a web address that points here can't reach the site.
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || '')) { res.writeHead(403); return res.end(); }
    try {
      if (/^\/api\/fox(\?|$)/.test(req.url)) return await tutor(req, res, port);
      await page(req, res);
    } catch (e) { console.error(e?.message || e); if (!res.headersSent) res.writeHead(500, { 'content-type': 'application/json' }); res.end('{"error":"Something went wrong. Try again."}'); }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = +process.argv[2] || 8081;
  serve(port).on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `Port ${port} is busy. StudyFox may already be open: http://localhost:${port}` : e.message); process.exit(1); })
    .listen(port, '127.0.0.1', () => { loadKey(); console.log(`StudyFox is running: http://localhost:${port}\nAI tutor: ${process.env.OPENAI_API_KEY ? 'key found' : 'no key yet (paste one into .env or key.txt)'}\nClose this window to stop.`); });
}
