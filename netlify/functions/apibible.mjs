// GET /api/apibible/v1/bibles/... — intermediario de API.Bible para el Lector (versiones con derechos: NVI, NTV, NBLA…).
// La clave queda como variable de entorno APIBIBLE_KEY en Netlify; la página nunca la ve.
// El Lector (app/index.html y app/sinc.js) llama a LECTOR_CONFIG.apibible.proxy + "/v1/bibles/<id>/verses|chapters/...".
const ORIGENES = ['https://danilo-ds7.github.io', 'http://localhost', 'http://127.0.0.1'];
const BASE = 'https://rest.api.bible';

function cors(req) {
  const o = req.headers.get('origin') || '';
  const ok = ORIGENES.some((x) => o === x || o.startsWith(x + ':'));
  return { 'Access-Control-Allow-Origin': ok ? o : ORIGENES[0], 'Access-Control-Allow-Methods': 'GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', Vary: 'Origin' };
}

export default async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  if (req.method !== 'GET') return new Response('Solo GET', { status: 405, headers: cors(req) });
  const origen = req.headers.get('origin');
  if (origen && !ORIGENES.some((x) => origen === x || origen.startsWith(x + ':'))) return new Response('Origen no permitido', { status: 403, headers: cors(req) });
  if (!process.env.APIBIBLE_KEY) return new Response(JSON.stringify({ error: 'Falta APIBIBLE_KEY' }), { status: 501, headers: { ...cors(req), 'Content-Type': 'application/json' } });
  const url = new URL(req.url);
  const ruta = url.pathname.replace(/^\/api\/apibible/, '');
  // Solo lectura de Biblias: /v1/bibles, /v1/bibles/<id>/verses/<ref>, /v1/bibles/<id>/chapters/<ref>
  if (!/^\/v1\/bibles(\/[A-Za-z0-9-]+\/(verses|chapters|books)(\/[A-Za-z0-9.-]+)?)?\/?$/.test(ruta)) return new Response('Ruta no permitida', { status: 400, headers: cors(req) });
  const r = await fetch(BASE + ruta + url.search, { headers: { 'api-key': process.env.APIBIBLE_KEY } });
  const cuerpo = await r.text();
  return new Response(cuerpo, { status: r.status, headers: { ...cors(req), 'Content-Type': 'application/json', 'Cache-Control': r.ok ? 'public, max-age=86400' : 'no-store' } });
};

export const config = { path: '/api/apibible/*' };
