// Asistente de estudio con fuentes (al estilo del Asistente de Estudio de Logos, con las fuentes de Conociendo).
// Modo estudio: la app recupera de sus datos lo que la pregunta toca y la IA responde solo con eso.
// Modo investigación: 1) la IA arma un plan (palabras, pasajes, términos del original, temas);
// 2) la app consulta la Biblia, los léxicos, los diccionarios temáticos y los paralelos;
// 3) la IA responde citando cada fuente [F1], [F2]… y expone las posturas lado a lado.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { lexico, strongEs, textoRV } from '@/data/estudio';
import { buscarBiblia, citaDe, citasEn, diccionarioTema, indiceTemas, listaTemas, usosDe } from '@/data/herramientas';
import { leerCita, norm, textoCita } from '@/data/libros';

import { contextoDe, generar, generarJson, SISTEMA } from './asistente';

export type Fuentes = { biblia: boolean; original: boolean; diccionarios: boolean; paralelos: boolean };
export const FUENTES_TODAS: Fuentes = { biblia: true, original: true, diccionarios: true, paralelos: true };
export const NOMBRE_FUENTE: Record<keyof Fuentes, string> = { biblia: 'Biblia RV1909', original: 'Original y léxicos', diccionarios: 'Diccionarios', paralelos: 'Paralelos (TSK)' };

export type Fuente = { id: string; tipo: keyof Fuentes | 'pasaje'; titulo: string; texto: string; cita?: string; strong?: string };
export type Modo = 'estudio' | 'investigacion';
export type Mensaje = { rol: 'usuario' | 'asistente'; texto: string; fuentes?: Fuente[]; plan?: string[]; modo?: Modo };

const VACIAS = new Set('que cual cuales como cuando donde quien quienes por para con sin sobre entre desde hasta del de la las los el en un una unos unas y o ni no si se su sus mi tu es son fue era ser hay dice dicen biblia biblico biblica texto pasaje versiculo explica explicame significa significado qué cómo dios atributo revela revelan contexto historico historica palabras clave original pasajes iluminan ilumina resume resumen ideas tres investiga miradas cuatro armoniza escritura usan usa toda todo'.split(' '));
const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Palabras con contenido de una pregunta, para buscar en la Biblia y en los diccionarios. */
export function palabrasClave(q: string, max = 3): string[] {
  return [...new Set(sinTildes(q).replace(/[^a-zñ\s]/g, ' ').split(/\s+/).filter((w) => w.length > 3 && !VACIAS.has(w)))].slice(0, max);
}

// ---------- Recuperación desde los datos de la app ----------
async function versiculos(palabra: string, max: number): Promise<Fuente[]> {
  const r = await buscarBiblia(palabra, max).catch(() => ({ total: 0, lista: [] }));
  return r.lista.slice(0, max).map((h) => ({ id: '', tipo: 'biblia' as const, titulo: `${citaDe(h)} (RV1909)`, texto: h.texto, cita: citaDe(h) }));
}

async function pasaje(cita: string): Promise<Fuente | null> {
  const r = leerCita(cita);
  if (!r) return null;
  if (r.ver) {
    const t = await textoRV(r.nl, r.cap, r.ver).catch(() => '');
    return t ? { id: '', tipo: 'pasaje', titulo: `${textoCita(r)} (RV1909)`, texto: t, cita: textoCita(r) } : null;
  }
  const ctx = await contextoDe(textoCita(r)).catch(() => '');
  return ctx ? { id: '', tipo: 'pasaje', titulo: textoCita(r), texto: ctx.slice(0, 2500), cita: textoCita(r) } : null;
}

async function termino(strong: string): Promise<Fuente | null> {
  const s = strong.toUpperCase();
  const pref = s[0] === 'G' ? 'G' : 'H';
  const [L, ES, U] = await Promise.all([lexico(pref).catch(() => ({}) as Awaited<ReturnType<typeof lexico>>), strongEs(pref).catch(() => ({}) as Record<string, string>), usosDe(s)]);
  const e = L[s];
  if (!e) return null;
  const partes = [`${e.x ?? ''} · ${s} · ${e.l ?? ''}`];
  if (ES[s]) partes.push(`Strong (trad. Conociendo): ${ES[s].slice(0, 500)}`);
  if (e.es?.length) partes.push(`Traducciones en la RV1909: ${e.es.slice(0, 6).map((w, i) => `${w}${e.n?.[i] ? ` (${e.n[i]})` : ''}`).join(', ')}`);
  if (U.total) partes.push(`${U.total} apariciones; por ejemplo: ${U.citas.slice(0, 8).map(citaDe).join('; ')}`);
  return { id: '', tipo: 'original', titulo: `${e.x ?? s} · ${s} · ${e.l ?? ''}`, texto: partes.join('\n'), strong: s };
}

/** Busca un término del original por su transliteración en el léxico (por ejemplo «jésed» → H2617). */
async function strongPorTranslit(palabra: string): Promise<string | null> {
  const w = sinTildes(palabra).replace(/[^a-z]/g, '');
  if (w.length < 3) return null;
  for (const pref of ['H', 'G'] as const) {
    const L = await lexico(pref).catch(() => ({}) as Awaited<ReturnType<typeof lexico>>);
    const hit = Object.entries(L).find(([, e]) => e.x && sinTildes(e.x).replace(/[^a-z]/g, '') === w);
    if (hit) return hit[0];
  }
  return null;
}

async function temas(palabras: string[], max = 2): Promise<Fuente[]> {
  const [ix, lista] = await Promise.all([indiceTemas().catch(() => null), listaTemas().catch(() => [])]);
  if (!ix) return [];
  const out: Fuente[] = [];
  for (const p of palabras) {
    const t = lista.find((x) => norm(x.titulo) === norm(p)) ?? lista.find((x) => norm(x.titulo).startsWith(norm(p)));
    if (!t) continue;
    for (const en of t.entradas.slice(0, max)) {
      const d = await diccionarioTema(en.dic).catch(() => ({}) as Awaited<ReturnType<typeof diccionarioTema>>);
      const e = d[en.clave];
      if (e) out.push({ id: '', tipo: 'diccionarios', titulo: `${t.titulo} · ${ix.nombres[en.dic] ?? en.dic}`, texto: e.p.join(' ').slice(0, 1200) });
    }
    if (out.length >= 4) break;
  }
  return out;
}

async function paralelosDe(cita: string): Promise<Fuente[]> {
  const ctx = await contextoDe(cita).catch(() => '');
  const linea = ctx.split('\n').find((l) => l.startsWith('Pasajes paralelos'));
  if (!linea) return [];
  const citas = linea.split(':').slice(1).join(':').split(';').map((x) => x.trim()).filter(Boolean).slice(0, 6);
  const out: Fuente[] = [];
  for (const ci of citas) { const f = await pasaje(ci); if (f) out.push({ ...f, tipo: 'paralelos', titulo: `${f.titulo} · paralelo de ${cita}` }); }
  return out;
}

const numerar = (l: Fuente[]) => {
  const vistos = new Set<string>();
  return l.filter((f) => { const k = f.titulo; if (vistos.has(k)) return false; vistos.add(k); return true; }).map((f, i) => ({ ...f, id: `F${i + 1}` }));
};
const bloqueFuentes = (l: Fuente[]) => l.map((f) => `[${f.id}] ${f.titulo}\n${f.texto}`).join('\n\n');

/** Modo estudio: recupera lo que la pregunta toca, según las fuentes elegidas. */
export async function recuperar(q: string, cita: string | null, f: Fuentes): Promise<Fuente[]> {
  const claves = palabrasClave(q);
  const tareas: Promise<Fuente[] | Fuente | null>[] = [];
  if (cita) tareas.push(pasaje(cita));
  if (f.biblia) claves.slice(0, 2).forEach((w) => tareas.push(versiculos(w, 4)));
  if (f.original) {
    const strongs = [...q.matchAll(/\b[HG]\d{1,5}\b/gi)].map((m) => m[0]);
    strongs.slice(0, 3).forEach((s) => tareas.push(termino(s)));
    if (!strongs.length) for (const w of claves.slice(0, 3)) tareas.push(strongPorTranslit(w).then((s) => (s ? termino(s) : null)));
  }
  if (f.diccionarios) tareas.push(temas(claves));
  if (f.paralelos && cita) tareas.push(paralelosDe(cita));
  const r = await Promise.all(tareas);
  return numerar(r.flat().filter((x): x is Fuente => !!x)).slice(0, 18);
}

type Plan = { pasos: string[]; palabras_clave: string[]; pasajes: string[]; terminos_original: string[]; temas: string[] };

/** Modo investigación: plan de la IA → consulta de las fuentes de la app. */
export async function investigar(q: string, cita: string | null, f: Fuentes): Promise<{ plan: string[]; fuentes: Fuente[] }> {
  const plan = await generarJson<Plan>(
    'Eres el planificador de investigación bíblica de «Conociendo». Responde solo con JSON válido.',
    `Pregunta: ${q}${cita ? `\nPasaje abierto: ${cita}` : ''}
Arma un plan de investigación desde varios ángulos (texto bíblico, palabras del original, contexto, temas). Responde:
{"pasos":[3 a 5 frases cortas en español],"palabras_clave":[hasta 4 palabras en español como aparecen en la Reina-Valera 1909],"pasajes":[hasta 6 citas como «Juan 1:1» o «Salmos 23»],"terminos_original":[hasta 3 números Strong como «H2617» o «G26»],"temas":[hasta 3 temas de diccionario bíblico en español]}`,
  );
  const tareas: Promise<Fuente[] | Fuente | null>[] = [];
  if (cita) tareas.push(pasaje(cita));
  if (f.biblia) {
    (plan.pasajes ?? []).slice(0, 6).forEach((p) => tareas.push(pasaje(p)));
    (plan.palabras_clave ?? []).slice(0, 4).forEach((w) => tareas.push(versiculos(w, 3)));
  }
  if (f.original) (plan.terminos_original ?? []).slice(0, 3).forEach((s) => tareas.push(termino(s)));
  if (f.diccionarios) tareas.push(temas([...(plan.temas ?? []), ...(plan.palabras_clave ?? [])]));
  if (f.paralelos && cita) tareas.push(paralelosDe(cita));
  const r = await Promise.all(tareas);
  return { plan: plan.pasos ?? [], fuentes: numerar(r.flat().filter((x): x is Fuente => !!x)).slice(0, 24) };
}

const REGLAS_FUENTES = `Responde usando SOLO las fuentes numeradas que entrega la app. Cita cada afirmación con su número entre corchetes, por ejemplo [F2].
Si las fuentes no alcanzan para responder algo, dilo con claridad; no completes con datos que no estén en ellas.
Las citas bíblicas van con su referencia (libro capítulo:versículo) y la versión (RV1909).`;

/** Respuesta final del asistente con las fuentes recuperadas. */
export async function responder(mensajes: Mensaje[], fuentes: Fuente[], modo: Modo): Promise<string> {
  const extra = modo === 'investigacion'
    ? `Estructura: 1) respuesta breve; 2) lo que dice el texto bíblico; 3) las palabras del original; 4) la coherencia con toda la Escritura y con los atributos de Dios; 5) si las fuentes discrepan, expón cada postura lado a lado con el texto bíblico como criterio. Títulos con «## ».`
    : 'Responde breve y directo.';
  const sistema = `${SISTEMA}\n\n${REGLAS_FUENTES}\n${extra}\n\nFUENTES:\n${bloqueFuentes(fuentes) || '(sin fuentes: dilo y responde con prudencia)'}`;
  return generar(sistema, mensajes.map((m) => ({ role: m.rol === 'usuario' ? 'user' : 'model', parts: [{ text: m.texto }] })));
}

/** Citas bíblicas que aparecen en una respuesta, para mostrarlas como botones. */
export function citasDeRespuesta(texto: string): string[] {
  const largo = texto.match(/\b(?:[1-3]\s)?[A-ZÁÉÍÓÚ][a-záéíóúñ]+\s\d{1,3}:\d{1,3}/g) ?? [];
  return [...new Set([...largo, ...citasEn(texto)].map((x) => leerCita(x)).filter((r) => r !== null).map((r) => textoCita(r!)))].slice(0, 16);
}

// ---------- Historial de conversaciones («Reciente» / «Nuevo») ----------
export type Conversacion = { id: string; titulo: string; cita: string | null; modo: Modo; mensajes: Mensaje[]; actualizado: string };
const K = 'conociendo-conversaciones';
type Oyente = () => void;
const oyentes = new Set<Oyente>();

export async function conversaciones(): Promise<Conversacion[]> {
  try { const v = await AsyncStorage.getItem(K); return v ? (JSON.parse(v) as Conversacion[]) : []; } catch { return []; }
}
export async function guardarConversacion(c: Conversacion): Promise<void> {
  const l = (await conversaciones()).filter((x) => x.id !== c.id);
  l.unshift(c);
  await AsyncStorage.setItem(K, JSON.stringify(l.slice(0, 40)));
  oyentes.forEach((f) => f());
}
export async function borrarConversacion(id: string): Promise<void> {
  await AsyncStorage.setItem(K, JSON.stringify((await conversaciones()).filter((x) => x.id !== id)));
  oyentes.forEach((f) => f());
}
export function useConversaciones(): Conversacion[] {
  const [l, setL] = useState<Conversacion[]>([]);
  useEffect(() => {
    let vivo = true;
    const recargar = () => { conversaciones().then((x) => { if (vivo) setL(x); }); };
    recargar();
    oyentes.add(recargar);
    return () => { vivo = false; oyentes.delete(recargar); };
  }, []);
  return l;
}
