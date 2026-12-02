// Servidor intermedio de la IA de Conociendo (Cloudflare Workers, plan gratuito).
// Guarda la clave de Gemini como secreto, así ni la app móvil ni la web la llevan dentro.
// Atiende: conversación y extracción (generateContent, opcionalmente en JSON) y embeddings (batchEmbedContents).
//
// Publicarlo (una vez), desde movil/servidor:
//   npx wrangler login
//   npx wrangler secret put GEMINI_KEY      (pega la clave de Google AI Studio)
//   npx wrangler deploy
// La dirección que entrega (https://yada-asistente.<tu-cuenta>.workers.dev) va en:
//   - movil/.env como EXPO_PUBLIC_ASISTENTE_URL
//   - app/config.js como ia.proxy (app web del sitio)

const MODELO_POR_DEFECTO = 'gemini-flash-latest';
const EMB_POR_DEFECTO = 'gemini-embedding-001';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
const json = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const valido = (m, def) => (/^[a-z0-9.-]+$/i.test(m || '') ? m : def);

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (req.method !== 'POST') return new Response('Solo POST', { status: 405, headers: CORS });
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
