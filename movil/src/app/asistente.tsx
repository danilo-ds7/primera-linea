// Asistente de estudio: lo mejor del Asistente de Estudio de Logos con el método y las fuentes de Conociendo.
// Modo estudio (rápido) y modo investigación (plan → consulta de fuentes → respuesta con citas [F#]);
// fuentes elegibles; fuentes consultadas y citas tocables en cada respuesta; historial (Reciente / Nuevo) y compartir.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ComponentRef, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Share, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TextoRico } from '@/components/TextoRico';
import { Boton } from '@/components/ui/Boton';
import { Chip } from '@/components/ui/Chip';
import { Icono } from '@/components/ui/Icono';
import { Escena } from '@/components/ui/Pantalla';
import { Tarjeta } from '@/components/ui/Tarjeta';
import { Texto } from '@/components/ui/Texto';
import { leerCita, textoCita } from '@/data/libros';
import { asistenteDisponible, MODELO } from '@/services/asistente';
import {
  borrarConversacion, citasDeRespuesta, Conversacion, Fuente, Fuentes, FUENTES_TODAS, guardarConversacion, investigar, Mensaje, Modo, NOMBRE_FUENTE, recuperar, responder, useConversaciones,
} from '@/services/investigacion';
import { useTema } from '@/theme/ThemeProvider';
import { espacio, fuentes as fuentesTipo, margen, radio } from '@/theme/tokens';

const SUGERENCIAS: Record<Modo, { pasaje: string[]; libre: string[] }> = {
  estudio: {
    pasaje: ['¿Cuál es el contexto histórico?', '¿Qué atributo de Dios revela?', 'Explica las palabras clave del original', '¿Qué pasajes lo iluminan?'],
    libre: ['¿Qué significa jésed?', '¿Qué dice la Biblia sobre la santidad de Dios?', 'Explícame Levítico 23', '¿Qué es la falacia de la raíz?'],
  },
  investigacion: {
    pasaje: ['Investiga el pasaje en sus cuatro miradas', '¿Cómo armoniza con toda la Escritura?', 'Palabras del original y su uso'],
    libre: ['Justicia y misericordia de Dios', '¿Qué significa ekklesía en el NT?', '¿Quién es el «yo» de Romanos 7?'],
  },
};
const nuevaId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export default function Asistente() {
  const { cita, pregunta } = useLocalSearchParams<{ cita?: string; pregunta?: string }>();
  const router = useRouter();
  const { c } = useTema();
  const ins = useSafeAreaInsets();
  const r = cita ? leerCita(decodeURIComponent(cita)) : null;
  const citaTxt = r ? textoCita(r) : null;
  const [conv, setConv] = useState<Conversacion>(() => ({ id: nuevaId(), titulo: '', cita: citaTxt, modo: 'estudio', mensajes: [], actualizado: '' }));
  const [q, setQ] = useState(pregunta ? decodeURIComponent(pregunta) : '');
  const [fuentes, setFuentes] = useState<Fuentes>(FUENTES_TODAS);
  const [estado, setEstado] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reciente, setReciente] = useState(false);
  const [abiertas, setAbiertas] = useState<number | null>(null);
  const historial = useConversaciones();
  const lista = useRef<ComponentRef<typeof ScrollView>>(null);
  const modo = conv.modo;
  const mensajes = conv.mensajes;
  const pensando = estado !== null;

  useEffect(() => { if (conv.mensajes.length) guardarConversacion(conv); }, [conv]);

  const enviar = async (texto: string, base: Mensaje[] = mensajes) => {
    const t = texto.trim();
    if (!t || pensando) return;
    const pide = conv.cita && base.length === 0 && !t.startsWith('Sobre ') ? `Sobre ${conv.cita}: ${t}` : t;
    const nuevos: Mensaje[] = [...base, { rol: 'usuario', texto: pide }];
    setConv((x) => ({ ...x, titulo: x.titulo || t.slice(0, 70), mensajes: nuevos, actualizado: new Date().toISOString() }));
    setQ(''); setError(null);
    try {
      let fs: Fuente[] = [];
      let plan: string[] | undefined;
      if (modo === 'investigacion') {
        setEstado('Planificando la investigación…');
        const inv = await investigar(t, conv.cita, fuentes);
        plan = inv.plan; fs = inv.fuentes;
        setEstado(`Consultando ${fs.length} fuentes y redactando…`);
      } else {
        setEstado('Buscando en la Biblia y los diccionarios…');
        fs = await recuperar(t, conv.cita, fuentes);
        setEstado('Redactando la respuesta…');
      }
      const resp = await responder(nuevos, fs, modo);
      setConv((x) => ({ ...x, mensajes: [...nuevos, { rol: 'asistente', texto: resp, fuentes: fs, plan, modo }], actualizado: new Date().toISOString() }));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo consultar al asistente.');
    } finally {
      setEstado(null);
    }
  };

  const nueva = () => { setConv({ id: nuevaId(), titulo: '', cita: citaTxt, modo, mensajes: [], actualizado: '' }); setError(null); setReciente(false); };
  const compartir = () => Share.share({ message: mensajes.map((m) => `${m.rol === 'usuario' ? 'Pregunta' : 'Asistente Conociendo'}:\n${m.texto}`).join('\n\n') + '\n\nRespuestas generadas por IA. Verifícalas con el texto bíblico.' });
  const alternar = (k: keyof Fuentes) => setFuentes((f) => { const n = { ...f, [k]: !f[k] }; return Object.values(n).some(Boolean) ? n : f; });
  const sug = SUGERENCIAS[modo][conv.cita ? 'pasaje' : 'libre'];

  return (
    <View style={{ flex: 1, backgroundColor: c.fondo }}>
      <Escena tenue />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[s.cabecera, { paddingTop: ins.top + espacio.s }]}>
          <Boton tipo="icono" icono="flechaIzq" etiqueta="Volver" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
          <View style={{ flex: 1 }}>
            <Texto v="titulo2" accessibilityRole="header">Asistente de estudio</Texto>
            <Texto v="etiqueta" tono="tinta2" numberOfLines={1}>{conv.cita ? `Estudiando ${conv.cita}` : 'Pregunta sobre cualquier pasaje o tema'}</Texto>
          </View>
        </View>
        <View style={[s.barra, { borderBottomColor: c.linea }]}>
          <Accion icono="calendario" texto="Reciente" activo={reciente} onPress={() => setReciente(!reciente)} />
          <Accion icono="lapiz" texto="Nuevo" onPress={nueva} />
          <Accion icono="enviar" texto="Compartir" onPress={compartir} disabled={!mensajes.length} />
        </View>

        <ScrollView ref={lista} style={{ flex: 1 }} contentContainerStyle={s.lista} keyboardShouldPersistTaps="handled" onContentSizeChange={() => !reciente && lista.current?.scrollToEnd({ animated: true })}>
          {reciente ? (
            <View style={{ gap: espacio.s }}>
              <Texto v="sobretitulo" tono="tinta2">Conversaciones recientes</Texto>
              {historial.length ? historial.map((h) => (
                <Pressable key={h.id} onPress={() => { setConv(h); setReciente(false); }} onLongPress={() => borrarConversacion(h.id)} accessibilityRole="button" accessibilityLabel={h.titulo} accessibilityHint="Mantén presionado para borrarla" style={({ pressed }) => [s.hist, { borderColor: c.linea, backgroundColor: pressed ? c.acentoSuave : c.vidrio }]}>
                  <Icono nombre={h.modo === 'investigacion' ? 'buscar' : 'chispa'} color={c.acento} tam={18} />
                  <View style={{ flex: 1 }}>
                    <Texto v="titular" numberOfLines={1}>{h.titulo || 'Conversación'}</Texto>
                    <Texto v="etiqueta" tono="tinta3">{`${h.modo === 'investigacion' ? 'Investigación' : 'Estudio'}${h.cita ? ` · ${h.cita}` : ''} · ${new Date(h.actualizado).toLocaleDateString('es-CL')}`}</Texto>
                  </View>
                </Pressable>
              )) : <Texto tono="tinta2">Aún no hay conversaciones guardadas.</Texto>}
              <Texto v="etiqueta" tono="tinta3">Se guardan en el teléfono. Mantén presionada una para borrarla.</Texto>
            </View>
          ) : !asistenteDisponible ? (
            <Tarjeta>
              <Icono nombre="chispa" color={c.acento} tam={28} />
              <Texto v="titular">El asistente está listo para activarse</Texto>
              <Texto tono="tinta2">Funciona con Google Gemini (nivel gratuito). Para activarlo en tu Mac:</Texto>
              <Texto>1. Entra a aistudio.google.com con tu Gmail y toca «Get API key» → «Create API key».</Texto>
              <Texto>2. En la carpeta movil, abre el archivo .env (cópialo de .env.example) y pega la clave en EXPO_PUBLIC_GEMINI_KEY.</Texto>
              <Texto>3. Detén la app con Ctrl+C y vuelve a escribir npx expo start.</Texto>
              <Texto v="etiqueta" tono="tinta3">En el nivel gratuito, Google puede usar las consultas para mejorar sus productos. Para publicar la app, la clave va en el servidor intermedio (movil/servidor).</Texto>
            </Tarjeta>
          ) : (
            <>
              {mensajes.length === 0 ? (
                <View style={{ gap: espacio.m }}>
                  <View style={s.fila}>
                    <Chip texto="Modo estudio" activo={modo === 'estudio'} onPress={() => setConv((x) => ({ ...x, modo: 'estudio' }))} lleno />
                    <Chip texto="Modo investigación" activo={modo === 'investigacion'} onPress={() => setConv((x) => ({ ...x, modo: 'investigacion' }))} lleno />
                  </View>
                  <Tarjeta>
                    <Icono nombre={modo === 'investigacion' ? 'buscar' : 'chispa'} color={c.acento} tam={28} />
                    <Texto v="titular">{modo === 'investigacion' ? 'Investigación desde varios ángulos' : conv.cita ? `Pregunta lo que quieras sobre ${conv.cita}` : 'Solo pregunta'}</Texto>
                    <Texto tono="tinta2">{modo === 'investigacion'
                      ? 'La IA arma un plan, consulta la Biblia, el original y los diccionarios de Conociendo, y responde citando cada fuente. Si las fuentes discrepan, las pone lado a lado con el texto bíblico como criterio.'
                      : 'Respondo con las fuentes de Conociendo y el método de la app: la Biblia interpreta la Biblia, en sus cuatro miradas.'}</Texto>
                  </Tarjeta>
                  <View style={s.chips}>{sug.map((x) => <Chip key={x} texto={x} onPress={() => enviar(x)} />)}</View>
                </View>
              ) : (
                mensajes.map((m, i) => (m.rol === 'usuario' ? (
                  <View key={i} style={[s.burbuja, s.mia, { backgroundColor: c.acento }]}><Texto style={{ color: c.acentoTinta }}>{m.texto}</Texto></View>
                ) : (
                  <Tarjeta key={i} vidrio={false}>
                    <View style={s.autor}><Icono nombre={m.modo === 'investigacion' ? 'buscar' : 'chispa'} color={c.acento} tam={16} /><Texto v="sobretitulo" tono="tinta2">{m.modo === 'investigacion' ? 'Investigación · Conociendo' : 'Asistente Conociendo'}</Texto></View>
                    {m.plan?.length ? (
                      <View style={[s.plan, { borderColor: c.linea }]}>
                        <Texto v="etiqueta" tono="tinta2">Plan de investigación</Texto>
                        {m.plan.map((p, j) => <Texto key={j} v="cuerpoChico" tono="tinta2">{`${j + 1}. ${p}`}</Texto>)}
                      </View>
                    ) : null}
                    <TextoRico texto={m.texto} />
                    <Citas texto={m.texto} onCita={(x) => router.push(`/pasaje/${encodeURIComponent(x)}`)} />
                    {m.fuentes?.length ? (
                      <View style={{ gap: 6 }}>
                        <Pressable onPress={() => setAbiertas(abiertas === i ? null : i)} accessibilityRole="button" style={s.fila}>
                          <Texto v="etiqueta" style={{ color: c.acento, fontFamily: fuentesTipo.sansBold }}>{`${abiertas === i ? '▾' : '▸'} ${m.fuentes.length} fuentes consultadas`}</Texto>
                        </Pressable>
                        {abiertas === i ? m.fuentes.map((f) => (
                          <Pressable key={f.id} disabled={!f.cita && !f.strong} onPress={() => (f.strong ? router.push({ pathname: '/palabra/[strong]', params: { strong: f.strong } }) : f.cita && router.push(`/pasaje/${encodeURIComponent(f.cita)}`))} style={[s.fuente, { borderColor: c.linea }]}>
                            <Texto v="etiqueta" style={{ color: c.acento }}>{`[${f.id}] ${f.titulo}`}</Texto>
                            <Texto v="cuerpoChico" tono="tinta2" numberOfLines={3}>{f.texto}</Texto>
                          </Pressable>
                        )) : null}
                      </View>
                    ) : null}
                  </Tarjeta>
                )))
              )}
              {pensando ? <View style={s.autor}><ActivityIndicator color={c.acento} /><Texto v="etiqueta" tono="tinta2">{estado}</Texto></View> : null}
              {error ? <Tarjeta><Texto style={{ color: '#ef4444' }}>{error}</Texto><Boton tipo="texto" texto="Reintentar" onPress={() => { const u = mensajes[mensajes.length - 1]; if (u?.rol === 'usuario') enviar(u.texto, mensajes.slice(0, -1)); }} /></Tarjeta> : null}
            </>
          )}
        </ScrollView>

        {asistenteDisponible && !reciente ? (
          <View style={[s.pie, { paddingBottom: Math.max(ins.bottom, espacio.m), borderTopColor: c.linea, backgroundColor: c.fondo }]}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.fuentesFila}>
              {(Object.keys(NOMBRE_FUENTE) as (keyof Fuentes)[]).map((k) => <Chip key={k} texto={NOMBRE_FUENTE[k]} activo={fuentes[k]} onPress={() => alternar(k)} />)}
            </ScrollView>
            <View style={s.entrada}>
              <TextInput value={q} onChangeText={setQ} placeholder={modo === 'investigacion' ? 'Pregunta para investigar…' : 'Inicia la conversación…'} placeholderTextColor={c.tinta3} multiline maxFontSizeMultiplier={1.3} accessibilityLabel="Pregunta para el asistente" style={[s.campo, { color: c.tinta, backgroundColor: c.superficie, borderColor: c.linea }]} />
              <Pressable onPress={() => enviar(q)} disabled={!q.trim() || pensando} accessibilityRole="button" accessibilityLabel="Enviar" style={({ pressed }) => [s.enviar, { backgroundColor: q.trim() && !pensando ? c.acento : c.linea, transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
                <Icono nombre="enviar" color={q.trim() && !pensando ? c.acentoTinta : c.tinta3} />
              </Pressable>
            </View>
            <Texto v="etiqueta" tono="tinta3" style={{ textAlign: 'center', fontSize: 11, lineHeight: 14 }}>{`Usa IA (${MODELO}). Verifica siempre los resultados con el texto bíblico.`}</Texto>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}

function Accion({ icono, texto, onPress, activo, disabled }: { icono: 'calendario' | 'lapiz' | 'enviar'; texto: string; onPress: () => void; activo?: boolean; disabled?: boolean }) {
  const { c } = useTema();
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={texto} hitSlop={6} style={({ pressed }) => [s.accion, { opacity: disabled ? 0.4 : 1, backgroundColor: activo || pressed ? c.acentoSuave : 'transparent' }]}>
      <Icono nombre={icono} color={activo ? c.acento : c.tinta2} tam={16} />
      <Texto v="etiqueta" style={{ color: activo ? c.acento : c.tinta2 }}>{texto}</Texto>
    </Pressable>
  );
}

function Citas({ texto, onCita }: { texto: string; onCita: (c: string) => void }) {
  const l = citasDeRespuesta(texto);
  if (!l.length) return null;
  return <View style={s.chips}>{l.map((x) => <Chip key={x} texto={x} onPress={() => onCita(x)} />)}</View>;
}

const s = StyleSheet.create({
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: espacio.s, paddingHorizontal: margen, paddingBottom: espacio.xs },
  barra: { flexDirection: 'row', gap: 4, paddingHorizontal: margen, paddingBottom: espacio.s, borderBottomWidth: StyleSheet.hairlineWidth },
  accion: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36, paddingHorizontal: 10, borderRadius: radio.boton },
  lista: { padding: margen, gap: espacio.m, maxWidth: 680, width: '100%', alignSelf: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
  burbuja: { maxWidth: '86%', paddingHorizontal: espacio.l, paddingVertical: espacio.m, borderRadius: radio.tarjeta },
  mia: { alignSelf: 'flex-end', borderBottomRightRadius: 6 },
  autor: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
  plan: { borderWidth: 1, borderRadius: radio.boton, padding: espacio.m, gap: 2 },
  fuente: { borderLeftWidth: 2, paddingLeft: espacio.s, gap: 2 },
  hist: { flexDirection: 'row', alignItems: 'center', gap: espacio.m, padding: espacio.m, borderRadius: radio.boton, borderWidth: StyleSheet.hairlineWidth, minHeight: 60 },
  pie: { gap: 6, paddingHorizontal: margen, paddingTop: espacio.s, borderTopWidth: StyleSheet.hairlineWidth },
  fuentesFila: { gap: 6 },
  entrada: { flexDirection: 'row', alignItems: 'flex-end', gap: espacio.s },
  campo: { flex: 1, minHeight: 48, maxHeight: 140, borderRadius: radio.boton, borderWidth: 1, paddingHorizontal: espacio.l, paddingTop: 13, paddingBottom: 13, fontFamily: fuentesTipo.sans, fontSize: 16 },
  enviar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
