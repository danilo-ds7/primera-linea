// Morfología en español a partir de los códigos de Open Scriptures (hebreo) y del SBL (griego). Portado de la app web.

const G_CASO: Record<string, string> = { N: 'nominativo', G: 'genitivo', D: 'dativo', A: 'acusativo', V: 'vocativo' };
const G_NUM: Record<string, string> = { S: 'singular', P: 'plural' };
const G_GEN: Record<string, string> = { M: 'masculino', F: 'femenino', N: 'neutro' };
const G_TIEMPO: Record<string, string> = { P: 'presente', I: 'imperfecto', F: 'futuro', A: 'aoristo', R: 'perfecto', L: 'pluscuamperfecto' };
const G_VOZ: Record<string, string> = { A: 'activa', M: 'media', P: 'pasiva', E: 'media o pasiva', D: 'media deponente', O: 'pasiva deponente', N: 'media o pasiva deponente', Q: 'activa impersonal', X: 'sin voz' };
const G_MODO: Record<string, string> = { I: 'indicativo', S: 'subjuntivo', O: 'optativo', M: 'imperativo', N: 'infinitivo', P: 'participio', R: 'participio con sentido imperativo' };
const G_POS: Record<string, string> = { N: 'Sustantivo', A: 'Adjetivo', T: 'Artículo', P: 'Pronombre personal', R: 'Pronombre relativo', C: 'Pronombre recíproco', D: 'Pronombre demostrativo', K: 'Pronombre correlativo', I: 'Pronombre interrogativo', X: 'Pronombre indefinido', Q: 'Pronombre correlativo o interrogativo', F: 'Pronombre reflexivo', S: 'Pronombre posesivo' };
const G_SIMPLE: Record<string, string> = { PREP: 'Preposición', CONJ: 'Conjunción', COND: 'Conjunción condicional', ADV: 'Adverbio', PRT: 'Partícula', INJ: 'Interjección', HEB: 'Palabra hebrea transliterada', ARAM: 'Palabra aramea transliterada' };

function nominal(t: string): string {
  const m = (t || '').match(/^(\d)?([NGDAV])?([SP])?([MFN])?/);
  if (!m) return '';
  const out: string[] = [];
  if (m[1]) out.push(`${m[1]}.ª persona`);
  if (m[2]) out.push(G_CASO[m[2]]);
  if (m[3]) out.push(G_NUM[m[3]]);
  if (m[4]) out.push(G_GEN[m[4]]);
  return out.join(' ');
}

export function morfGr(code?: string): string {
  if (!code) return '';
  const p = code.split('-');
  const b = p[0];
  if (G_SIMPLE[b]) {
    let x = G_SIMPLE[b];
    if (p[1] === 'N') x += ' negativa';
    else if (p[1] === 'I') x += ' interrogativa';
    else if (p[1] === 'C') x += ' comparativo';
    else if (p[1] === 'S') x += ' superlativo';
    return x;
  }
  if (b === 'V') {
    const m = (p[1] || '').match(/^(2?)([PIFARL])([A-Z])([A-Z])$/);
    if (!m) return 'Verbo';
    let d = `Verbo, ${m[1] ? 'segundo ' : ''}${G_TIEMPO[m[2]]} ${G_VOZ[m[3]] || ''}, ${G_MODO[m[4]] || ''}`;
    if (p[2]) d += /^\d/.test(p[2]) ? `, ${p[2][0]}.ª persona ${G_NUM[p[2][1]] || ''}` : `, ${nominal(p[2])}`;
    return d;
  }
  if (b === 'N' && p[1] === 'PRI') return 'Nombre propio indeclinable';
  if (p[1] === 'NUI') return 'Numeral indeclinable';
  if (/I$/.test(p[1] || '') && (p[1] || '').length <= 3 && !G_CASO[(p[1] || '')[0]]) return `${G_POS[b] || 'Palabra'} indeclinable`;
  const r = nominal(p[1]);
  return (G_POS[b] || b) + (r ? `, ${r}` : '') + (p[2] === 'C' ? ', comparativo' : p[2] === 'S' ? ', superlativo' : '');
}

const H_TALLO: Record<string, string> = { q: 'qal', N: 'nifal', p: 'piel', P: 'pual', h: 'hifil', H: 'hofal', t: 'hitpael', o: 'polel', O: 'polal', r: 'hitpolel', m: 'poel', M: 'poal', k: 'palel', K: 'pulal', Q: 'qal pasivo', l: 'pilpel', L: 'polpal', f: 'hitpalpel', D: 'nitpael', j: 'pealal', i: 'pilel', u: 'hotpaal', c: 'tifil', v: 'hishtafel', w: 'nitpalel', y: 'nitpoel', z: 'hitpoel' };
const A_TALLO: Record<string, string> = { q: 'peal', Q: 'peil', u: 'hitpeel', p: 'pael', P: 'itpaal', M: 'hitpaal', a: 'afel', h: 'hafel', s: 'safel', e: 'shafel', H: 'hofal', i: 'itpeel', t: 'hishtafel', v: 'ishtafel', w: 'hitafel', o: 'polel', z: 'itpoel', r: 'hitpolel', f: 'hitpalpel', b: 'hefal', c: 'tifel', m: 'poel', l: 'palpel', L: 'itpalpel', O: 'itpolel', G: 'itafal' };
const H_TIPO: Record<string, string> = { p: 'perfecto (qatal)', q: 'perfecto consecutivo (weqatal)', i: 'imperfecto (yiqtol)', w: 'imperfecto consecutivo (wayyiqtol)', h: 'cohortativo', j: 'yusivo', v: 'imperativo', r: 'participio activo', s: 'participio pasivo', a: 'infinitivo absoluto', c: 'infinitivo constructo' };
const H_GEN: Record<string, string> = { m: 'masculino', f: 'femenino', c: 'común', b: 'masculino o femenino' };
const H_NUM: Record<string, string> = { s: 'singular', p: 'plural', d: 'dual' };
const H_EST: Record<string, string> = { a: 'absoluto', c: 'constructo', d: 'determinado' };

function pgn(t: string): string {
  const out: string[] = [];
  const c = Array.from(t || '');
  let i = 0;
  if (/\d/.test(c[i] || '')) out.push(`${c[i++]}.ª persona`);
  if (H_GEN[c[i]]) out.push(H_GEN[c[i++]]);
  if (H_NUM[c[i]]) out.push(H_NUM[c[i++]]);
  if (H_EST[c[i]]) out.push(H_EST[c[i++]]);
  return out.join(' ');
}

function segHe(s: string, aram: boolean): string {
  const p = s[0];
  const r = s.slice(1);
  let q: string;
  switch (p) {
    case 'V':
      q = pgn(r.slice(2));
      return `Verbo ${(aram ? A_TALLO : H_TALLO)[r[0]] || ''}, ${H_TIPO[r[1]] || ''}${q ? `, ${q}` : ''}`;
    case 'N':
      if (r[0] === 'p') return `Nombre propio${r[1] === 'l' ? ' de lugar' : r[1] === 't' ? ' (título)' : ''}`;
      q = pgn(r.slice(1));
      return `${r[0] === 'g' ? 'Gentilicio' : 'Sustantivo'}${q ? `, ${q}` : ''}`;
    case 'A':
      q = pgn(r.slice(1));
      return `${({ a: 'Adjetivo', c: 'Número cardinal', o: 'Número ordinal', g: 'Adjetivo gentilicio' } as Record<string, string>)[r[0]] || 'Adjetivo'}${q ? `, ${q}` : ''}`;
    case 'R':
      return r === 'd' ? 'Preposición con artículo' : 'Preposición';
    case 'C':
      return 'Conjunción';
    case 'D':
      return 'Adverbio';
    case 'T':
      return ({ a: 'Partícula afirmativa', d: 'Artículo', e: 'Partícula exhortativa', i: 'Partícula interrogativa', j: 'Interjección', m: 'Partícula demostrativa', n: 'Partícula negativa', o: 'Marca de objeto directo', r: 'Partícula relativa' } as Record<string, string>)[r[0]] || 'Partícula';
    case 'P':
      q = pgn(r.slice(1));
      return `Pronombre ${({ d: 'demostrativo', f: 'indefinido', i: 'interrogativo', p: 'personal', r: 'relativo' } as Record<string, string>)[r[0]] || ''}${q ? `, ${q}` : ''}`;
    case 'S':
      if (r[0] === 'p') {
        q = pgn(r.slice(1));
        return `Sufijo pronominal${q ? `, ${q}` : ''}`;
      }
      return ({ d: 'Sufijo direccional', h: 'He paragógica', n: 'Nun paragógica' } as Record<string, string>)[r[0]] || 'Sufijo';
  }
  return s;
}

export function morfHe(code?: string): string {
  if (!code) return '';
  const aram = code[0] === 'A';
  return code.slice(1).split('/').map((s) => segHe(s, aram)).join(' + ') + (aram ? ' (arameo)' : '');
}

/** Segmento principal (sustantivo, verbo o adjetivo) de un código hebreo compuesto. */
export function segPrincipal(m?: string): string {
  const segs = (m || '').slice(1).split('/');
  return segs.find((s) => /^[NVA]/.test(s)) ?? segs[segs.length - 1] ?? '';
}
