// Puts this folder on Netlify and gives you a link. Started by "Put StudyFox online.cmd" in the folder npm run share makes.
// Everything that signs in or asks for a name is Netlify's own tool. Your OpenAI key goes only to your Netlify site's private
// settings: it isn't saved in this folder and never reaches the people you send the link to.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';

// On Windows computers with an ARM chip, Netlify's check for Go and Rust programs crashes Node with no message. The fox is
// plain JavaScript, so that check (@netlify/binary-info) is replaced by one that always says "not one of those".
const js = (code) => `data:text/javascript,${encodeURIComponent(code).replace(/'/g, '%27')}`;
const noCheck = js('export const detect=()=>{throw new Error("not a binary")};export const Runtime={},Arch={},Platform={};export default{detect,Runtime,Arch,Platform};');
const hook = js(`export const resolve=(s,c,n)=>s==="@netlify/binary-info"?{url:${JSON.stringify(noCheck)},shortCircuit:true}:n(s,c);`);
const fix = process.platform === 'win32' && process.arch === 'arm64' ? { NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --import=${js(`import{register}from"node:module";register(${JSON.stringify(hook)});`)}`.trim() } : {};
const cli = (args, quiet) => spawnSync(`npx --yes netlify-cli ${args}`, { shell: true, env: { ...process.env, ...fix }, stdio: quiet ? ['inherit', 'ignore', 'inherit'] : 'inherit' }).status === 0;
const ask = async (q) => { const r = createInterface({ input: process.stdin, output: process.stdout }), a = (await r.question(q)).trim(); r.close(); return a; };
const stop = (m) => { console.log(`\n${m}`); process.exit(1); };
const first = !existsSync('.netlify/state.json');

console.log('\nPutting StudyFox online. The first time takes a few minutes.\n\nStep 1 of 4: sign in to Netlify. Your browser may open.');
if (!cli('login')) stop('Sign-in didn’t finish. Open this again to retry.');
console.log('\nStep 2 of 4: your site.');
if (first) {
  const old = await ask('Already have a StudyFox link from Netlify? Paste it and press Enter to keep it. Or just press Enter to make a new one: ');
  const name = old.replace(/^https?:\/\//, '').split(/[/?#]/)[0].replace(/\.netlify\.app$/, '').split('--').pop().toLowerCase();
  if (old && !/^[a-z0-9][a-z0-9-]{0,62}$/.test(name)) stop('That doesn’t look like a link ending in .netlify.app. Open this again to retry.');
  if (old && !cli(`link --name ${name}`)) stop('That site wasn’t found in the Netlify account you signed in with. Open this again to retry.');
  if (!old && !cli('sites:create')) stop('The site wasn’t made. Open this again to retry.');
  if (!existsSync('.netlify/state.json')) stop('This folder isn’t connected to your site. Open this again to retry.');
}
if (!first) console.log('Using the same site as last time, so your link stays the same.');
console.log('\nStep 3 of 4: your OpenAI key, so the fox can answer.');
const key = await ask(`Paste the key and press Enter. Or just press Enter to ${first ? 'go on without it' : 'keep the one you have'}: `);
if (key) {
  if (!/^sk-[A-Za-z0-9_-]{20,}$/.test(key)) stop('That doesn’t look like an OpenAI key (they start with sk-). Open this again to retry.');
  if (!cli(`env:set OPENAI_API_KEY ${key}`, true)) stop('Netlify didn’t save the key. Open this again to retry.');
  console.log('Saved in your Netlify settings.');
}
console.log('\nStep 4 of 4: uploading.');
if (!cli('deploy --prod --dir . --functions netlify/functions')) stop('The upload didn’t finish. Open this again to retry.');
console.log('\nDone. Your link is the one above that ends in .netlify.app. Open it and ask the fox one question before you send it.');
