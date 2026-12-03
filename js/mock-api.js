// Talks to netlify/functions/mock.mjs. On localhost there's no server, so it plays a short sample exam, clearly labeled.
import { DATA_MODE } from './data/mode.js';
import { db } from './cloud.js';

export const DEMO = DATA_MODE === 'mock';

/** Resolves to the answer, or throws Error(message for the student) with the server's details in .data and .status. */
export async function mockCall(body) {
  if (DEMO) return (await import('./mock-demo.js')).demoCall(body);
  const sb = await db(), token = (await sb?.auth.getSession())?.data?.session?.access_token;
  if (!token) throw new Error('Mock exams need a StudyFox account, so we can count your free exam. Sign out, then sign up or sign in again.');
  let r;
  try { r = await fetch('/api/mock', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify(body) }); } catch { throw new Error('You’re offline. Check your connection, then try again.'); }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(data.error || (r.status === 404 ? 'Mock exams aren’t available yet.' : 'Something went wrong. Try again in a minute.')), { data, status: r.status });
  return data;
}
