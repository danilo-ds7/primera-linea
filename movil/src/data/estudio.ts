// Estudio automático de un versículo o de un capítulo en cuatro lecturas (histórica, filológica, teológica y literaria),
// más pasajes paralelos. Portado de la app web (app/index.html del sitio): mismas fuentes y mismas reglas.
import { datos, libroDe } from './fuente';
import { esAT, grupoDe, nombreRef, Referencia, textoCita } from './libros';
import { segPrincipal } from './morfologia';

// ---------- Tipos de los archivos del sitio ----------
export type Token = [palabra: string, strong: string, morf: string, unida?: number];
type Capitulos<T> = Record<string, Record<string, T>>;
export type Lex = { l?: string; x?: string; df?: string; dv?: string; rel?: string; r?: string[]; es?: string[]; n?: number[]; en?: string[]; rz?: string };
type LibroInfo = { autor?: string; fecha?: string; contexto?: string; tema?: string; cat?: string; sub?: string; tramos?: [number, number, string, string][] };
type Libros = { libros: Record<string, LibroInfo>; fuentes: string[] };
export type Atributo = { id: string; n: string; H: string[]; G: string[]; d: string; rel: string[]; coh: string[]; at: string[]; nt: string[] };
type Atributos = { atributos: Atributo[]; deidad: string[] };
type Pericopas = { secciones: Record<string, [number, number, number, number][]>; parrafos: Record<string, Record<string, string>> };
export type ResumenCap = { historico?: string; filologico?: string; teologico?: string; literario?: string; fuentes?: string[] };

const EST = 'app/estudio/';
export const lexico = (pref: 'H' | 'G') => datos<Record<string, Lex>>(`app/morfo/lex-${pref.toLowerCase()}.json`);
export const strongEs = (pref: 'H' | 'G') => datos<Record<string, string>>(`datos/strong-${pref.toLowerCase()}-es.json`);
export const conteos = () => datos<Record<string, number>>(`${EST}conteos.json`);
export const indiceCapitulos = () => datos<Record<string, number[]>>(`${EST}indice.json`);

export const limpiar = (s: string) => (s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

export async function textoRV(nl: number, cap: number, ver: number): Promise<string> {
  try {
    const libro = await libroDe<Capitulos<string>>('app/biblias/valera', nl, grupoDe(nl));
    return limpiar(libro[String(cap)]?.[String(ver)] ?? '');
  } catch {
    return '';
  }
}

// ---------- Resultado ----------
export type PalabraClave = { t: Token; e: Lex; n: number; vs: number[] };
export type Paralelo = { ref: string; nombre: string; n: number };
export type Forma = { id: string; nombre: string; texto: string };
export type Estudio = {
  r: Referencia;
  cita: string;
  he: boolean;
  capitulo: boolean;
  texto: string; // RV1909 del versículo
  versiculos: { v: number; texto: string; original: string }[]; // capítulo completo
  tokens: Token[]; // original del versículo
  totalVersiculos: number;
  totalCapitulos: number;
  historico: { libro: LibroInfo; secciones: string[]; parrafo: string | null; fuentes: string[] };
  filologico: PalabraClave[];
  teologico: { atributo: Atributo | null; palabra: Token | null; contexto: number | null; otros: Atributo[]; enCapitulo: { a: Atributo; vs: number[] }[]; nombraDios: boolean };
  literario: { categoria: string; subgenero: string; resumen: string; rasgos: string[]; formas: Forma[]; hemistiquios: [string, string] | null };
  paralelos: Paralelo[];
  resumen: ResumenCap | null;
};

// ---------- Tablas de la app web ----------
const GEN_DESC: Record<string, string> = {
  'Narrativa histórica': 'Relato de hechos con narrador, personajes, escenas y diálogos. Se lee atendiendo a la trama, a lo que hace Dios en la historia y a cómo el episodio se enlaza con el resto del libro.',
  'Ley narrativa': 'Leyes e instrucciones insertas en el relato del pacto. Se leen como palabra de Dios a un pueblo concreto, en su contexto histórico, y en su cumplimiento dentro de toda la Escritura.',
  'Poesía hebrea': 'Poesía construida sobre el paralelismo: cada línea se completa con la siguiente, que repite, contrasta o desarrolla la idea. Abundan las imágenes y la concisión.',
  'Sabiduría poética': 'Enseñanza en verso, en proverbios, diálogos o reflexiones, sobre cómo vivir delante de Dios. Su clave es el temor de Jehová.',
  'Profecía poética': 'Oráculos en verso: anuncios de juicio y de salvación, a menudo introducidos por fórmulas como «así dice Jehová», con imágenes intensas.',
  'Epístolas': 'Cartas a iglesias o personas con un argumento: saludo, enseñanza, exhortación y despedida. Se leen siguiendo los conectores y el hilo del razonamiento.',
  'Discurso profético en prosa': 'Mensajes, visiones y relatos proféticos en prosa, con fechas, destinatarios y acciones simbólicas.',
  'Apocalíptico': 'Visiones con símbolos (números, bestias, colores) que revelan el gobierno de Dios sobre la historia y su victoria final.',
  'Discurso directo': 'Discursos pronunciados por un personaje (Moisés, Jesús), con su auditorio y su ocasión; la estructura sigue al orador.',
};
const CONECT: Record<string, string> = { G1063: 'γάρ, «porque»: explica o fundamenta', G3767: 'οὖν, «pues, por tanto»: concluye', G235: 'ἀλλά, «sino, pero»: contrasta', G3754: 'ὅτι, «que, porque»: contenido o causa', G2443: 'ἵνα, «para que»: propósito', G1352: 'διό, «por lo cual»: conclusión', G5620: 'ὥστε, «de modo que»: consecuencia', G2531: 'καθώς, «como»: comparación', G1487: 'εἰ, «si»: condición' };
const CUERPO: Record<string, string> = { H3027: 'mano', H2220: 'brazo', H5869: 'ojos', H6310: 'boca', H241: 'oído', H6440: 'rostro', H3225: 'diestra', G5495: 'mano', G3788: 'ojos', G4750: 'boca' };
const MERISMOS: [string, string, string][] = [['H8064', 'H776', '«los cielos y la tierra»'], ['G3772', 'G1093', '«el cielo y la tierra»'], ['H3117', 'H3915', '«día y noche»']];
const NOMBRE_FORMA: Record<string, string> = { formula: 'Fórmula profética', epitetos: 'Nombres y títulos de Dios', merismo: 'Merismo', pregunta: 'Pregunta', antropomorfismo: 'Antropomorfismo', palabra_clave: 'Palabra clave' };

const antes = (a: number[], b: number[]) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
const rango = (libro: string, a: number[], b: number[]) => `${libro} ${a[0]}:${a[1]}${a[0] === b[0] ? (a[1] === b[1] ? '' : `-${b[1]}`) : `-${b[0]}:${b[1]}`}`;
export const textoTokens = (t: Token[]) => t.map((w, i) => w[0] + (w[3] || i === t.length - 1 ? '' : ' ')).join('');

export function esContenido(t: Token, he: boolean): boolean {
  if (!t[1]) return false;
  if (he) return /^(N[cg]|V|A)/.test(segPrincipal(t[2]));
  return /^(N-(?!PRI)|V-|A-)/.test(t[2] || '');
}

function formasDe(tk: Token[], texto: string, v: number, deidad: Set<string>, LX: Record<string, Lex>, he: boolean): Forma[] {
  const ss = tk.map((t) => t[1]);
  const tiene = (s: string) => ss.includes(s);
  const en = v ? ` (v. ${v})` : '';
  const out: Omit<Forma, 'nombre'>[] = [];
  if ((tiene('H3541') && tiene('H559')) || tiene('H5002')) out.push({ id: 'formula', texto: `Fórmula profética («así dice Jehová» o «dice Jehová»)${en}: marca el texto como palabra recibida de Dios.` });
  const tit = [...new Set(tk.filter((t) => deidad.has(t[1]) || t[1] === 'H6918').map((t) => LX[t[1]]?.l || t[0]))];
  if (tit.length >= 2) out.push({ id: 'epitetos', texto: `Varios nombres y títulos de Dios${en}: ${tit.join(', ')}.` });
  MERISMOS.forEach((m) => { if (tiene(m[0]) && tiene(m[1])) out.push({ id: 'merismo', texto: `Merismo${en}: ${m[2]} expresa la totalidad.` }); });
  if (/\?/.test(texto || '')) out.push({ id: 'pregunta', texto: `Pregunta${en}; revisa si es retórica.` });
  if (tk.some((t) => deidad.has(t[1]))) {
    const pa = [...new Set(tk.filter((t) => CUERPO[t[1]]).map((t) => CUERPO[t[1]]))];
    if (pa.length) out.push({ id: 'antropomorfismo', texto: `Se habla de Dios con rasgos humanos${en} (${pa.join(', ')}).` });
  }
  const cnt: Record<string, number> = {};
  tk.forEach((t) => { if (esContenido(t, he) && !deidad.has(t[1])) cnt[t[1]] = (cnt[t[1]] || 0) + 1; });
  Object.keys(cnt).forEach((s) => { if (cnt[s] >= 2) out.push({ id: 'palabra_clave', texto: `Palabra repetida${en}: ${LX[s]?.l || s} (${LX[s]?.x || s}), ${cnt[s]} veces.` }); });
  return out.map((f) => ({ ...f, nombre: NOMBRE_FORMA[f.id] || f.id }));
}

/** Arma el estudio completo de una cita. Lanza SinConexion si falta un archivo sin copia guardada. */
export async function armarEstudio(r: Referencia): Promise<Estudio> {
  const nl = r.nl;
  const he = esAT(nl);
  const capitulo = r.ver === null;
  const ver = r.ver ?? 1;
  const g = grupoDe(nl);
  const [vb, L, A, P, C, LX, morfo, par, caps, idx] = await Promise.all([
    libroDe<Capitulos<string>>('app/biblias/valera', nl, g),
    datos<Libros>(`${EST}libros.json`),
    datos<Atributos>(`${EST}atributos.json`),
    datos<Pericopas>(`${EST}pericopas.json`),
    conteos(),
    lexico(he ? 'H' : 'G'),
    libroDe<Capitulos<Token[]>>(`app/morfo/${he ? 'he' : 'sbl'}`, nl, g).catch(() => ({} as Capitulos<Token[]>)),
    libroDe<Capitulos<[string, string[]][]>>('app/paralelos', nl, g).catch(() => ({} as Capitulos<[string, string[]][]>)),
    datos<Record<string, Record<string, ResumenCap>>>(`${EST}capitulos/g${g}.json`).catch(() => ({} as Record<string, Record<string, ResumenCap>>)),
    indiceCapitulos().catch(() => ({} as Record<string, number[]>)),
  ]);

  const capTxt = vb[String(r.cap)] || {};
  const capTok = morfo[String(r.cap)] || {};
  if (!Object.keys(capTxt).length) throw new Error('Ese capítulo no existe.');
  if (!capitulo && !capTxt[String(ver)]) throw new Error('Ese versículo no existe.');
  const texto = capitulo ? '' : limpiar(capTxt[String(ver)] || '');
  const tokens = capitulo ? [] : capTok[String(ver)] || [];
  const numsVers = Object.keys(capTxt).map(Number).sort((a, b) => a - b);
  const deidad = new Set(A.deidad);

  // Histórico
  const libro = L.libros[String(nl)] || {};
  const seccionesLib = P.secciones[String(nl)] || [];
  const secs = capitulo
    ? seccionesLib.filter((x) => x[0] <= r.cap && x[2] >= r.cap)
    : seccionesLib.filter((x) => !antes([r.cap, ver], [x[0], x[1]]) && !antes([x[2], x[3]], [r.cap, ver])).slice(0, 1);
  let parrafo: string | null = null;
  if (!capitulo && he) {
    const m = P.parrafos[String(nl)] || {};
    const ks = Object.keys(m).map((k) => { const p = k.split(':'); return [+p[0], +p[1], m[k]] as [number, number, string]; }).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    let ini = [1, 1];
    for (const k of ks) {
      if (antes([k[0], k[1]], [r.cap, ver])) ini = [k[0], k[1] + 1];
      else { parrafo = `${rango(r.libro, ini, [k[0], k[1]])}, cerrado con una ${k[2] === 'p' ? 'petujá («פ», cambio mayor)' : 'setumá («ס», pausa menor)'}`; break; }
    }
  }

  // Filológico: en el versículo, las palabras menos frecuentes; en el capítulo, las que más se repiten y son raras en la Biblia
  let filologico: PalabraClave[] = [];
  if (!capitulo) {
    const vistos = new Set<string>();
    const lista: (PalabraClave & { i: number })[] = [];
    tokens.forEach((t, i) => { if (!esContenido(t, he) || vistos.has(t[1])) return; vistos.add(t[1]); lista.push({ t, i, n: C[t[1]] || 0, e: LX[t[1]] || {}, vs: [ver] }); });
    let util = lista.filter((c) => c.n && c.n < 2000);
    if (util.length < 3) util = lista;
    filologico = util.slice().sort((a, b) => a.n - b.n).slice(0, 6).sort((a, b) => a.i - b.i);
  } else {
    const por: Record<string, PalabraClave & { k: number; score: number }> = {};
    Object.keys(capTok).forEach((v) => (capTok[v] || []).forEach((t) => {
      if (!esContenido(t, he)) return;
      const c = (por[t[1]] = por[t[1]] || { t, n: C[t[1]] || 0, e: LX[t[1]] || {}, vs: [], k: 0, score: 0 });
      c.k++;
      if (!c.vs.includes(+v)) c.vs.push(+v);
    }));
    filologico = Object.values(por).map((c) => ({ ...c, score: (c.k * c.k) / Math.log(3 + (c.n || 1)) })).filter((c) => c.n < 2500).sort((a, b) => b.score - a.score).slice(0, 8);
  }

  // Teológico: el atributo de Dios que revela el pasaje
  const porS: Record<string, Atributo> = {};
  A.atributos.forEach((a) => a.H.concat(a.G).forEach((s) => { porS[s] = porS[s] || a; }));
  const atrDeVerso = (v: number) => {
    const tk = capTok[String(v)] || [];
    const cerca: string[] = [];
    for (let dv = -2; dv <= 2; dv++) (capTok[String(v + dv)] || []).forEach((t) => cerca.push(t[1]));
    const ss = tk.map((t) => t[1]);
    const formula = (ss.includes('H3541') && ss.includes('H559')) || ss.includes('H5002');
    const dios = ss.some((x) => deidad.has(x)) || formula || cerca.some((x) => deidad.has(x));
    if (!dios) return { dios: false, lista: [] as { a: Atributo; t: Token }[] };
    const dpos: number[] = [];
    tk.forEach((t, j) => { if (deidad.has(t[1])) dpos.push(j); });
    const cands: { a: Atributo; t: Token; j: number; dist: number }[] = [];
    tk.forEach((t, j) => {
      const a = porS[t[1]];
      if (!a) return;
      const dist = dpos.length ? Math.min(...dpos.map((d) => Math.abs(d - j))) : 9;
      if (a.id === 'revelacion' && dist > 3) return;
      cands.push({ a, t, j, dist });
    });
    cands.sort((x, y) => Number(x.dist > 4) - Number(y.dist > 4) || x.j - y.j);
    const out: { a: Atributo; t: Token }[] = [];
    cands.forEach((c) => { if (!out.some((o) => o.a === c.a)) out.push({ a: c.a, t: c.t }); });
    return { dios: true, lista: out };
  };
  const porA: Record<string, { a: Atributo; t: Token; vs: number[] }> = {};
  Object.keys(capTok).map(Number).forEach((v) => atrDeVerso(v).lista.forEach((c) => { const x = (porA[c.a.id] = porA[c.a.id] || { a: c.a, t: c.t, vs: [] }); x.vs.push(v); }));
  const enCapitulo = Object.values(porA).sort((a, b) => b.vs.length - a.vs.length);
  let teologico: Estudio['teologico'];
  if (capitulo) {
    const m = enCapitulo[0];
    teologico = { atributo: m?.a ?? null, palabra: m?.t ?? null, contexto: null, otros: enCapitulo.slice(1, 5).map((x) => x.a), enCapitulo, nombraDios: !!m };
  } else {
    const aqui = atrDeVerso(ver);
    if (aqui.lista.length) {
      teologico = { atributo: aqui.lista[0].a, palabra: aqui.lista[0].t, contexto: null, otros: aqui.lista.slice(1).map((c) => c.a), enCapitulo, nombraDios: aqui.dios };
    } else {
      const cerca = enCapitulo.map((x) => { const d = Math.min(...x.vs.map((v) => Math.abs(v - ver))); return { x, d, v: x.vs.find((v) => Math.abs(v - ver) === d) ?? null }; }).sort((a, b) => a.d - b.d)[0];
      teologico = { atributo: cerca?.x.a ?? null, palabra: cerca?.x.t ?? null, contexto: cerca?.v ?? null, otros: [], enCapitulo, nombraDios: aqui.dios };
    }
  }

  // Literario
  let cat = libro.cat || '';
  let sub = libro.sub || '';
  (libro.tramos || []).forEach((t) => { if (r.cap >= t[0] && r.cap <= t[1]) { cat = t[2]; sub = t[3]; } });
  let formas: Forma[] = [];
  const rasgos: string[] = [];
  let hemistiquios: [string, string] | null = null;
  if (capitulo) {
    numsVers.forEach((v) => { formas = formas.concat(formasDe(capTok[String(v)] || [], limpiar(capTxt[String(v)] || ''), v, deidad, LX, he)); });
    const cnt: Record<string, number> = {};
    Object.keys(capTok).forEach((v) => { const vist = new Set<string>(); (capTok[v] || []).forEach((t) => { if (esContenido(t, he) && !vist.has(t[1])) { vist.add(t[1]); cnt[t[1]] = (cnt[t[1]] || 0) + 1; } }); });
    const lw = Object.keys(cnt).filter((s) => cnt[s] >= 3 && (C[s] || 0) < 1500).sort((a, b) => cnt[b] - cnt[a]).slice(0, 4);
    if (lw.length) rasgos.push(`Palabras que se repiten a lo largo del capítulo (posibles palabras guía): ${lw.map((s) => `${LX[s]?.l || s} (${LX[s]?.x || ''}, ${cnt[s]} versículos)`).join('; ')}.`);
  } else {
    formas = formasDe(tokens, texto, 0, deidad, LX, he);
    if (he) {
      const k = tokens.findIndex((t) => /֑/.test(t[0])); // acento atnaj
      if (k >= 0 && k < tokens.length - 1) {
        hemistiquios = [textoTokens(tokens.slice(0, k + 1)), textoTokens(tokens.slice(k + 1))];
        rasgos.push(cat === 'Poesía' ? 'El acento atnaj divide el versículo en dos líneas (A ‖ B): compara cómo la segunda repite, contrasta o desarrolla la primera.' : 'El acento atnaj marca la pausa principal del versículo y lo divide en dos partes.');
      }
    } else {
      const con = [...new Set(tokens.filter((t) => CONECT[t[1]]).map((t) => CONECT[t[1]]))];
      if (con.length) rasgos.push(`Conectores del griego: ${con.join('; ')}.`);
    }
  }

  // Paralelos (Treasury of Scripture Knowledge)
  const parCap = par[String(r.cap)] || {};
  const cnt: Record<string, number> = {};
  const orden: string[] = [];
  (capitulo ? Object.keys(parCap) : [String(ver)]).forEach((v) => (parCap[v] || []).forEach((gr) => gr[1].forEach((x) => { if (!cnt[x]) { cnt[x] = 0; orden.push(x); } cnt[x]++; })));
  if (capitulo) orden.sort((a, b) => cnt[b] - cnt[a]);
  const paralelos = orden.slice(0, capitulo ? 10 : 12).map((x) => ({ ref: x, nombre: nombreRef(x), n: cnt[x] }));

  return {
    r,
    cita: textoCita(r),
    he,
    capitulo,
    texto,
    versiculos: capitulo ? numsVers.map((v) => ({ v, texto: limpiar(capTxt[String(v)] || ''), original: textoTokens(capTok[String(v)] || []) })) : [],
    tokens,
    totalVersiculos: numsVers.length,
    totalCapitulos: (idx[String(nl)] || []).length,
    historico: { libro, secciones: secs.map((x) => `Sección ${rango(r.libro, [x[0], x[1]], [x[2], x[3]])}`), parrafo, fuentes: L.fuentes || [] },
    filologico,
    teologico,
    literario: { categoria: cat, subgenero: sub, resumen: GEN_DESC[sub] || '', rasgos, formas, hemistiquios },
    paralelos,
    resumen: caps[String(nl)]?.[String(r.cap)] ?? null,
  };
}

/** Pasaje anterior o siguiente (versículo a versículo, o capítulo a capítulo). */
export function moverPasaje(e: Estudio, dir: 1 | -1, vpc: number[]): Referencia | null {
  const { r } = e;
  if (e.capitulo) {
    const c = r.cap + dir;
    return c >= 1 && c <= (vpc.length || e.totalCapitulos) ? { ...r, cap: c } : null;
  }
  let c = r.cap;
  let v = (r.ver ?? 1) + dir;
  if (v < 1) { c--; if (c < 1) return null; v = vpc[c - 1] ?? 1; }
  else if (v > e.totalVersiculos) { c++; if (vpc.length && c > vpc.length) return null; v = 1; }
  return { ...r, cap: c, ver: v };
}
