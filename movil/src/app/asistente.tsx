// Asistente IA: conversación sobre el pasaje abierto, con el método de Conociendo y los datos de la app como contexto.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ComponentRef, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TextoRico } from '@/components/TextoRico';
import { Boton } from '@/components/ui/Boton';
import { Chip } from '@/components/ui/Chip';
import { Icono } from '@/components/ui/Icono';
import { Escena } from '@/components/ui/Pantalla';
import { Tarjeta } from '@/components/ui/Tarjeta';
import { Texto } from '@/components/ui/Texto';
import { leerCita, textoCita } from '@/data/libros';
import { asistenteDisponible, contextoDe, Mensaje, MODELO, preguntar } from '@/services/asistente';
import { useTema } from '@/theme/ThemeProvider';
import { espacio, fuentes, margen, radio } from '@/theme/tokens';

const SUGERENCIAS_PASAJE = ['¿Cuál es el contexto histórico?', '¿Qué atributo de Dios revela?', 'Explica las palabras clave del original', '¿Qué pasajes lo iluminan?', 'Resume el pasaje en tres ideas'];
const SUGERENCIAS_LIBRES = ['¿Qué significa jésed?', '¿Qué es la falacia de la raíz?', 'Explícame Levítico 23', '¿Cómo se armonizan la justicia y la misericordia de Dios?'];

export default function Asistente() {
  const { cita } = useLocalSearchParams<{ cita?: string }>();
  const router = useRouter();
  const { c } = useTema();
  const ins = useSafeAreaInsets();
  const r = cita ? leerCita(decodeURIComponent(cita)) : null;
  const citaTxt = r ? textoCita(r) : null;
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [q, setQ] = useState('');
  const [pensando, setPensando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [contexto, setContexto] = useState('');
  const lista = useRef<ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    if (!citaTxt) return;
    let vivo = true;
    contextoDe(citaTxt).then((x) => { if (vivo) setContexto(x); });
    return () => { vivo = false; };
  }, [citaTxt]);

  const enviar = async (texto: string, base: Mensaje[] = mensajes) => {
    const t = texto.trim();
    if (!t || pensando) return;
    const conCita = citaTxt && base.length === 0 && !t.startsWith('Sobre ') ? `Sobre ${citaTxt}: ${t}` : t;
    const nuevos: Mensaje[] = [...base, { rol: 'usuario', texto: conCita }];
    setMensajes(nuevos);
    setQ('');
    setError(null);
    setPensando(true);
    try {
      const resp = await preguntar(nuevos, contexto);
      setMensajes([...nuevos, { rol: 'asistente', texto: resp }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo consultar al asistente.');
    } finally {
      setPensando(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.fondo }}>
      <Escena tenue />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[s.cabecera, { paddingTop: ins.top + espacio.s }]}>
          <Boton tipo="icono" icono="flechaIzq" etiqueta="Volver" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
          <View style={{ flex: 1 }}>
            <Texto v="titulo2" accessibilityRole="header">Asistente</Texto>
            <Texto v="etiqueta" tono="tinta2" numberOfLines={1}>{citaTxt ? `Estudiando ${citaTxt}` : 'Pregunta sobre cualquier pasaje'}</Texto>
          </View>
          {mensajes.length ? <Boton tipo="icono" icono="basura" etiqueta="Nueva conversación" onPress={() => { setMensajes([]); setError(null); }} /> : null}
        </View>

        <ScrollView ref={lista} style={{ flex: 1 }} contentContainerStyle={s.lista} keyboardShouldPersistTaps="handled" onContentSizeChange={() => lista.current?.scrollToEnd({ animated: true })}>
          {!asistenteDisponible ? (
            <Tarjeta>
              <Icono nombre="chispa" color={c.acento} tam={28} />
              <Texto v="titular">El asistente está listo para activarse</Texto>
              <Texto tono="tinta2">Funciona con Google Gemini (nivel gratuito). Para activarlo en tu Mac:</Texto>
              <Texto>1. Entra a aistudio.google.com con tu Gmail y toca «Get API key» → «Create API key».</Texto>
              <Texto>2. En la carpeta movil, abre el archivo .env (cópialo de .env.example) y pega la clave en EXPO_PUBLIC_GEMINI_KEY.</Texto>
              <Texto>3. Detén la app con Ctrl+C y vuelve a escribir npx expo start.</Texto>
              <Texto v="etiqueta" tono="tinta3">En el nivel gratuito, Google puede usar las consultas para mejorar sus productos. Para publicar la app, la clave va en el servidor intermedio (movil/servidor).</Texto>
            </Tarjeta>
          ) : mensajes.length === 0 ? (
            <View style={{ gap: espacio.m }}>
              <Tarjeta>
                <Icono nombre="chispa" color={c.acento} tam={28} />
                <Texto v="titular">{citaTxt ? `Pregunta lo que quieras sobre ${citaTxt}` : 'Tu compañero de estudio'}</Texto>
                <Texto tono="tinta2">Responde con el método de Conociendo: la Biblia interpreta la Biblia, en sus cuatro miradas.{citaTxt ? ' Ya tiene el texto, el original y los paralelos de este pasaje.' : ''}</Texto>
              </Tarjeta>
              <View style={s.chips}>{(citaTxt ? SUGERENCIAS_PASAJE : SUGERENCIAS_LIBRES).map((x) => <Chip key={x} texto={x} onPress={() => enviar(x)} />)}</View>
            </View>
          ) : (
            mensajes.map((m, i) =>
              m.rol === 'usuario' ? (
                <View key={i} style={[s.burbuja, s.mia, { backgroundColor: c.acento }]}>
                  <Texto style={{ color: c.acentoTinta }}>{m.texto}</Texto>
                </View>
              ) : (
                <Tarjeta key={i} vidrio={false}>
                  <View style={s.autor}><Icono nombre="chispa" color={c.acento} tam={16} /><Texto v="sobretitulo" tono="tinta2">Asistente Conociendo</Texto></View>
                  <TextoRico texto={m.texto} />
                </Tarjeta>
              ),
            )
          )}
          {pensando ? <View style={s.autor}><ActivityIndicator color={c.acento} /><Texto v="etiqueta" tono="tinta2">Estudiando el pasaje…</Texto></View> : null}
          {error ? <Tarjeta><Texto style={{ color: '#ef4444' }}>{error}</Texto><Boton tipo="texto" texto="Reintentar" onPress={() => { const u = mensajes[mensajes.length - 1]; if (u?.rol === 'usuario') enviar(u.texto, mensajes.slice(0, -1)); }} /></Tarjeta> : null}
          {mensajes.length ? <Texto v="etiqueta" tono="tinta3" style={{ textAlign: 'center' }}>Respuestas generadas por IA ({MODELO}). Verifícalas con el texto bíblico.</Texto> : null}
        </ScrollView>

        {asistenteDisponible ? (
          <View style={[s.entrada, { paddingBottom: Math.max(ins.bottom, espacio.m), borderTopColor: c.linea, backgroundColor: c.fondo }]}>
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="Escribe tu pregunta…"
              placeholderTextColor={c.tinta3}
              multiline
              maxFontSizeMultiplier={1.3}
              accessibilityLabel="Pregunta para el asistente"
              style={[s.campo, { color: c.tinta, backgroundColor: c.superficie, borderColor: c.linea }]}
            />
            <Pressable onPress={() => enviar(q)} disabled={!q.trim() || pensando} accessibilityRole="button" accessibilityLabel="Enviar" style={({ pressed }) => [s.enviar, { backgroundColor: q.trim() && !pensando ? c.acento : c.linea, transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
              <Icono nombre="enviar" color={q.trim() && !pensando ? c.acentoTinta : c.tinta3} />
            </Pressable>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  cabecera: { flexDirection: 'row', alignItems: 'center', gap: espacio.s, paddingHorizontal: margen, paddingBottom: espacio.s },
  lista: { padding: margen, gap: espacio.m, maxWidth: 680, width: '100%', alignSelf: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
  burbuja: { maxWidth: '86%', paddingHorizontal: espacio.l, paddingVertical: espacio.m, borderRadius: radio.tarjeta },
  mia: { alignSelf: 'flex-end', borderBottomRightRadius: 6 },
  autor: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
  entrada: { flexDirection: 'row', alignItems: 'flex-end', gap: espacio.s, paddingHorizontal: margen, paddingTop: espacio.s, borderTopWidth: StyleSheet.hairlineWidth },
  campo: { flex: 1, minHeight: 48, maxHeight: 140, borderRadius: radio.boton, borderWidth: 1, paddingHorizontal: espacio.l, paddingTop: 13, paddingBottom: 13, fontFamily: fuentes.sans, fontSize: 16 },
  enviar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
