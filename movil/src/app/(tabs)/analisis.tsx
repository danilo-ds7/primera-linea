// Análisis: minería de texto bíblico según «Arquitecturas de atención y Transformers» (Gómez, 2026), en español (RV1909)
// y en el original (hebreo o griego por lema). Clásica: nube, frecuencia/TF-IDF, n-gramas, red de co-ocurrencia, LDA.
// Transformers: mapa de embeddings (t-SNE), clusters semánticos (BERTopic) y mapa de atención.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Exploracion, Transformers } from '@/components/mineria/Secciones';
import { Chip } from '@/components/ui/Chip';
import { AvisoConexion, EstadoVacio, Esqueleto } from '@/components/ui/Estados';
import { Icono } from '@/components/ui/Icono';
import { Pantalla } from '@/components/ui/Pantalla';
import { Tarjeta } from '@/components/ui/Tarjeta';
import { Texto } from '@/components/ui/Texto';
import { cargarCorpus, Corpus, mapaLemas } from '@/data/mineria';
import { formasEs, Opciones } from '@/data/mineria-core';
import { useTema } from '@/theme/ThemeProvider';
import { alturaBoton, espacio, fuentes, radio } from '@/theme/tokens';

const EJEMPLOS = ['Juan 1', 'Salmos 23', 'Levítico 23', 'Rut', 'Romanos 8', 'Isaías 53'];

export default function Analisis() {
  const { c } = useTema();
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string }>();
  const [q, setQ] = useState(params.q ?? 'Juan 1');
  const [pedido, setPedido] = useState(params.q ?? 'Juan 1');
  const [corpus, setCorpus] = useState<{ q: string; c: Corpus | null; error?: boolean } | null>(null);
  const [idioma, setIdioma] = useState<'es' | 'or'>('es');
  const [o, setO] = useState<Opciones>({ stop: true, dominio: true });
  const [sec, setSec] = useState<'clasica' | 'transformers'>('clasica');
  const [emb, setEmb] = useState<{ clave: string; E: number[][]; Y: [number, number][] } | null>(null);

  // Si llega un pasaje desde otra pantalla (?q=Juan 1), se analiza ese.
  const [ultimoParam, setUltimoParam] = useState(params.q);
  if (params.q && params.q !== ultimoParam) { setUltimoParam(params.q); setQ(params.q); setPedido(params.q); }

  useEffect(() => {
    let vivo = true;
    cargarCorpus(pedido).then((x) => { if (vivo) setCorpus({ q: pedido, c: x }); }).catch(() => { if (vivo) setCorpus({ q: pedido, c: null, error: true }); });
    return () => { vivo = false; };
  }, [pedido]);
  const actual = corpus?.q === pedido ? corpus : null;
  const cp = actual?.c ?? null;

  const abrir = (x: string) => { setQ(x); setPedido(x); };
  // Tocar un término del original abre su ficha (lema, forma, diccionarios)
  const verTermino = (t: string) => { if (idioma === 'or') router.push({ pathname: '/palabra/[strong]', params: { strong: t } }); };
  const base = cp ? { titulo: cp.titulo, docs: cp.docs, unidad: cp.unidad, v: { idioma, he: cp.he, lemas: mapaLemas(cp.docs), formas: formasEs(cp.docs) }, o } : null;

  return (
    <Pantalla escena="tenue">
      <View style={{ gap: 4, marginTop: espacio.l }}>
        <Texto v="sobretitulo" tono="tinta2">Análisis · minería de texto</Texto>
        <Texto v="titulo1" accessibilityRole="header">Del texto al conocimiento</Texto>
        <Texto tono="tinta2">Un capítulo o un libro, en español y en el idioma original.</Texto>
      </View>
      <AvisoConexion />
      <View style={[s.buscador, { backgroundColor: c.superficie, borderColor: c.linea }]}>
        <Icono nombre="libro" color={c.tinta2} />
        <TextInput value={q} onChangeText={setQ} onSubmitEditing={() => abrir(q)} placeholder="Capítulo (Juan 1) o libro (Rut)" placeholderTextColor={c.tinta3} returnKeyType="go" autoCorrect={false} maxFontSizeMultiplier={1.3} accessibilityLabel="Capítulo o libro para analizar" style={[s.input, { color: c.tinta }]} />
      </View>
      <View style={s.chips}>{EJEMPLOS.map((e) => <Chip key={e} texto={e} activo={pedido === e} onPress={() => abrir(e)} />)}</View>

      {!actual ? <Tarjeta><Esqueleto alto={22} /><Esqueleto alto={22} /><Esqueleto alto={22} ancho={200} /></Tarjeta> : null}
      {actual && !cp ? (actual.error ? <EstadoVacio imagen="red" titulo="Sin conexión" texto="Este libro aún no está guardado en el teléfono. Ábrelo una vez con internet." /> : <EstadoVacio imagen="busqueda" titulo="No reconozco ese texto" texto="Escribe un capítulo («Juan 1», «Sal 23») o un libro completo («Rut», «Romanos»)." />) : null}

      {cp && base ? (
        <>
          <Tarjeta>
            <Texto v="titulo2">{cp.titulo}</Texto>
            <Texto v="etiqueta" tono="tinta2">{`${cp.docs.length} ${cp.unidad}s · cada ${cp.unidad} es un documento`}</Texto>
            <View style={s.par} accessibilityRole="tablist">
              <Chip texto="Español · RV1909" activo={idioma === 'es'} onPress={() => setIdioma('es')} lleno />
              <Chip texto={cp.he ? 'Hebreo · עִבְרִית' : 'Griego · ἑλληνική'} activo={idioma === 'or'} onPress={() => setIdioma('or')} lleno />
            </View>
          </Tarjeta>
          <View style={s.par} accessibilityRole="tablist">
            <Chip texto="Clásica" activo={sec === 'clasica'} onPress={() => setSec('clasica')} lleno />
            <Chip texto="Transformers" activo={sec === 'transformers'} onPress={() => setSec('transformers')} lleno />
          </View>
          {sec === 'clasica' ? <Exploracion b={base} onTermino={verTermino} onOpciones={setO} /> : <Transformers b={base} emb={emb} setEmb={setEmb} />}
          <Texto v="etiqueta" tono="tinta3">Marco: «Arquitecturas de atención y Transformers» (Gómez, 2026). Textos de dominio público: Reina-Valera 1909, Códice de Leningrado, SBL Greek New Testament.</Texto>
        </>
      ) : null}
    </Pantalla>
  );
}

const s = StyleSheet.create({
  buscador: { flexDirection: 'row', alignItems: 'center', gap: espacio.s, height: alturaBoton, borderRadius: radio.boton, borderWidth: 1, paddingHorizontal: espacio.l },
  input: { flex: 1, fontFamily: fuentes.sans, fontSize: 16, height: '100%' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
  par: { flexDirection: 'row', gap: espacio.s },
});
