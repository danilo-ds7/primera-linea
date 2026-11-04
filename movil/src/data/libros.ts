// Libros de la Biblia, lectura de citas y versículo del día. Mismo orden y nombres que la app web.

export const ORDEN = [
  'Génesis', 'Éxodo', 'Levítico', 'Números', 'Deuteronomio', 'Josué', 'Jueces', 'Rut', '1 Samuel', '2 Samuel',
  '1 Reyes', '2 Reyes', '1 Crónicas', '2 Crónicas', 'Esdras', 'Nehemías', 'Ester', 'Job', 'Salmos', 'Proverbios',
  'Eclesiastés', 'Cantares', 'Isaías', 'Jeremías', 'Lamentaciones', 'Ezequiel', 'Daniel', 'Oseas', 'Joel', 'Amós',
  'Abdías', 'Jonás', 'Miqueas', 'Nahúm', 'Habacuc', 'Sofonías', 'Hageo', 'Zacarías', 'Malaquías', 'Mateo',
  'Marcos', 'Lucas', 'Juan', 'Hechos', 'Romanos', '1 Corintios', '2 Corintios', 'Gálatas', 'Efesios', 'Filipenses',
  'Colosenses', '1 Tesalonicenses', '2 Tesalonicenses', '1 Timoteo', '2 Timoteo', 'Tito', 'Filemón', 'Hebreos', 'Santiago', '1 Pedro',
  '2 Pedro', '1 Juan', '2 Juan', '3 Juan', 'Judas', 'Apocalipsis',
] as const;

// Abreviaturas habituales en español (Reina-Valera)
const ABREV: Record<string, string> = {
  gn: 'Génesis', gen: 'Génesis', ex: 'Éxodo', exo: 'Éxodo', lv: 'Levítico', lev: 'Levítico', nm: 'Números', num: 'Números',
  dt: 'Deuteronomio', deut: 'Deuteronomio', jos: 'Josué', jue: 'Jueces', rt: 'Rut', '1 s': '1 Samuel', '1 sam': '1 Samuel',
  '2 s': '2 Samuel', '2 sam': '2 Samuel', '1 r': '1 Reyes', '1 re': '1 Reyes', '2 r': '2 Reyes', '2 re': '2 Reyes',
  '1 cr': '1 Crónicas', '2 cr': '2 Crónicas', esd: 'Esdras', neh: 'Nehemías', est: 'Ester', sal: 'Salmos', salmo: 'Salmos',
  sl: 'Salmos', pr: 'Proverbios', prov: 'Proverbios', ec: 'Eclesiastés', ecl: 'Eclesiastés', cnt: 'Cantares', cant: 'Cantares',
  is: 'Isaías', isa: 'Isaías', jer: 'Jeremías', lm: 'Lamentaciones', lam: 'Lamentaciones', ez: 'Ezequiel', eze: 'Ezequiel',
  dn: 'Daniel', dan: 'Daniel', os: 'Oseas', jl: 'Joel', am: 'Amós', abd: 'Abdías', jon: 'Jonás', mi: 'Miqueas', miq: 'Miqueas',
  nah: 'Nahúm', hab: 'Habacuc', sof: 'Sofonías', hag: 'Hageo', zac: 'Zacarías', mal: 'Malaquías', mt: 'Mateo', mat: 'Mateo',
  mr: 'Marcos', mc: 'Marcos', mar: 'Marcos', lc: 'Lucas', luc: 'Lucas', jn: 'Juan', hch: 'Hechos', ro: 'Romanos', rom: 'Romanos',
  '1 co': '1 Corintios', '1 cor': '1 Corintios', '2 co': '2 Corintios', '2 cor': '2 Corintios', ga: 'Gálatas', gal: 'Gálatas',
  ef: 'Efesios', fil: 'Filipenses', col: 'Colosenses', '1 ts': '1 Tesalonicenses', '1 tes': '1 Tesalonicenses',
  '2 ts': '2 Tesalonicenses', '2 tes': '2 Tesalonicenses', '1 ti': '1 Timoteo', '1 tim': '1 Timoteo', '2 ti': '2 Timoteo',
  '2 tim': '2 Timoteo', tit: 'Tito', flm: 'Filemón', heb: 'Hebreos', stg: 'Santiago', sant: 'Santiago', '1 p': '1 Pedro',
  '1 pe': '1 Pedro', '2 p': '2 Pedro', '2 pe': '2 Pedro', '1 jn': '1 Juan', '2 jn': '2 Juan', '3 jn': '3 Juan', jud: 'Judas',
  ap: 'Apocalipsis', apoc: 'Apocalipsis',
};

export type Referencia = { libro: string; nl: number; cap: number; ver: number | null };

export function norm(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\.+/g, '').replace(/\s+/g, ' ').trim();
}

/** Lee «Lv 23:4», «Levítico 23», «1 Juan 4:8» o «salmo 23». Devuelve null si no la reconoce. */
export function leerCita(s: string): Referencia | null {
  const m = /^\s*([1-3]?\s*[^\d:]+?)\s*(\d+)(?:\s*[:.,]\s*(\d+)(?:\s*[-–]\s*\d+)?)?\s*$/.exec(s || ''); // un rango «8:22-31» abre su primer versículo
  if (!m) return null;
  const nb = norm(m[1]).replace(/^([1-3])\s*/, '$1 ');
  let libro: string | undefined = ORDEN.find((x) => norm(x) === nb) ?? ABREV[nb];
  if (!libro) libro = ORDEN.find((x) => norm(x).startsWith(nb) && nb.length >= 3);
  if (!libro) return null;
  const nl = ORDEN.indexOf(libro as (typeof ORDEN)[number]) + 1;
  return { libro, nl, cap: +m[2], ver: m[3] ? +m[3] : null };
}

export const textoCita = (r: Referencia) => `${r.libro} ${r.cap}${r.ver ? `:${r.ver}` : ''}`;
export const esAT = (nl: number) => nl <= 39;

/** Nombre legible de una referencia «libro:cap:ver» numérica, como las usa el Treasury of Scripture Knowledge. */
export function nombreRef(s: string): string {
  const [b, c, v] = s.split(':');
  return `${ORDEN[+b - 1] ?? '?'} ${c}:${v}`; // v puede ser un rango («22-31»)
}

// Paquetes por grupo de libros (igual que tools/empaquetar.py del sitio)
const GRUPOS: [number, number][] = [[1, 5], [6, 12], [13, 17], [18, 22], [23, 27], [28, 39], [40, 44], [45, 66]];
export function grupoDe(nl: number): number {
  const i = GRUPOS.findIndex(([a, b]) => nl >= a && nl <= b);
  return i < 0 ? 1 : i + 1;
}

// Versículo del día: misma lista que la app web
export const VERSICULOS_DEL_DIA = [
  'Deuteronomio 6:4', 'Salmos 90:2', 'Isaías 40:8', 'Juan 1:1', 'Lamentaciones 3:22', 'Malaquías 3:6', 'Éxodo 34:6',
  'Números 23:19', 'Isaías 57:15', 'Salmos 145:3', 'Jeremías 9:24', 'Hebreos 13:8', 'Santiago 1:17', 'Juan 1:14',
  'Isaías 46:9', 'Salmos 139:7', 'Romanos 11:33', 'Apocalipsis 4:8', 'Nehemías 9:6', 'Levítico 23:4', 'Deuteronomio 7:9',
  'Salmos 19:1', 'Isaías 6:3', 'Juan 4:24', '1 Juan 4:8', 'Miqueas 7:18', 'Éxodo 3:14', 'Salmos 33:6', 'Proverbios 9:10',
  'Habacuc 2:14',
];
export function versiculoDelDia(hoy = new Date()): string {
  const dia = Math.floor(Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()) / 864e5);
  return VERSICULOS_DEL_DIA[dia % VERSICULOS_DEL_DIA.length];
}
