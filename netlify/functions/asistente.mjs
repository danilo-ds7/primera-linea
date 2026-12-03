// POST /api/asistente — asistente de IA de Conociendo (Claude, Messages API), con el mismo patrón del chat de DSDATA
// (netlify/functions/chat.mjs de dsdata-web): Claude Opus 5.5, esfuerzo bajo, caché del prompt y respaldo automático.
// Variables de entorno en Netlify: ANTHROPIC_API_KEY (obligatoria) y GEMINI_KEY (opcional, embeddings de Análisis).
// Contrato (lo usan la web app/asistente.js, app/mineria.js y la app móvil):
//   { sistema, contents:[{role:'user'|'model', parts:[{text}]}], json? }  →  { texto }
//   { tipo:'embed', textos:[...] }                                         →  { vectores }
// El historial lo envía el navegador (sin estado en el servidor); se recorta para acotar costo y abuso.
import Anthropic from '@anthropic-ai/sdk';

const MODEL = 'claude-opus-5-5';
const MAX_TURNS = 16; // mensajes de historial aceptados
const MAX_CHARS = 2000; // por mensaje
const MAX_SISTEMA = 40000; // instrucciones + fuentes numeradas que arma la app
const ORIGENES = ['https://danilo-ds7.github.io', 'http://localhost', 'http://127.0.0.1'];
const EMB = 'gemini-embedding-001';

function cors(req) {
  const o = req.headers.get('origin') || '';
  const ok = ORIGENES.some((x) => o === x || o.startsWith(x + ':'));
  return { 'Access-Control-Allow-Origin': ok ? o : ORIGENES[0], 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' };
}
const resp = (req, status, body) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), 'Content-Type': 'application/json' } });

/** Convierte la conversación de la app en mensajes válidos: solo texto, roles alternados, empieza por "user". */
function sanitize(contents) {
  if (!Array.isArray(contents)) return [];
  const msgs = [];
  for (const c of contents.slice(-MAX_TURNS)) {
    const role = c?.role === 'model' || c?.role === 'assistant' ? 'assistant' : 'user';
    const text = (Array.isArray(c?.parts) ? c.parts.map((p) => p?.text ?? '').join('') : String(c?.content ?? '')).trim().slice(0, MAX_CHARS);
    if (!text) continue;
    if (msgs.length && msgs.at(-1).role === role) msgs.at(-1).content += '\n\n' + text;
    else msgs.push({ role, content: text });
  }
  while (msgs.length && msgs[0].role !== 'user') msgs.shift();
  return msgs;
}

async function embeddings(req, textos) {
  if (!process.env.GEMINI_KEY) return resp(req, 501, { error: 'Embeddings no configurados (falta GEMINI_KEY)' });
  const lote = (Array.isArray(textos) ? textos : []).slice(0, 100).map((t) => String(t).slice(0, 6000) || ' ');
  if (!lote.length) return resp(req, 400, { error: 'Sin textos' });
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${EMB}:batchEmbedContents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_KEY },
    body: JSON.stringify({ requests: lote.map((t) => ({ model: `models/${EMB}`, content: { parts: [{ text: t }] }, taskType: 'SEMANTIC_SIMILARITY' })) }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) return resp(req, r.status, { error: j.error?.message ?? 'Error de embeddings' });
  return resp(req, 200, { vectores: (j.embeddings ?? []).map((e) => e.values) });
}

export default async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== 'POST') return resp(req, 405, { error: 'Método no permitido' });
  const origen = req.headers.get('origin');
  if (origen && !ORIGENES.some((x) => origen === x || origen.startsWith(x + ':'))) return resp(req, 403, { error: 'Origen no permitido' });
  let body;
  try { body = await req.json(); } catch { return resp(req, 400, { error: 'JSON inválido' }); }
  if (body?.tipo === 'embed') return embeddings(req, body.textos);

  const messages = sanitize(body?.contents);
  if (!messages.length || messages.at(-1).role !== 'user') return resp(req, 422, { error: 'Falta el mensaje' });
  const sistema = String(body?.sistema ?? '').slice(0, MAX_SISTEMA);
  const comoJson = body?.json === true;

  try {
    const client = new Anthropic();
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: comoJson ? 2000 : 3000,
      system: [
        { type: 'text', text: sistema || 'Eres el asistente de estudio bíblico de «Conociendo».', cache_control: { type: 'ephemeral' } },
        ...(comoJson ? [{ type: 'text', text: 'Responde solo con un objeto JSON válido, sin texto antes ni después.' }] : []),
      ],
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      messages,
    });
    if (response.stop_reason === 'refusal') return resp(req, 200, { texto: 'Prefiero no responder eso. ¿Te ayudo con algún pasaje o tema bíblico?' });
    const texto = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
    return resp(req, 200, { texto: texto || 'No alcancé a responder. ¿Puedes repetir la pregunta?' });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return resp(req, 429, { error: 'Mucho tráfico, intenta en un momento' });
    if (err instanceof Anthropic.AuthenticationError) console.error('asistente: ANTHROPIC_API_KEY inválida o ausente');
    else console.error('asistente:', err);
    return resp(req, 502, { error: 'Asistente no disponible' });
  }
};

export const config = { path: '/api/asistente' };
