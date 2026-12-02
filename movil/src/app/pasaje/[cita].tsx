// Pasaje: texto, original tocable, cuatro lecturas y pasajes paralelos. Es la tarea principal de la app.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ReactNode, useEffect, useState } from 'react';
import { Animated, Pressable, Share, StyleSheet, TextInput, View } from 'react-native';

import { Boton } from '@/components/ui/Boton';
import { Chip } from '@/components/ui/Chip';
import { Icono, NombreIcono } from '@/components/ui/Icono';
import { AvisoConexion, EstadoVacio, Esqueleto } from '@/components/ui/Estados';
import { Pantalla } from '@/components/ui/Pantalla';
import { Tarjeta } from '@/components/ui/Tarjeta';
import { Texto } from '@/components/ui/Texto';
import { armarEstudio, Estudio, indiceCapitulos, moverPasaje, Paralelo, textoRV, Token } from '@/data/estudio';
import { SinConexion } from '@/data/fuente';
import { leerCita, nombreRef, textoCita } from '@/data/libros';
import { agregarReciente, guardar, quitar, useAlmacen } from '@/services/almacen';
import { COLORES_MARCA, colorMarca, marcar, useMarcas } from '@/services/marcas';
import { useTema } from '@/theme/ThemeProvider';
import { espacio, fuentes, movimiento, radio, tipo } from '@/theme/tokens';

type Lectura = 'historico' | 'filologico' | 'teologico' | 'literario';
const LECTURAS: { k: Lectura; nombre: string }[] = [
  { k: 'historico', nombre: 'Histórico' },
  { k: 'filologico', nombre: 'Filológico' },
  { k: 'teologico', nombre: 'Teológico' },
  { k: 'literario', nombre: 'Literario' },
];

export default function Pasaje() {
  const { cita } = useLocalSearchParams<{ cita: string }>();
  const router = useRouter();
  const { c } = useTema();
  const { guardados } = useAlmacen();
  const { marcas } = useMarcas();
  const [res, setRes] = useState<{ clave: string; e?: Estudio; error?: 'red' | 'cita'; mensaje?: string } | null>(null);
  const [intento, setIntento] = useState(0);
  const [vista, setVista] = useState<'es' | 'or'>('es');
  const [lectura, setLectura] = useState<Lectura>('historico');
  const [vpc, setVpc] = useState<number[]>([]);
  const [op] = useState(() => new Animated.Value(1));

  const citaCruda = decodeURIComponent(cita ?? '');
  const ref = leerCita(citaCruda);
  const citaTxt = ref ? textoCita(ref) : citaCruda;
  const guardado = guardados.some((g) => g.cita === citaTxt);
  const clave = `${citaTxt}#${intento}`;

  useEffect(() => {
    const r = leerCita(citaCruda);
    if (!r) return;
    let vivo = true;
    armarEstudio(r)
      .then((x) => { if (vivo) { setRes({ clave, e: x }); agregarReciente(x.cita); } })
      .catch((err: unknown) => { if (vivo) setRes({ clave, error: err instanceof SinConexion ? 'red' : 'cita', mensaje: err instanceof Error ? err.message : 'No se pudo preparar el estudio.' }); });
    indiceCapitulos().then((i) => { if (vivo) setVpc(i[String(r.nl)] ?? []); }).catch(() => {});
    return () => { vivo = false; };
  }, [citaCruda, clave]);

  // Estado derivado: cargando hasta que llega el resultado de esta cita
  const actual = res?.clave === clave ? res : null;
  const e = actual?.e ?? null;
  const error: 'red' | 'cita' | null = !ref ? 'cita' : actual?.error ?? null;
  const mensaje = !ref ? 'No reconozco esa cita.' : actual?.mensaje ?? '';
  const cargar = () => setIntento((n) => n + 1);

  const cambiarLectura = (k: Lectura) => {
    Animated.timing(op, { toValue: 0, duration: movimiento.rapido / 2, useNativeDriver: true }).start(() => {
      setLectura(k);
      Animated.timing(op, { toValue: 1, duration: movimiento.normal, useNativeDriver: true }).start();
    });
  };
  const ir = (r: string) => router.push(`/pasaje/${encodeURIComponent(r)}`);
  const mover = (dir: 1 | -1) => { if (!e) return; const r = moverPasaje(e, dir, vpc); if (r) router.replace(`/pasaje/${encodeURIComponent(textoCita(r))}`); };
  const verPalabra = (t: Token) => router.push({ pathname: '/palabra/[strong]', params: { strong: t[1].split('/')[0].replace(/[a-z]+$/, ''), m: t[2], w: t[0] } });

  return (
    <Pantalla conBarra={false} escena="tenue">
      <View style={s.barra}>
        <Boton tipo="icono" icono="flechaIzq" etiqueta="Volver" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        <View style={{ flex: 1 }} />
        <Boton tipo="icono" icono="chispa" etiqueta="Preguntar al asistente" onPress={() => router.push({ pathname: '/asistente', params: { cita: citaTxt } })} />
        <Boton tipo="icono" icono={guardado ? 'marcadorLleno' : 'marcador'} etiqueta={guardado ? 'Quitar de guardados' : 'Guardar estudio'} onPress={() => (guardado ? quitar(citaTxt) : guardar(citaTxt))} />
        <Boton tipo="icono" icono="compartir" etiqueta="Compartir" onPress={() => Share.share({ message: `${citaTxt}${e?.texto ? ` — «${e.texto}» (RV1909)` : ''} · Estudiado con Conociendo` })} />
      </View>

      <View style={{ gap: 4 }}>
        <Texto v="sobretitulo" tono="tinta2">{ref ? `${ref.libro} · cap. ${ref.cap}` : 'Pasaje'}</Texto>
        <Texto v="display" style={{ fontSize: 44, lineHeight: 48 }} accessibilityRole="header">{citaTxt}</Texto>
        <Texto tono="tinta2">{e ? `${e.literario.subgenero || 'Estudio'} · ${e.capitulo ? `${e.totalVersiculos} versículos` : 'Reina-Valera 1909'}` : ' '}</Texto>
      </View>
      <AvisoConexion />

      {error ? (
        error === 'red' ? (
          <EstadoVacio imagen="red" titulo="Sin conexión" texto="Este pasaje aún no está guardado en el teléfono. Conéctate una vez y quedará disponible sin internet." accion="Reintentar" onAccion={cargar} />
        ) : (
          <EstadoVacio imagen="busqueda" titulo="No encontré ese pasaje" texto={mensaje} accion="Buscar otro" onAccion={() => router.navigate('/estudiar')} />
        )
      ) : !e ? (
        <Tarjeta>
          <Esqueleto alto={28} /><Esqueleto alto={28} /><Esqueleto alto={28} ancho={200} />
          <Texto v="etiqueta" tono="tinta3">Preparando el estudio…</Texto>
        </Tarjeta>
      ) : (
        <>
          <View style={s.fila}>
            <Chip texto="Español" activo={vista === 'es'} onPress={() => setVista('es')} />
            <Chip texto={e.he ? 'Hebreo' : 'Griego'} activo={vista === 'or'} onPress={() => setVista('or')} />
            <View style={{ flex: 1 }} />
            <Boton tipo="icono" icono="flechaIzq" etiqueta="Pasaje anterior" onPress={() => mover(-1)} />
            <Boton tipo="icono" icono="flechaDer" etiqueta="Pasaje siguiente" onPress={() => mover(1)} />
          </View>

          <Tarjeta>
            {e.capitulo ? (
              e.versiculos.map((x) => (
                <Pressable key={x.v} onPress={() => ir(`${e.r.libro} ${e.r.cap}:${x.v}`)} accessibilityRole="button" accessibilityLabel={`Estudiar el versículo ${x.v}`} style={({ pressed }) => [s.verso, { backgroundColor: pressed ? c.acentoSuave : colorMarca(marcas[`${e.r.libro} ${e.r.cap}:${x.v}`]?.color) ?? 'transparent' }]}>
                  <Texto style={vista === 'or' ? [e.he ? tipo.hebreo : tipo.griego, { fontSize: 22, lineHeight: 38, color: c.original, textAlign: e.he ? 'right' : 'left', writingDirection: e.he ? 'rtl' : 'ltr' }] : [tipo.cita, { fontSize: 21, lineHeight: 32 }]}>
                    {/* El número va como fragmento dentro del párrafo: en iOS su altura de línea manda en todo el párrafo, por eso lleva la misma del texto. */}
                    <Texto v="sobretitulo" style={{ color: c.acento, lineHeight: vista === 'or' ? 38 : 32 }}>{`${x.v}  `}</Texto>
                    {vista === 'or' ? x.original : x.texto}
                  </Texto>
                </Pressable>
              ))
            ) : vista === 'es' ? (
              <View style={[s.verso, { backgroundColor: colorMarca(marcas[citaTxt]?.color) ?? 'transparent' }]}>
                <Texto v="cita" style={{ fontSize: 24, lineHeight: 34 }}>{e.texto}</Texto>
              </View>
            ) : (
              <View style={[s.original, { flexDirection: e.he ? 'row-reverse' : 'row' }]}>
                {e.tokens.length ? e.tokens.map((t, i) => (
                  <Pressable key={i} onPress={() => verPalabra(t)} accessibilityRole="button" accessibilityLabel={`Palabra ${t[0]}, Strong ${t[1]}`} style={({ pressed }) => [s.palabra, { backgroundColor: pressed ? c.resaltado : 'transparent', borderBottomColor: c.acento }]}>
                    <Texto style={[e.he ? tipo.hebreo : tipo.griego, { color: c.original }]}>{t[0]}</Texto>
                    <Texto v="sobretitulo" style={{ color: c.acento, letterSpacing: 0, textTransform: 'none' }}>{t[1]}</Texto>
                  </Pressable>
                )) : <Texto tono="tinta2">No hay texto original con análisis para este versículo.</Texto>}
              </View>
            )}
            <Texto v="etiqueta" tono="tinta3">
              {vista === 'es' ? 'Reina-Valera 1909' : e.he ? 'Códice de Leningrado (Westminster)' : 'SBL Greek New Testament'}
              {e.capitulo ? ' · Toca un versículo para estudiarlo.' : vista === 'or' ? ' · Toca una palabra para ver su ficha.' : ''}
            </Texto>
            {!e.capitulo ? <Boton tipo="texto" texto={`Leer y estudiar todo el capítulo ${e.r.cap}`} onPress={() => ir(`${e.r.libro} ${e.r.cap}`)} /> : null}
          </Tarjeta>

          <HerramientasVerso cita={citaTxt} capitulo={e.capitulo} nota={marcas[citaTxt]?.nota ?? ''} color={marcas[citaTxt]?.color} />

          <Texto v="titulo2" accessibilityRole="header">Cuatro miradas</Texto>
          <View style={s.fila} accessibilityRole="tablist">
            {LECTURAS.map((l) => <Chip key={l.k} texto={l.nombre} color={c[l.k]} activo={lectura === l.k} onPress={() => cambiarLectura(l.k)} lleno />)}
          </View>
          <Animated.View style={{ opacity: op, transform: [{ translateY: op.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
            <Tarjeta color={c[lectura]} vidrio={false}>
              {e.resumen?.[lectura] ? (
                <Seccion titulo={`Resumen del capítulo ${e.r.cap}`}>
                  <Texto>{e.resumen[lectura]}</Texto>
                  {e.resumen.fuentes?.length ? <Texto v="etiqueta" tono="tinta3">Fuentes: {e.resumen.fuentes.join(' · ')}</Texto> : null}
                </Seccion>
              ) : null}
              {lectura === 'historico' ? <Historico e={e} /> : null}
              {lectura === 'filologico' ? <Filologico e={e} onPalabra={verPalabra} /> : null}
              {lectura === 'teologico' ? <Teologico e={e} onRef={ir} /> : null}
              {lectura === 'literario' ? <Literario e={e} /> : null}
            </Tarjeta>
          </Animated.View>

          <Texto v="titulo2" accessibilityRole="header">Pasajes paralelos</Texto>
          <Texto tono="tinta2">La Biblia interpreta la Biblia. Treasury of Scripture Knowledge (dominio público).</Texto>
          {e.paralelos.length ? e.paralelos.map((p) => <FilaParalelo key={p.ref} p={p} onPress={() => ir(p.nombre)} />) : <Texto tono="tinta3">No hay pasajes paralelos registrados para este pasaje.</Texto>}
        </>
      )}
    </Pantalla>
  );
}

/** Barra de herramientas del pasaje: resaltar, nota, comparar versiones y asistente (como en Logos). */
function HerramientasVerso({ cita, capitulo, nota, color }: { cita: string; capitulo: boolean; nota: string; color?: string }) {
  const router = useRouter();
  const { c } = useTema();
  const [panel, setPanel] = useState<'color' | 'nota' | null>(null);
  const [borrador, setBorrador] = useState<string | null>(null);
  const acciones: { k: string; nombre: string; icono: NombreIcono; on: () => void; activo?: boolean }[] = [
    ...(!capitulo ? [
      { k: 'color', nombre: 'Resaltar', icono: 'resaltar' as NombreIcono, on: () => setPanel(panel === 'color' ? null : 'color'), activo: panel === 'color' || !!color },
      { k: 'nota', nombre: 'Nota', icono: 'lapiz' as NombreIcono, on: () => { setBorrador(nota); setPanel(panel === 'nota' ? null : 'nota'); }, activo: panel === 'nota' || !!nota },
    ] : []),
    { k: 'comparar', nombre: 'Comparar', icono: 'columnas', on: () => router.push({ pathname: '/comparar/[cita]', params: { cita } }) },
    { k: 'asistente', nombre: 'Asistente', icono: 'chispa', on: () => router.push({ pathname: '/asistente', params: { cita } }) },
    { k: 'analisis', nombre: 'Análisis', icono: 'mineria', on: () => router.navigate({ pathname: '/analisis', params: { q: cita.replace(/:\d+$/, '') } }) },
  ];
  return (
    <View style={{ gap: espacio.s }}>
      <View style={s.acciones}>
        {acciones.map((a) => (
          <Pressable key={a.k} onPress={a.on} accessibilityRole="button" accessibilityLabel={a.nombre} style={({ pressed }) => [s.accion, { backgroundColor: a.activo ? c.acentoSuave : c.vidrio, borderColor: a.activo ? c.acento : c.linea, transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
            <Icono nombre={a.icono} color={a.activo ? c.acento : c.tinta2} tam={22} />
            <Texto v="etiqueta" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={{ color: a.activo ? c.acento : c.tinta2, fontFamily: fuentes.sansSemi, fontSize: 12 }}>{a.nombre}</Texto>
          </Pressable>
        ))}
      </View>
      {panel === 'color' ? (
        <Tarjeta>
          <Texto v="etiqueta" tono="tinta2">Color del resaltado</Texto>
          <View style={s.colores}>
            {COLORES_MARCA.map((x) => (
              <Pressable key={x.id} onPress={() => { marcar(cita, { color: color === x.id ? null : x.id }); setPanel(null); }} accessibilityRole="button" accessibilityLabel={x.nombre} accessibilityState={{ selected: color === x.id }} style={[s.color, { backgroundColor: x.color, borderColor: color === x.id ? c.tinta : 'transparent' }]} />
            ))}
            {color ? <Boton tipo="texto" texto="Quitar" onPress={() => { marcar(cita, { color: null }); setPanel(null); }} /> : null}
          </View>
        </Tarjeta>
      ) : null}
      {panel === 'nota' ? (
        <Tarjeta>
          <Texto v="etiqueta" tono="tinta2">{`Tu nota sobre ${cita}`}</Texto>
          <TextInput value={borrador ?? ''} onChangeText={setBorrador} multiline autoFocus placeholder="Lo que aprendiste, preguntas, conexiones…" placeholderTextColor={c.tinta3} maxFontSizeMultiplier={1.3} accessibilityLabel="Nota" style={[s.nota, { color: c.tinta, borderColor: c.linea, backgroundColor: c.superficie }]} />
          <View style={{ flexDirection: 'row', gap: espacio.s }}>
            <Boton texto="Guardar nota" onPress={() => { marcar(cita, { nota: borrador ?? '' }); setPanel(null); }} style={{ flex: 1 }} />
            {nota ? <Boton tipo="secundario" texto="Borrar" onPress={() => { marcar(cita, { nota: null }); setPanel(null); }} /> : null}
          </View>
        </Tarjeta>
      ) : nota ? (
        <Pressable onPress={() => { setBorrador(nota); setPanel('nota'); }} accessibilityRole="button" accessibilityLabel="Editar nota">
          <Tarjeta color={c.acento}><Texto v="sobretitulo" tono="tinta2">Tu nota</Texto><Texto>{nota}</Texto></Tarjeta>
        </Pressable>
      ) : null}
    </View>
  );
}

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <View style={{ gap: espacio.s, marginBottom: espacio.m }}>
      <Texto v="sobretitulo" tono="tinta2">{titulo}</Texto>
      {children}
    </View>
  );
}

function Dato({ k, v }: { k: string; v?: string }) {
  if (!v) return null;
  return (
    <View style={{ gap: 2 }}>
      <Texto v="titular">{k}</Texto>
      <Texto tono="tinta2">{v}</Texto>
    </View>
  );
}

function Historico({ e }: { e: Estudio }) {
  const h = e.historico;
  return (
    <>
      <Seccion titulo={`El libro de ${e.r.libro}`}>
        <Dato k="Autor" v={h.libro.autor} />
        <Dato k="Fecha" v={h.libro.fecha} />
        <Dato k="Contexto" v={h.libro.contexto} />
        <Dato k="Tema" v={h.libro.tema} />
      </Seccion>
      {h.secciones.length || h.parrafo ? (
        <Seccion titulo={e.capitulo ? 'Estructura del capítulo' : 'El pasaje en su contexto'}>
          {h.secciones.map((x) => <Texto key={x}>{x}</Texto>)}
          {h.parrafo ? <Texto>Párrafo masorético: {h.parrafo}.</Texto> : null}
        </Seccion>
      ) : null}
      <Texto v="etiqueta" tono="tinta3">Introducción redactada a partir de: {h.fuentes.join(' · ')}</Texto>
    </>
  );
}

function Filologico({ e, onPalabra }: { e: Estudio; onPalabra: (t: Token) => void }) {
  const { c } = useTema();
  if (!e.filologico.length) return <Texto tono="tinta2">No hay texto original con análisis para este pasaje.</Texto>;
  return (
    <>
      <Texto tono="tinta2">{e.capitulo ? `Palabras clave del capítulo en el ${e.he ? 'hebreo' : 'griego'}: se repiten aquí y son poco frecuentes en el resto de la Biblia.` : `Palabras clave del versículo en el ${e.he ? 'hebreo' : 'griego'}.`} Toca una para ver su ficha.</Texto>
      {e.filologico.map((p) => (
        <Pressable key={p.t[1]} onPress={() => onPalabra(p.t)} accessibilityRole="button" accessibilityLabel={`${p.e.l ?? p.t[0]}, ${p.e.x ?? ''}, Strong ${p.t[1]}`} style={({ pressed }) => [s.clave, { borderColor: c.linea, backgroundColor: pressed ? c.acentoSuave : 'transparent' }]}>
          <Texto style={[e.he ? tipo.hebreo : tipo.griego, { fontSize: 24, lineHeight: 36, color: c.original }]}>{e.capitulo ? p.e.l ?? p.t[0] : p.t[0].replace(/[׃׀,.;:·]+$/, '')}</Texto>
          <View style={{ flex: 1 }}>
            <Texto v="titular">{p.e.x ?? ''} <Texto v="etiqueta" style={{ color: c.acento, lineHeight: 22 }}>{p.t[1]}</Texto></Texto>
            {p.e.es?.length ? <Texto v="cuerpoChico" tono="tinta2">Reina-Valera: {p.e.es.slice(0, 4).join(', ')}</Texto> : null}
            {p.n ? <Texto v="etiqueta" tono="tinta3">{p.n} veces en {e.he ? 'el AT hebreo' : 'el NT griego'}{e.capitulo ? ` · vv. ${p.vs.sort((a, b) => a - b).join(', ')}` : ''}</Texto> : null}
          </View>
        </Pressable>
      ))}
      <Texto v="etiqueta" tono="tinta3">El sentido de una palabra lo fija su uso en el pasaje, no solo su etimología (Carson, 2013).</Texto>
    </>
  );
}

function Teologico({ e, onRef }: { e: Estudio; onRef: (r: string) => void }) {
  const { c } = useTema();
  const t = e.teologico;
  const corto = (n: string) => n.replace(/\s*\(.*\)$/, '');
  const [refs, setRefs] = useState<{ n: string; t: string }[]>([]);
  useEffect(() => {
    if (!t.atributo) return;
    const actual = `${e.r.nl}:${e.r.cap}:${e.r.ver ?? 0}`;
    const lista = t.atributo.at.concat(t.atributo.nt).filter((x) => x !== actual).slice(0, 4);
    Promise.all(lista.map(async (x) => { const [b, cc, v] = x.split(':').map(Number); return { n: nombreRef(x), t: await textoRV(b, cc, v) }; })).then(setRefs);
  }, [t.atributo, e.r]);

  if (!t.atributo) {
    return <Texto tono="tinta2">{t.nombraDios ? 'El pasaje nombra a Dios, pero no con una de las palabras con que la app reconoce sus atributos. Los pasajes paralelos muestran qué revela el resto de la Escritura.' : 'El pasaje no nombra directamente a Dios. Los pasajes paralelos muestran cómo el resto de la Escritura ilumina su sentido.'}</Texto>;
  }
  return (
    <>
      <View style={[s.destaca, { backgroundColor: c.acentoSuave }]}>
        <Texto v="sobretitulo" tono="tinta2">Atributo de Dios revelado</Texto>
        <Texto v="titulo1">{corto(t.atributo.n)}</Texto>
        <Texto>{t.atributo.d}</Texto>
        {t.palabra ? <Texto tono="tinta2">{t.contexto ? `No se nombra en este versículo, pero sí en el v. ${t.contexto} del capítulo, con la palabra ` : 'Lo expresa la palabra '}{t.palabra[0]} ({t.palabra[1]}).</Texto> : null}
      </View>
      <Seccion titulo="Atributos que lo acompañan">
        <View style={s.chips}>{[...new Set(t.atributo.rel.concat(t.otros.map((o) => corto(o.n))))].map((x) => <Chip key={x} texto={x} />)}</View>
      </Seccion>
      <Seccion titulo="Coherencia entre sus atributos">
        {t.atributo.coh.map((x) => <Texto key={x}>• {x}</Texto>)}
      </Seccion>
      <Seccion titulo="Coherencia en toda la Escritura">
        {refs.length ? refs.map((r) => (
          <Pressable key={r.n} onPress={() => onRef(r.n)} accessibilityRole="link">
            <Texto v="titular" style={{ color: c.acento }}>{r.n}</Texto>
            <Texto style={tipo.cita}>{r.t}</Texto>
          </Pressable>
        )) : <Esqueleto alto={60} />}
      </Seccion>
    </>
  );
}

function Literario({ e }: { e: Estudio }) {
  const { c } = useTema();
  const L = e.literario;
  return (
    <>
      <View style={s.chips}>{['Narrativa', 'Poesía', 'Discurso en prosa'].map((x) => <Chip key={x} texto={x} activo={x === L.categoria} color={c.literario} />)}</View>
      <Texto v="titulo2">{L.subgenero}</Texto>
      <Texto>{L.resumen}</Texto>
      {L.rasgos.length ? <Seccion titulo={e.capitulo ? 'Rasgos del capítulo' : 'Rasgos del versículo'}>{L.rasgos.map((x) => <Texto key={x}>• {x}</Texto>)}</Seccion> : null}
      {L.hemistiquios ? (
        <Seccion titulo="Las dos partes del versículo">
          {L.hemistiquios.map((h, i) => (
            <View key={i} style={{ gap: 2 }}>
              <Texto v="titular" style={{ color: c.literario }}>{i ? 'B' : 'A'}</Texto>
              <Texto style={[tipo.hebreo, { fontSize: 22, lineHeight: 36, textAlign: 'right', writingDirection: 'rtl', color: c.original }]}>{h}</Texto>
            </View>
          ))}
        </Seccion>
      ) : null}
      <Seccion titulo="Formas literarias presentes">
        {L.formas.length ? L.formas.slice(0, 12).map((f, i) => (
          <View key={i} style={[s.forma, { backgroundColor: c.fondo, borderLeftColor: c.literario }]}>
            <Texto v="titular">{f.nombre}</Texto>
            <Texto v="cuerpoChico" tono="tinta2">{f.texto}</Texto>
          </View>
        )) : <Texto tono="tinta2">No se detectaron formas de manera automática. El paralelismo, el quiasmo y la inclusión requieren leer la perícopa completa en el original.</Texto>}
      </Seccion>
    </>
  );
}

function FilaParalelo({ p, onPress }: { p: Paralelo; onPress: () => void }) {
  const { c } = useTema();
  const [texto, setTexto] = useState<string | null>(null);
  useEffect(() => {
    const [b, cc, v] = p.ref.split(':').map((x) => parseInt(x, 10));
    textoRV(b, cc, v).then(setTexto);
  }, [p.ref]);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Estudiar ${p.nombre}`} style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.98 : 1 }] })}>
      <Tarjeta>
        <View style={s.filaPar}>
          <Texto v="titular" style={{ color: c.acento, flex: 1 }}>{p.nombre}</Texto>
          {p.n > 1 ? <Texto v="etiqueta" tono="tinta3">citado {p.n} veces</Texto> : null}
        </View>
        {texto === null ? <Esqueleto alto={20} /> : <Texto style={[tipo.cita, { fontSize: 19, lineHeight: 26 }]} numberOfLines={3}>{texto}</Texto>}
      </Tarjeta>
    </Pressable>
  );
}

const s = StyleSheet.create({
  barra: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
  verso: { paddingVertical: espacio.xs, paddingHorizontal: espacio.xs, borderRadius: radio.boton },
  original: { flexWrap: 'wrap', gap: espacio.s, rowGap: espacio.m },
  palabra: { alignItems: 'center', paddingHorizontal: 4, borderRadius: 8, borderBottomWidth: 1.5, borderStyle: 'dotted', minHeight: 44 },
  clave: { flexDirection: 'row', alignItems: 'center', gap: espacio.m, padding: espacio.m, borderRadius: radio.boton, borderWidth: 1, minHeight: 64 },
  destaca: { borderRadius: radio.boton, padding: espacio.l, gap: espacio.s, marginBottom: espacio.m },
  forma: { padding: espacio.m, borderRadius: radio.boton, borderLeftWidth: 3, gap: 2 },
  filaPar: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
  acciones: { flexDirection: 'row', gap: 6 },
  accion: { flex: 1, minHeight: 64, borderRadius: radio.boton, borderWidth: 1, alignItems: 'center', justifyContent: 'center', gap: 4 },
  colores: { flexDirection: 'row', alignItems: 'center', gap: espacio.m, flexWrap: 'wrap' },
  color: { width: 44, height: 44, borderRadius: 22, borderWidth: 3 },
  nota: { minHeight: 110, borderRadius: radio.boton, borderWidth: 1, padding: espacio.m, fontFamily: fuentes.sans, fontSize: 16, lineHeight: 22, textAlignVertical: 'top' },
});
