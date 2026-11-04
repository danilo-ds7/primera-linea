// Secciones de la pestaña Minería: exploración clásica (nube, frecuencia/TF-IDF, n-gramas, red de co-ocurrencia, LDA)
// y con Transformers (mapa de embeddings con t-SNE, clusters semánticos estilo BERTopic, mapa de atención).
import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Boton } from '@/components/ui/Boton';
import { Chip } from '@/components/ui/Chip';
import { Icono } from '@/components/ui/Icono';
import { Tarjeta } from '@/components/ui/Tarjeta';
import { Texto } from '@/components/ui/Texto';
import { ctfidf, Doc, frecuencias, kmedias, lda, matrizTfidf, ngramas, Opciones, pedidoRelaciones, rankingTfidf, redCoocurrencia, Relaciones, SISTEMA_MINERIA, Tema, terminos, tsne2 } from '@/data/mineria-core';
import { asistenteDisponible, embeddings, generarJson, MODELO, MODELO_EMB } from '@/services/asistente';
import { useTema } from '@/theme/ThemeProvider';
import { espacio, margen } from '@/theme/tokens';

import { Barras, estiloOriginal, Ficha, Mapa, MatrizRelaciones, nombreTermino, Nube, Red, Vista } from './Graficos';

export type Base = { titulo: string; docs: Doc[]; unidad: string; v: Vista; o: Opciones };
const useAncho = () => { const { width } = useWindowDimensions(); return Math.min(width, 680) - 2 * margen - 2 * espacio.l; };
/** Mínimos para que cada análisis sea coherente con el texto pedido. */
export const MIN_DOCS_TEMAS = 8;
export const MIN_DOCS_EMB = 6;

const pct = (x: number) => `${Math.round(x * 100)} %`;
const idiomaTxt = (v: Vista) => (v.idioma === 'es' ? 'español (RV1909)' : v.he ? 'hebreo (por lema)' : 'griego (por lema)');

// ---------- Exploración clásica ----------
export function Exploracion({ b, onTermino, onOpciones }: { b: Base; onTermino: (t: string) => void; onOpciones: (o: Opciones) => void }) {
  const ancho = useAncho();
  const [modo, setModo] = useState<'frec' | 'tfidf'>('frec');
  const [k, setK] = useState(4);
  const [temas, setTemas] = useState<{ clave: string; t: Tema[] } | null>(null);
  const [calculando, setCalculando] = useState(false);
  const T = terminos(b.docs, b.v.idioma, b.o);
  const frec = frecuencias(T);
  const tf = rankingTfidf(matrizTfidf(T));
  const bi = ngramas(T, 2), tri = ngramas(T, 3);
  const red = redCoocurrencia(T, 14);
  const claveTemas = `${b.titulo}|${b.v.idioma}|${b.o.stop}|${b.o.dominio}|${k}`;
  const nom = (t: string) => nombreTermino(t, b.v).p;
  const calcular = () => {
    setCalculando(true);
    setTimeout(() => { setTemas({ clave: claveTemas, t: lda(T, k, b.docs.length > 60 ? 120 : 200) }); setCalculando(false); }, 30);
  };
  const limpieza = (
    <View style={s.chips}>
      <Chip texto="Quitar palabras vacías" activo={b.o.stop} onPress={() => onOpciones({ ...b.o, stop: !b.o.stop })} />
      {b.v.idioma === 'es' ? <Chip texto="Quitar palabras del dominio" activo={b.o.dominio} onPress={() => onOpciones({ ...b.o, dominio: !b.o.dominio })} /> : null}
    </View>
  );
  if (!frec.length) return <Tarjeta>{limpieza}<Texto tono="tinta2">No hay texto para analizar en este idioma.</Texto></Tarjeta>;
  return (
    <>
      {limpieza}
      <Ficha g="G1" titulo="Nube de palabras" muestra={`Las palabras más repetidas en ${idiomaTxt(b.v)}. Tamaño = frecuencia.`} hallazgo={`Domina «${nom(frec[0][0])}» (${frec[0][1]} veces)${frec[2] ? `, seguida de «${nom(frec[1][0])}» y «${nom(frec[2][0])}»` : ''}.`} decision="Primera foto del texto: sirve para mirar, no para medir.">
        <Nube frec={frec} v={b.v} onTermino={onTermino} />
      </Ficha>
      <Ficha g="G2" titulo="Barras de frecuencia o TF-IDF" muestra="La versión cuantitativa de la nube. TF-IDF premia las palabras que distinguen a unos documentos de otros." hallazgo={`Por frecuencia: «${nom(frec[0][0])}». Por TF-IDF: «${nom(tf[0][0])}».`} decision={`Las palabras con TF-IDF alto marcan lo propio de cada ${b.unidad}; las frecuentes, el tema común.`}>
        <View style={s.chips}>
          <Chip texto="Frecuencia" activo={modo === 'frec'} onPress={() => setModo('frec')} />
          <Chip texto="TF-IDF" activo={modo === 'tfidf'} onPress={() => setModo('tfidf')} />
        </View>
        <Barras filas={(modo === 'frec' ? frec : tf).slice(0, 12)} v={b.v} formato={modo === 'frec' ? String : (x) => x.toFixed(2)} onTermino={onTermino} />
      </Ficha>
      {bi.length ? <Ficha g="G3" titulo="N-gramas" muestra="Frases de 2 y 3 términos que se repiten (después de limpiar)." hallazgo={bi[0] ? `La más repetida: «${bi[0][0].map(nom).join(' ')}» (${bi[0][1]} veces).` : 'Ninguna frase se repite dos veces.'} decision="Fórmulas y expresiones fijas del texto: pistas de estructura y de énfasis.">
        {[...tri.slice(0, 4), ...bi.slice(0, 8)].map(([g, n]) => (
          <View key={g.join('|')} style={s.fila}>
            <Texto style={[estiloOriginal(b.v, 15), { flex: 1 }]}>{g.map(nom).join(' ')}</Texto>
            <Texto v="etiqueta" tono="tinta2">{n}</Texto>
          </View>
        ))}
      </Ficha> : null}
      {red.aristas.length >= 2 ? <Ficha g="G4" titulo="Red de co-ocurrencia" muestra={`Qué términos aparecen en el mismo ${b.unidad}. Nodo grande = frecuente; línea gruesa = juntos muchas veces.`} hallazgo={red.aristas[0] ? `La pareja más fuerte: «${nom(red.nodos[red.aristas[0].a].t)}» – «${nom(red.nodos[red.aristas[0].b].t)}» (${red.aristas[0].w} ${b.unidad}s).` : 'Pocas co-ocurrencias repetidas.'} decision="Ideas que el texto une: conexiones para seguir con pasajes paralelos.">
        <Red nodos={red.nodos} aristas={red.aristas} v={b.v} ancho={ancho} />
      </Ficha> : null}
      {b.docs.length >= MIN_DOCS_TEMAS ? <Ficha g="G5" titulo="Temas con LDA" muestra={`Grupos de palabras que tienden a aparecer juntas, armados solo con conteos (cada ${b.unidad} mezcla temas).`} hallazgo={temas?.clave === claveTemas ? `${temas.t.length} temas; el mayor reúne el ${pct(temas.t[0]?.peso ?? 0)} de las palabras.` : undefined} decision="Con textos cortos, contar no basta: para agrupar por significado están los embeddings (Transformers).">
        <View style={s.chips}>{[3, 4, 5].map((n) => <Chip key={n} texto={`${n} temas`} activo={k === n} onPress={() => setK(n)} />)}</View>
        {temas?.clave === claveTemas ? temas.t.map((t, i) => (
          <View key={i} style={{ gap: 4, marginTop: 4 }}>
            <Texto v="etiqueta" tono="tinta2">{`Tema ${i + 1} · ${pct(t.peso)}${t.docs.length ? ` · ${t.docs.length} ${b.unidad}s` : ''}`}</Texto>
            <View style={s.chips}>{t.palabras.slice(0, 6).map(([w]) => <Chip key={w} texto={nom(w)} />)}</View>
          </View>
        )) : <Boton tipo="secundario" texto={calculando ? 'Calculando…' : 'Calcular temas'} cargando={calculando} onPress={calcular} />}
      </Ficha> : null}
      <NoAplica motivos={[
        !bi.length && 'N-gramas: ninguna frase se repite en este texto.',
        red.aristas.length < 2 && `Red de co-ocurrencia: pocas palabras aparecen juntas en más de un ${b.unidad}.`,
        b.docs.length < MIN_DOCS_TEMAS && `Temas con LDA: necesita al menos ${MIN_DOCS_TEMAS} ${b.unidad}s (hay ${b.docs.length}); prueba con un capítulo más largo o un libro.`,
      ]} />
    </>
  );
}

// ---------- Con Transformers ----------
type Emb = { clave: string; E: number[][]; Y: [number, number][] };
export function Transformers({ b, emb, setEmb }: { b: Base; emb: Emb | null; setEmb: (e: Emb) => void }) {
  const { c } = useTema();
  const ancho = useAncho();
  const [cargando, setCargando] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sel, setSel] = useState(0);
  const [rel, setRel] = useState<{ clave: string; r: Relaciones } | null>(null);
  const clave = `${b.titulo}|${b.v.idioma}`;
  const E = emb?.clave === clave ? emb : null;
  const T = terminos(b.docs, b.v.idioma, b.o);
  const textoDoc = (d: Doc) => (b.v.idioma === 'es' ? d.es : d.or.map((t) => t.f).join(' '));
  const correr = async (que: string, f: () => Promise<void>) => {
    setCargando(que); setError(null);
    try { await f(); } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo completar.'); } finally { setCargando(null); }
  };

  if (!asistenteDisponible) {
    return (
      <Tarjeta>
        <Icono nombre="chispa" color={c.acento} tam={28} />
        <Texto v="titular">Los Transformers usan Gemini</Texto>
        <Texto tono="tinta2">Mapa de embeddings, clusters semánticos y mapa de atención. Se activan con la clave de Gemini: aistudio.google.com → Get API key, y pegarla en movil/.env como EXPO_PUBLIC_GEMINI_KEY.</Texto>
      </Tarjeta>
    );
  }
  const k = Math.max(2, Math.min(5, Math.round(b.docs.length / 6)));
  const grupos = E ? kmedias(E.E, k) : [];
  const desc = E ? ctfidf(T, grupos, k, 5) : [];
  const nom = (t: string) => nombreTermino(t, b.v).p;
  const s0 = Math.min(sel, b.docs.length - 1);
  const claveRel = `${clave}|${s0}`;
  const calcularEmb = () => correr('emb', async () => {
    const V = await embeddings(b.docs.map(textoDoc));
    setEmb({ clave, E: V, Y: tsne2(V) });
  });

  return (
    <>
      {error ? <Tarjeta><Texto style={{ color: '#ef4444' }}>{error}</Texto></Tarjeta> : null}
      {b.docs.length < MIN_DOCS_EMB ? null : !E ? (
        <Tarjeta>
          <Texto tono="tinta2">{`Cada ${b.unidad} se convierte en un vector de significado (embedding, ${MODELO_EMB}) en ${idiomaTxt(b.v)}.`}</Texto>
          <Boton texto={`Calcular embeddings (${b.docs.length} ${b.unidad}s)`} icono="chispa" cargando={cargando === 'emb'} onPress={calcularEmb} />
        </Tarjeta>
      ) : (
        <>
          <Ficha g="G6" titulo="Mapa de embeddings (t-SNE)" muestra={`Cada punto es un ${b.unidad}; los de significado parecido quedan juntos aunque usen palabras distintas. Color = cluster.`} hallazgo={`${b.docs.length} ${b.unidad}s en ${k} clusters de significado.`} decision="Ver el texto como territorios: qué partes hablan de lo mismo.">
            <Mapa puntos={E.Y} grupos={grupos} etiquetas={b.docs.map((d) => d.id)} ancho={ancho} marcado={s0} onPunto={setSel} />
          </Ficha>
          <Ficha g="G7" titulo="Clusters semánticos (BERTopic)" muestra="Los grupos del mapa (embeddings agrupados con k-medias), descritos con sus palabras más representativas (c-TF-IDF)." hallazgo={`El mayor reúne ${Math.max(...desc.map((_, j) => grupos.filter((g) => g === j).length))} ${b.unidad}s.`} decision="Temas más coherentes que LDA: secciones del texto por significado.">
            {desc.map((w, j) => {
              const miembros = b.docs.filter((_, i) => grupos[i] === j);
              return (
                <View key={j} style={{ gap: 4, marginBottom: 6 }}>
                  <Texto v="etiqueta" tono="tinta2">{`Cluster ${j + 1} · ${miembros.length} ${b.unidad}s: ${miembros.slice(0, 10).map((d) => d.id).join(', ')}${miembros.length > 10 ? '…' : ''}`}</Texto>
                  <View style={s.chips}>{w.map(([t]) => <Chip key={t} texto={nom(t)} />)}</View>
                </View>
              );
            })}
          </Ficha>
        </>
      )}
      {b.unidad === 'versículo' ? <Ficha g="G8" titulo="Mapa de atención" muestra="Qué palabras del versículo pesan al entender cada palabra. Fila = palabra que consulta; columna = palabra consultada." hallazgo={rel?.clave === claveRel && rel.r.pares[0] ? `${rel.r.tokens[rel.r.pares[0].de]} → ${rel.r.tokens[rel.r.pares[0].a]}: ${rel.r.pares[0].motivo}` : undefined} decision="Pesos estimados por el modelo de lenguaje a partir del texto; no son los pesos internos ni una explicación causal.">
        {(
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
              {b.docs.slice(0, 200).map((d, i) => <Chip key={d.id} texto={d.etiqueta} activo={i === s0} onPress={() => setSel(i)} />)}
            </ScrollView>
            <Texto style={[estiloOriginal(b.v, 15), b.v.idioma === 'or' && b.v.he && { textAlign: 'right', writingDirection: 'rtl' }]}>{textoDoc(b.docs[s0])}</Texto>
            {rel?.clave === claveRel ? (
              <>
                <ScrollView horizontal><MatrizRelaciones tokens={rel.r.tokens} pares={rel.r.pares} v={b.v} ancho={ancho} /></ScrollView>
                {rel.r.pares.slice(0, 6).map((p, i) => <Texto key={i} v="cuerpoChico" tono="tinta2">{`${rel.r.tokens[p.de] ?? '?'} → ${rel.r.tokens[p.a] ?? '?'} (${p.peso.toFixed(2)}): ${p.motivo}`}</Texto>)}
              </>
            ) : <Boton tipo="secundario" texto="Calcular el mapa de atención" cargando={cargando === 'rel'} onPress={() => correr('rel', async () => { const r = await generarJson<Relaciones>(SISTEMA_MINERIA, pedidoRelaciones(b.docs[s0], b.v.idioma)); const n = r.tokens?.length ?? 0; setRel({ clave: claveRel, r: { tokens: r.tokens ?? [], pares: (r.pares ?? []).filter((p) => p.de < n && p.a < n) } }); })} />}
          </>
        )}
      </Ficha> : null}
      <NoAplica motivos={[
        b.docs.length < MIN_DOCS_EMB && `Mapa de embeddings y clusters: necesitan al menos ${MIN_DOCS_EMB} ${b.unidad}s (hay ${b.docs.length}).`,
        b.unidad !== 'versículo' && 'Mapa de atención: se calcula por versículo; elige un capítulo (por ejemplo «Juan 1»).',
      ]} />
      <Texto v="etiqueta" tono="tinta3" style={{ textAlign: 'center' }}>{`Transformers: ${MODELO_EMB} (embeddings) y ${MODELO} (atención). Resultados generados por IA: verifícalos con el texto bíblico.`}</Texto>
    </>
  );
}

/** Análisis que no son coherentes con el texto elegido, con su motivo. */
function NoAplica({ motivos }: { motivos: (string | false)[] }) {
  const l = motivos.filter((m): m is string => !!m);
  if (!l.length) return null;
  return (
    <Tarjeta vidrio={false}>
      <Texto v="sobretitulo" tono="tinta2">No aplican a este texto</Texto>
      {l.map((m) => <Texto key={m} v="cuerpoChico" tono="tinta2">{`• ${m}`}</Texto>)}
    </Tarjeta>
  );
}

const s = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.s, minHeight: 30 },
});
