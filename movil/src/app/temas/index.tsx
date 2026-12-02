// Explorador de temas: diccionarios bíblicos temáticos de dominio público (traducción de Conociendo).
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Cabecera } from '@/components/Cabecera';
import { EstadoVacio, Esqueleto } from '@/components/ui/Estados';
import { Icono } from '@/components/ui/Icono';
import { Escena } from '@/components/ui/Pantalla';
import { Texto } from '@/components/ui/Texto';
import { listaTemas } from '@/data/herramientas';
import { norm } from '@/data/libros';
import { useTema } from '@/theme/ThemeProvider';
import { alturaBoton, espacio, fuentes, margen, radio } from '@/theme/tokens';

type Tema = { titulo: string; entradas: { dic: string; clave: string }[] };

export default function Temas() {
  const { c } = useTema();
  const router = useRouter();
  const ins = useSafeAreaInsets();
  const [temas, setTemas] = useState<Tema[] | null>(null);
  const [error, setError] = useState(false);
  const [q, setQ] = useState('');
  useEffect(() => {
    listaTemas().then(setTemas).catch(() => setError(true));
  }, []);
  const lista = (temas ?? []).filter((t) => !q.trim() || norm(t.titulo).includes(norm(q)));

  return (
    <View style={{ flex: 1, backgroundColor: c.fondo }}>
      <Escena tenue />
      <FlatList
        data={lista}
        keyExtractor={(t) => t.titulo}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: ins.top + espacio.s, paddingBottom: ins.bottom + espacio.xl, paddingHorizontal: margen, gap: espacio.s, maxWidth: 680, width: '100%', alignSelf: 'center' }}
        ListHeaderComponent={
          <View style={{ gap: espacio.l, marginBottom: espacio.s }}>
            <Cabecera sobre="Herramientas" titulo="Explorador de temas" />
            <Texto tono="tinta2">Easton, Smith, Fausset, Hastings, Hawker, Nave, Torrey y Hitchcock, traducidos al español.</Texto>
            <View style={[s.buscador, { backgroundColor: c.superficie, borderColor: c.linea }]}>
              <Icono nombre="buscar" color={c.tinta2} />
              <TextInput value={q} onChangeText={setQ} placeholder="Gracia, pacto, santidad…" placeholderTextColor={c.tinta3} autoCorrect={false} maxFontSizeMultiplier={1.3} accessibilityLabel="Buscar tema" style={[s.input, { color: c.tinta }]} />
            </View>
            {!temas && !error ? <><Esqueleto alto={56} /><Esqueleto alto={56} /><Esqueleto alto={56} /></> : null}
          </View>
        }
        ListEmptyComponent={error ? <EstadoVacio imagen="red" titulo="Sin conexión" texto="Conéctate una vez para guardar los diccionarios en el teléfono." /> : temas ? <EstadoVacio imagen="busqueda" titulo="Sin temas con ese nombre" texto="Prueba con otra palabra." /> : undefined}
        renderItem={({ item }) => (
          <Pressable onPress={() => router.push({ pathname: '/temas/[id]', params: { id: item.titulo } })} accessibilityRole="button" accessibilityLabel={item.titulo} style={({ pressed }) => [s.fila, { backgroundColor: c.vidrio, borderColor: c.linea, transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
            <View style={{ flex: 1 }}>
              <Texto v="titular">{item.titulo}</Texto>
              <Texto v="etiqueta" tono="tinta3">{item.entradas.length} diccionario{item.entradas.length === 1 ? '' : 's'}</Texto>
            </View>
            <Icono nombre="chevron" color={c.tinta3} tam={20} />
          </Pressable>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  buscador: { flexDirection: 'row', alignItems: 'center', gap: espacio.s, height: alturaBoton, borderRadius: radio.boton, borderWidth: 1, paddingHorizontal: espacio.l },
  input: { flex: 1, fontFamily: fuentes.sans, fontSize: 16, height: '100%' },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.m, minHeight: 60, paddingHorizontal: espacio.l, paddingVertical: espacio.m, borderRadius: radio.boton, borderWidth: StyleSheet.hairlineWidth },
});
