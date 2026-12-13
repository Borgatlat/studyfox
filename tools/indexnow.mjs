// Tells Bing, Yandex, Seznam and Naver (IndexNow) that every StudyFox page changed, so they recrawl fast.
// Run AFTER a deploy that went live:  node tools/indexnow.mjs
// The URL list is written by "npm run seo". The key file /5b1f245f180fa0841b074161680aad36.txt must be deployed at the site root.
import { readFileSync } from 'node:fs';
const KEY = '5b1f245f180fa0841b074161680aad36';
const urlList = JSON.parse(readFileSync(new URL('./.indexnow-urls.json', import.meta.url)));
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: 'studyfox.org', key: KEY, keyLocation: `https://studyfox.org/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URLs`);
