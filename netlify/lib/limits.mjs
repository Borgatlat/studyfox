// Daily question counters in Netlify Blobs. Each write only goes through if nobody changed the number since it was
// read, so questions sent at the same moment can't share one count.
// by can be more than one (mock exams count money this way). It's refused if the new total would pass the limit.
export async function change(store, key, by, limit = Infinity) {
  for (let tries = 0; tries < 12; tries++) {
    const cur = await store.getWithMetadata(key, { consistency: 'strong' });
    const n = +cur?.data || 0;
    if (by > 0 && n + by > limit) return { ok: false, n };
    const r = await store.set(key, String(Math.max(0, n + by)), cur ? { onlyIfMatch: cur.etag } : { onlyIfNew: true });
    if (r?.modified) return { ok: true, n: n + by };
    await new Promise((done) => setTimeout(done, 5 + Math.random() * 20 * (tries + 1)));
  }
  throw new Error(`counter ${key} is too busy`);
}

/** counters: [{ key, limit, name }]. Takes one from each, or none. Returns { ok, why, used, refund }. */
export async function take(store, counters) {
  const taken = [], used = {};
  const refund = async () => { for (const c of taken.splice(0)) await change(store, c.key, -1).catch((e) => console.error('refund', e.message)); };
  try {
    for (const c of counters) {
      const r = await change(store, c.key, 1, c.limit);
      if (!r.ok) { await refund(); return { ok: false, why: c.name, used, refund }; }
      taken.push(c); used[c.name] = r.n;
    }
  } catch (e) { await refund(); throw e; }
  return { ok: true, used, refund };
}
