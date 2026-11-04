// Corpus para la minería de texto: un capítulo (cada versículo es un documento) o un libro (cada capítulo es un documento),
// en español (Reina-Valera 1909) y en el original (hebreo de Leningrado o griego SBL, con Strong y lema).
import { esContenido, lexico, limpiar, Token } from './estudio';
import { libroDe } from './fuente';
import { esAT, grupoDe, leerCita, norm, ORDEN } from './libros';
import type { Doc, TokOr } from './mineria-core';

export type Corpus = { titulo: string; nl: number; he: boolean; unidad: 'versículo' | 'capítulo'; docs: Doc[] };
type Capitulos<T> = Record<string, Record<string, T>>;

/** Reconoce «Juan 1» (capítulo) o «Rut» / «Salmos» (libro completo). */
export function leerCorpus(q: string): { nl: number; libro: string; cap: number | null } | null {
  const r = leerCita(q);
  if (r) return { nl: r.nl, libro: r.libro, cap: r.cap };
  const solo = leerCita(`${q.trim()} 1`);
  if (solo) return { nl: solo.nl, libro: solo.libro, cap: null };
  const i = ORDEN.findIndex((x) => norm(x) === norm(q));
  return i >= 0 ? { nl: i + 1, libro: ORDEN[i], cap: null } : null;
}

export async function cargarCorpus(q: string): Promise<Corpus | null> {
  const c = leerCorpus(q);
  if (!c) return null;
  const he = esAT(c.nl);
  const g = grupoDe(c.nl);
  const [rv, mo, lx] = await Promise.all([
    libroDe<Capitulos<string>>('app/biblias/valera', c.nl, g),
    libroDe<Capitulos<Token[]>>(`app/morfo/${he ? 'he' : 'sbl'}`, c.nl, g).catch(() => ({}) as Capitulos<Token[]>),
    lexico(he ? 'H' : 'G').catch(() => ({}) as Awaited<ReturnType<typeof lexico>>),
  ]);
  const tok = (t: Token): TokOr => {
    const s = (t[1] || '').split('/')[0].replace(/[a-z]+$/, '');
    const e = lx[s];
    return { f: t[0].replace(/[׃׀,.;:·]+$/, ''), s, l: e?.l, x: e?.x, c: esContenido(t, he) };
  };
  const orden = (o: object) => Object.keys(o).map(Number).sort((a, b) => a - b);
  let docs: Doc[];
  if (c.cap) {
    const cap = rv[String(c.cap)] ?? {};
    docs = orden(cap).map((v) => ({ id: String(v), etiqueta: `v. ${v}`, cita: `${c.libro} ${c.cap}:${v}`, es: limpiar(cap[String(v)]), or: (mo[String(c.cap)]?.[String(v)] ?? []).map(tok) }));
  } else {
    docs = orden(rv).map((k) => {
      const cap = rv[String(k)];
      const vs = orden(cap);
      return { id: String(k), etiqueta: `cap. ${k}`, cita: `${c.libro} ${k}`, es: vs.map((v) => limpiar(cap[String(v)])).join(' '), or: vs.flatMap((v) => (mo[String(k)]?.[String(v)] ?? []).map(tok)) };
    });
  }
  return { titulo: c.cap ? `${c.libro} ${c.cap}` : c.libro, nl: c.nl, he, unidad: c.cap ? 'versículo' : 'capítulo', docs };
}

/** Lema y transliteración de cada Strong del corpus, para mostrar los términos del original. */
export function mapaLemas(docs: Doc[]): Map<string, { l: string; x?: string }> {
  const m = new Map<string, { l: string; x?: string }>();
  docs.forEach((d) => d.or.forEach((o) => { if (o.s && !m.has(o.s)) m.set(o.s, { l: o.l ?? o.f, x: o.x }); }));
  return m;
}
