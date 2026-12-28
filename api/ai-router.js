export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  let data = {};
  try { data = req.body || {}; } catch(e) {}
  const url = (data.url || '').trim();
  if (!/^https:\/\//i.test(url)) {
    res.status(400).json({ error: 'Invalid upstream URL' });
    return;
  }
  // Only the known AI-provider API hosts. This stops the endpoint being used as an open proxy against other sites.
  const ALLOWED = new Set(["api.anthropic.com","api.openai.com","api.x.ai","api.groq.com","api.deepseek.com","api.mistral.ai","api.cerebras.ai","api.moonshot.cn","api.minimax.chat","openrouter.ai","integrate.api.nvidia.com","generativelanguage.googleapis.com","dashscope.aliyuncs.com","open.bigmodel.cn","models.github.ai","api.cloudflare.com"]);
  let host;
  try { host = new URL(url).hostname.toLowerCase(); } catch(e) { res.status(400).json({ error: "Invalid upstream URL" }); return; }
  if (!ALLOWED.has(host)) { res.status(403).json({ error: "This provider host is not allowed" }); return; }
  try {
    const upstream = await fetch(url, {
      method: 'POST',
      headers: data.headers || {},
      body: typeof data.body === 'string' ? data.body : JSON.stringify(data.body || {}),
    });
    const text = await upstream.text();
    let json;
    try { json = JSON.parse(text); } catch(e) { json = { raw: text }; }
    res.status(upstream.status).json(json);
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
}
