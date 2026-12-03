// ALTERNATIVA. El servidor oficial es la función de Netlify netlify/functions/asistente.mjs (mismo patrón que el chat de DSDATA).
// Servidor intermedio de la IA de Conociendo (Cloudflare Workers, plan gratuito).
// La IA que conversa es Claude (API de Anthropic). Las claves quedan como secretos: ni la app móvil ni la web las llevan dentro.
// Atiende: conversación y extracción en JSON (Claude, /v1/messages) y embeddings (Gemini, solo para la pestaña Análisis).
//
// Publicarlo (una vez), desde movil/servidor:
//   npx wrangler login
//   npx wrangler secret put ANTHROPIC_API_KEY   (pega la clave de console.anthropic.com → API Keys)
//   npx wrangler secret put GEMINI_KEY          (opcional: solo para los embeddings de Análisis)
//   npx wrangler deploy
// Solo responde a las páginas de ORIGENES (abajo), para que nadie más gaste los créditos de la API.
// La dirección que entrega (https://yada-asistente.<tu-cuenta>.workers.dev) va en:
//   - movil/.env como EXPO_PUBLIC_ASISTENTE_URL
//   - app/config.js como ia.proxy (app web del sitio)

const CLAUDE_POR_DEFECTO = 'claude-opus-5-5';
const ORIGENES = ['https://danilo-ds7.github.io', 'http://localhost', 'http://127.0.0.1'];
const MODELO_POR_DEFECTO = 'gemini-flash-latest';
const EMB_POR_DEFECTO = 'gemini-embedding-001';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
const json = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const valido = (m, def) => (/^[a-z0-9.-]+$/i.test(m || '') ? m : def);

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (req.method !== 'POST') return new Response('Solo POST', { status: 405, headers: CORS });
    const origen = req.headers.get('Origin') || '';
    if (origen && !ORIGENES.some((o) => origen === o || origen.startsWith(o + ':'))) return json({ error: 'Origen no permitido' }, 403);
    let body;
    try {
      body = await req.json();
    } catch {
      return json({ error: 'JSON inválido' }, 400);
    }
    const base = 'https://generativelanguage.googleapis.com/v1beta/models/';
    const cab = { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY };

    if (body.tipo === 'embed') {
      const textos = Array.isArray(body.textos) ? body.textos.slice(0, 100).map((t) => String(t).slice(0, 6000)) : [];
      if (!textos.length) return json({ error: 'Sin textos' }, 400);
      const m = valido(body.modelo, EMB_POR_DEFECTO);
      const r = await fetch(`${base}${m}:batchEmbedContents`, { method: 'POST', headers: cab, body: JSON.stringify({ requests: textos.map((t) => ({ model: `models/${m}`, content: { parts: [{ text: t }] }, taskType: 'SEMANTIC_SIMILARITY' })) }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return json({ error: j.error?.message ?? 'Error de Gemini' }, r.status);
      return json({ vectores: (j.embeddings ?? []).map((e) => e.values) });
    }

    const { sistema = '', contents = [], modelo, json: comoJson } = body;
    if (!Array.isArray(contents) || contents.length === 0 || contents.length > 40) return json({ error: 'Conversación inválida' }, 400);

    // Claude (por defecto cuando existe ANTHROPIC_API_KEY)
    if (env.ANTHROPIC_API_KEY && !/^gemini/i.test(modelo || '')) {
      const messages = contents.map((c) => ({ role: c.role === 'model' ? 'assistant' : 'user', content: (c.parts ?? []).map((p) => p.text ?? '').join('').slice(0, 20000) || ' ' }));
      const system = String(sistema).slice(0, 40000) + (comoJson ? '\n\nResponde solo con un objeto JSON válido, sin texto antes ni después.' : '');
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: /^claude/i.test(modelo || '') ? valido(modelo, CLAUDE_POR_DEFECTO) : CLAUDE_POR_DEFECTO, max_tokens: 2000, temperature: comoJson ? 0.2 : 0.4, system, messages }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) return json({ error: j.error?.message ?? 'Error de Claude' }, r.status === 529 ? 503 : r.status);
      return json({ texto: (j.content ?? []).filter((b) => b.type === 'text').map((b) => b.text).join('') });
    }

    // Gemini (respaldo, si solo hay GEMINI_KEY)
    const generationConfig = { temperature: comoJson ? 0.2 : 0.4, maxOutputTokens: comoJson ? 4000 : 1500, ...(comoJson ? { responseMimeType: 'application/json' } : {}) };
    const r = await fetch(`${base}${valido(modelo, MODELO_POR_DEFECTO)}:generateContent`, {
      method: 'POST',
      headers: cab,
      body: JSON.stringify({ system_instruction: { parts: [{ text: String(sistema).slice(0, 40000) }] }, contents, generationConfig }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return json({ error: j.error?.message ?? 'Error de Gemini' }, r.status);
    return json({ texto: (j.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('') });
  },
};
