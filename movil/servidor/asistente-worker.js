// Servidor intermedio del asistente de Yada (Cloudflare Workers, plan gratuito).
// Guarda la clave de Gemini como secreto, así la app no la lleva dentro.
//
// Publicarlo (una vez), desde movil/servidor:
//   npx wrangler login
//   npx wrangler secret put GEMINI_KEY      (pega la clave de Google AI Studio)
//   npx wrangler deploy
// La dirección que entrega (https://yada-asistente.<tu-cuenta>.workers.dev) va en movil/.env como EXPO_PUBLIC_ASISTENTE_URL.

const MODELO_POR_DEFECTO = 'gemini-flash-latest';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (req.method !== 'POST') return new Response('Solo POST', { status: 405, headers: CORS });
    let body;
    try {
      body = await req.json();
    } catch {
      return new Response('JSON inválido', { status: 400, headers: CORS });
    }
    const { sistema = '', contents = [], modelo } = body;
    if (!Array.isArray(contents) || contents.length === 0 || contents.length > 40) return new Response('Conversación inválida', { status: 400, headers: CORS });
    const m = /^[a-z0-9.-]+$/i.test(modelo || '') ? modelo : MODELO_POR_DEFECTO;
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_KEY },
      body: JSON.stringify({ system_instruction: { parts: [{ text: String(sistema).slice(0, 20000) }] }, contents, generationConfig: { temperature: 0.4, maxOutputTokens: 1500 } }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return new Response(JSON.stringify({ error: j.error?.message ?? 'Error de Gemini' }), { status: r.status, headers: { ...CORS, 'Content-Type': 'application/json' } });
    const texto = (j.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('');
    return new Response(JSON.stringify({ texto }), { headers: { ...CORS, 'Content-Type': 'application/json' } });
  },
};
