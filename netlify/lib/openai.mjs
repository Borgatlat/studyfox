/**
 * One OpenAI Responses API call with a strict JSON answer. Nothing is stored for later on OpenAI's side (store: false).
 * Returns { value, usage } or { refusal: true, usage }, or throws. An error after the answer arrived has `usage` on it.
 */
export async function askJSON(doFetch, { model, input, name, schema, maxTokens, until }) {
  const r = await doFetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    signal: AbortSignal.timeout(Math.max(1000, until - Date.now())),
    headers: { authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ model, input, store: false, max_output_tokens: maxTokens, text: { format: { type: 'json_schema', name, schema, strict: true } } }),
  });
  if (!r.ok) throw Object.assign(new Error(`openai ${r.status}: ${(await r.text()).slice(0, 300)}`), { status: r.status });
  const data = await r.json(), usage = data.usage;
  const parts = (data.output || []).flatMap((o) => o.content || []);
  if (parts.some((p) => p.type === 'refusal')) return { refusal: true, usage };
  if (data.status === 'incomplete') throw Object.assign(new Error('answer was cut off'), { usage });
  try { return { value: JSON.parse(data.output_text || parts.find((p) => p.type === 'output_text')?.text || ''), usage }; } catch (e) { throw Object.assign(e, { usage }); }
}
