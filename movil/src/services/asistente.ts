// Asistente de estudio con IA (Google Gemini).
// Dos formas de conectarlo (ver movil/README.md):
//  1) Servidor intermedio (recomendado para publicar): EXPO_PUBLIC_ASISTENTE_URL apunta al Worker de movil/servidor/,
//     que guarda la clave de Gemini. La clave nunca viaja dentro de la app.
//  2) Directo, solo para probar en Expo Go: EXPO_PUBLIC_GEMINI_KEY en movil/.env (la clave queda dentro de la app).
import { armarEstudio, Estudio, lexico } from '@/data/estudio';
import { leerCita, textoCita } from '@/data/libros';

const URL_SERVIDOR = process.env.EXPO_PUBLIC_ASISTENTE_URL ?? '';
const CLAVE = process.env.EXPO_PUBLIC_GEMINI_KEY ?? '';
export const MODELO = process.env.EXPO_PUBLIC_GEMINI_MODELO || 'gemini-flash-latest';
export const asistenteDisponible = Boolean(URL_SERVIDOR || CLAVE);

export type Mensaje = { rol: 'usuario' | 'asistente'; texto: string };

export const SISTEMA = `Eres el asistente de estudio bíblico de «Yada · Conociendo al Dios de la Biblia», de Danilo Gómez Correa.
Respondes en español, breve y claro, para alguien que estudia la Biblia en serio.
Método de Yada:
- La Biblia interpreta la Biblia: busca la coherencia interna de la Escritura; los textos claros iluminan a los menos claros; nunca el versículo aislado.
- Cuatro miradas: histórica (autor, fecha, contexto), filológica (palabras del original, sentido en el pasaje; evita la falacia de la raíz), teológica (qué atributo de Dios se revela y cómo armoniza con sus otros atributos y con toda la Biblia) y literaria (género: narrativa, poesía o discurso en prosa, y sus rasgos).
- Primero conocer al Autor: el Dios de Israel y la armonía de sus atributos.
Reglas:
- Cita la Biblia en Reina-Valera 1909 o 1960 e indica siempre la versión. El hebreo y el griego van con su transliteración y, si lo tienes, el número Strong.
- Trata todas las posturas y autores con neutralidad, sin calificar tradiciones; si hay interpretaciones distintas, exponlas lado a lado con el texto bíblico como criterio.
- No inventes fuentes, citas ni datos. Si no estás seguro, dilo. Usa primero los datos del pasaje que te entrega la app.
- Formato: párrafos cortos y listas con «- » cuando ayuden; **negrita** solo para lo esencial. Sin tablas.`;

/** Contexto del pasaje armado con los datos de la app (texto, original con Strong, paralelos). */
export async function contextoDe(cita: string): Promise<string> {
  const r = leerCita(cita);
  if (!r) return '';
  let e: Estudio;
  try {
    e = await armarEstudio(r);
  } catch {
    return `Pasaje: ${textoCita(r)} (sin datos guardados en el teléfono).`;
  }
  const partes = [`Pasaje: ${e.cita}`];
  if (e.capitulo) partes.push(`Texto (RV1909):\n${e.versiculos.slice(0, 60).map((v) => `${v.v} ${v.texto}`).join('\n')}`);
  else partes.push(`Texto (RV1909): ${e.texto}`);
  if (e.tokens.length) {
    try {
      const lx = await lexico(e.he ? 'H' : 'G');
      const or = e.tokens.slice(0, 40).map((t) => { const s = t[1].split('/')[0].replace(/[a-z]+$/, ''); const l = lx[s]; return `${t[0]} [${s}${l?.x ? ` ${l.x}` : ''}${l?.df ? `: ${l.df.slice(0, 60)}` : ''}]`; });
      partes.push(`Original (${e.he ? 'hebreo, Leningrado' : 'griego, SBL'}): ${or.join(' · ')}`);
    } catch { /* sin léxico */ }
  }
  if (e.literario.categoria) partes.push(`Género: ${e.literario.categoria}${e.literario.subgenero ? ` · ${e.literario.subgenero}` : ''}`);
  if (e.teologico.atributo) partes.push(`Atributo de Dios señalado por la app: ${e.teologico.atributo.n}`);
  if (e.historico.libro.autor || e.historico.libro.fecha) partes.push(`Libro: autor ${e.historico.libro.autor ?? '—'}; fecha ${e.historico.libro.fecha ?? '—'}`);
  if (e.paralelos.length) partes.push(`Pasajes paralelos (Treasury of Scripture Knowledge): ${e.paralelos.slice(0, 12).map((p) => p.nombre).join('; ')}`);
  return partes.join('\n');
}

type Contenido = { role: 'user' | 'model'; parts: { text: string }[] };

/** Envía la conversación y devuelve la respuesta del asistente. */
export async function preguntar(mensajes: Mensaje[], contexto: string): Promise<string> {
  if (!asistenteDisponible) throw new Error('El asistente aún no está activado.');
  const sistema = contexto ? `${SISTEMA}\n\nDatos del pasaje abierto en la app:\n${contexto}` : SISTEMA;
  const contents: Contenido[] = mensajes.map((m) => ({ role: m.rol === 'usuario' ? 'user' : 'model', parts: [{ text: m.texto }] }));
  let res: Response;
  try {
    res = URL_SERVIDOR
      ? await fetch(URL_SERVIDOR, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sistema, contents, modelo: MODELO }) })
      : await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:generateContent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': CLAVE },
          body: JSON.stringify({ system_instruction: { parts: [{ text: sistema }] }, contents, generationConfig: { temperature: 0.4, maxOutputTokens: 1500 } }),
        });
  } catch {
    throw new Error('Sin conexión: el asistente necesita internet.');
  }
  if (res.status === 429) throw new Error('Se alcanzó el límite gratuito de consultas por ahora. Intenta en unos minutos.');
  if (!res.ok) throw new Error(`El asistente no respondió (${res.status}). Revisa la clave o el modelo en movil/.env.`);
  const j = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[]; texto?: string };
  const texto = j.texto ?? j.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
  if (!texto.trim()) throw new Error('El asistente no devolvió respuesta. Intenta reformular la pregunta.');
  return texto.trim();
}
