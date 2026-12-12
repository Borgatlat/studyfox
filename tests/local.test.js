// tools/local.mjs (StudyFox on your own computer) and tools/pack.mjs (the copy for friends): the key never leaves.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { fileFor, memoryStore, readKeyFile, serve } from '../tools/local.mjs';
import { FILES, KEY_TXT } from '../tools/pack.mjs';
import { take } from '../netlify/lib/limits.mjs';

test('only website files can be opened', () => {
  for (const p of ['/', '/index.html', '/js/app.js', '/css/styles.css?v=1', '/assets/favicon.svg']) assert.ok(fileFor(p), p);
  for (const p of ['/key.txt', '/KEY.TXT', '/.env', '/.git/config', '/js/../key.txt', '/js/%2e%2e/key.txt', '/js/..%5ckey.txt', '/js/..%2f..%2fkey.txt', '/js/app.js::$DATA', '/netlify/functions/fox.mjs', '/supabase/x.sql', '/backups/x', '/package.json', '/%zz']) assert.equal(fileFor(p), null, p);
});
test('key.txt: with the name, on its own line, or empty', () => {
  assert.equal(readKeyFile(KEY_TXT).OPENAI_API_KEY, '');
  assert.equal(readKeyFile(KEY_TXT.replace('KEY=', 'KEY=abc123')).OPENAI_API_KEY, 'abc123');
  assert.equal(readKeyFile('\uFEFF' + KEY_TXT.replace('KEY=', 'KEY= "abc123" ')).OPENAI_API_KEY.trim(), 'abc123');
  assert.equal(readKeyFile(KEY_TXT + 'sk-test\r\n').OPENAI_API_KEY, 'sk-test');
});
test('counts questions and stops at the limit', async () => {
  const s = memoryStore(), one = () => take(s, [{ name: 'a', key: 'k', limit: 2 }]);
  assert.ok((await one()).ok); assert.ok((await one()).ok); assert.equal((await one()).ok, false);
});
test('the server refuses other websites and other names for this computer', async () => {
  const srv = serve(0); await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const { port } = srv.address();
  const ask = (path, headers, method = 'GET') => new Promise((done, no) => { const q = http.request({ host: '127.0.0.1', port, path, method, headers }, (r) => { r.resume(); done(r.statusCode); }); q.on('error', no); q.end(method === 'POST' ? '{}' : undefined); });
  assert.equal(await ask('/js/app.js', {}), 200);
  assert.equal(await ask('/key.txt', {}), 404);
  assert.equal(await ask('/', { host: 'evil.example' }), 403);
  assert.equal(await ask('/api/fox', { origin: 'https://evil.example' }, 'POST'), 403);
  srv.closeAllConnections(); srv.close();
});
test('Git ignores the key, and the copy for friends leaves it out', () => {
  assert.match(readFileSync(new URL('../.gitignore', import.meta.url), 'utf8'), /^key\.txt\r?$/m);
  assert.ok(!FILES.some((f) => /key|env|backup|supabase|^netlify$|^tools$/.test(f)));
});
