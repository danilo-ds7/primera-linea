// Datos de las herramientas de estudio (tipo Logos): versiones, búsqueda, concordancia y diccionarios temáticos.
// Todo sale de los mismos archivos del sitio Conociendo (dominio público).
import { limpiar } from './estudio';
import { datos, libroDe } from './fuente';
import { esAT, grupoDe, ORDEN } from './libros';

type Capitulos = Record<string, Record<string, string>>;

// ---------- Versiones ----------
export type Version = { id: string; nombre: string; corto: string; at: boolean; nt: boolean; original?: 'he' | 'gr' | 'sir'; idioma: string };
export const VERSIONES: Version[] = [
  { id: 'valera', nombre: 'Reina-Valera 1909', corto: 'RV1909', at: true, nt: true, idioma: 'es' },
  { id: 'rv1862', nombre: 'Reina-Valera 1862', corto: 'RV1862', at: true, nt: true, idioma: 'es' },
  { id: 'vm', nombre: 'Versión Moderna (1929)', corto: 'VM', at: true, nt: true, idioma: 'es' },
  { id: 'sse', nombre: 'Sagradas Escrituras (1569)', corto: 'SSE', at: true, nt: true, idioma: 'es' },
  { id: 'codex', nombre: 'Códice de Leningrado', corto: 'Hebreo', at: true, nt: false, original: 'he', idioma: 'he' },
  { id: 'byzantine', nombre: 'Texto Bizantino', corto: 'Griego', at: false, nt: true, original: 'gr', idioma: 'el' },
  { id: 'textusreceptus', nombre: 'Textus Receptus', corto: 'TR', at: false, nt: true, original: 'gr', idioma: 'el' },
  { id: 'peshitta', nombre: 'Peshitta (siríaco)', corto: 'Peshitta', at: false, nt: true, original: 'sir', idioma: 'syr' },
  { id: 'kjv', nombre: 'King James Version (1769)', corto: 'KJV', at: true, nt: true, idioma: 'en' },
  { id: 'asv', nombre: 'American Standard Version (1901)', corto: 'ASV', at: true, nt: true, idioma: 'en' },
  { id: 'douayrheims', nombre: 'Douay-Rheims (Challoner)', corto: 'DRC', at: true, nt: true, idioma: 'en' },
  { id: 'vulgate', nombre: 'Vulgata Clementina', corto: 'Vulgata', at: true, nt: true, idioma: 'la' },
];
export const versionesPara = (nl: number) => VERSIONES.filter((v) => (esAT(nl) ? v.at : v.nt));

/** Texto de un capítulo en una versión: { "1": "…", "2": "…" }. Vacío si la versión no tiene ese libro. */
export async function capituloVersion(id: string, nl: number, cap: number): Promise<Record<string, string>> {
  try {
    const libro = await libroDe<Capitulos>(`app/biblias/${id}`, nl, grupoDe(nl));
    const c = libro[String(cap)] ?? {};
    return Object.fromEntries(Object.entries(c).map(([v, t]) => [v, limpiar(t)]));
  } catch {
    return {};
  }
}

// ---------- Búsqueda en la Biblia (RV1909) ----------
export type Hallazgo = { nl: number; cap: number; ver: number; texto: string };
const sinTildes = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Busca todas las palabras (o la frase entre comillas) en la Reina-Valera 1909. */
export async function buscarBiblia(consulta: string, max = 400): Promise<{ total: number; lista: Hallazgo[] }> {
  const q = consulta.trim();
  if (q.length < 2) return { total: 0, lista: [] };
  const frase = /^".*"$/.test(q) || /^«.*»$/.test(q);
  const limpia = sinTildes(q.replace(/^["«]|["»]$/g, ''));
  const palabras = frase ? [limpia] : limpia.split(/\s+/).filter(Boolean);
  const grupos = await Promise.all([1, 2, 3, 4, 5, 6, 7, 8].map((g) => datos<Record<string, Capitulos>>(`app/biblias/valera/g${g}.json`).catch(() => ({}) as Record<string, Capitulos>)));
  const lista: Hallazgo[] = [];
  let total = 0;
  for (let nl = 1; nl <= 66; nl++) {
    const libro = grupos[grupoDe(nl) - 1][String(nl)];
    if (!libro) continue;
    for (const cap of Object.keys(libro).sort((a, b) => +a - +b)) {
      for (const ver of Object.keys(libro[cap]).sort((a, b) => +a - +b)) {
        const t = sinTildes(libro[cap][ver]);
        if (palabras.every((p) => t.includes(p))) {
          total++;
          if (lista.length < max) lista.push({ nl, cap: +cap, ver: +ver, texto: limpiar(libro[cap][ver]) });
        }
      }
    }
  }
  return { total, lista };
}
export const citaDe = (h: { nl: number; cap: number; ver: number }) => `${ORDEN[h.nl - 1]} ${h.cap}:${h.ver}`;

// ---------- Concordancia por número Strong (ejemplos de uso) ----------
type Concordancia = Record<string, [number, string[]]>;
export type Usos = { total: number; citas: { nl: number; cap: number; ver: number }[] };
export async function usosDe(strong: string): Promise<Usos> {
  const pref = strong[0] === 'G' ? 'g' : 'h';
  try {
    const c = await datos<Concordancia>(`app/estudio/concordancia-${pref}.json`);
    const x = c[strong];
    if (!x) return { total: 0, citas: [] };
    return { total: x[0], citas: x[1].map((s) => { const [nl, cap, ver] = s.split('.').map(Number); return { nl, cap, ver }; }) };
  } catch {
    return { total: 0, citas: [] };
  }
}

// ---------- Diccionarios temáticos ----------
export type IndiceTemas = { nombres: Record<string, string>; fuentes: Record<string, string>; indice: [dic: string, clave: string, titulo: string][] };
export type EntradaTema = { t: string; p: string[] };
export const indiceTemas = () => datos<IndiceTemas>('app/temas/indice.json');
export const diccionarioTema = (dic: string) => datos<Record<string, EntradaTema>>(`app/temas/${dic}-es.json`);

/** Temas agrupados por título en español, con los diccionarios que los tratan. */
export async function listaTemas(): Promise<{ titulo: string; entradas: { dic: string; clave: string }[] }[]> {
  const ix = await indiceTemas();
  const mapa = new Map<string, { dic: string; clave: string }[]>();
  ix.indice.forEach(([dic, clave, titulo]) => {
    const l = mapa.get(titulo) ?? [];
    l.push({ dic, clave });
    mapa.set(titulo, l);
  });
  return [...mapa.entries()].map(([titulo, entradas]) => ({ titulo, entradas })).sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'));
}

// Citas abreviadas dentro de los diccionarios («Gn 19:19», «1 S 22:26», «Sal 37:25-26»)
const RE_CITA = /(?<![\p{L}\d])([1-3]\s?)?(\p{Lu}\p{Ll}{0,11})\.?\s(\d{1,3}):(\d{1,3})/gu;
export function citasEn(texto: string): string[] {
  const out: string[] = [];
  for (const m of texto.matchAll(RE_CITA)) out.push(`${m[1] ? m[1].trim() + ' ' : ''}${m[2]} ${m[3]}:${m[4]}`);
  return [...new Set(out)];
}
