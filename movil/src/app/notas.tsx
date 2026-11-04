// Notas y resaltados: todos los versículos marcados, filtrables por color.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Cabecera } from '@/components/Cabecera';
import { Chip } from '@/components/ui/Chip';
import { EstadoVacio } from '@/components/ui/Estados';
import { Escena } from '@/components/ui/Pantalla';
import { Texto } from '@/components/ui/Texto';
import { leerCita, ORDEN } from '@/data/libros';
import { COLORES_MARCA, ColorMarca, colorMarca, useMarcas } from '@/services/marcas';
import { useTema } from '@/theme/ThemeProvider';
import { espacio, margen, radio } from '@/theme/tokens';

const orden = (cita: string) => { const r = leerCita(cita); return r ? r.nl * 1e6 + r.cap * 1e3 + (r.ver ?? 0) : 9e9; };

export default function Notas() {
  const { c } = useTema();
  const router = useRouter();
  const ins = useSafeAreaInsets();
  const { marcas, listo } = useMarcas();
  const [filtro, setFiltro] = useState<ColorMarca | 'notas' | 'todo'>('todo');
  const lista = Object.entries(marcas)
    .filter(([, m]) => filtro === 'todo' || (filtro === 'notas' ? !!m.nota : m.color === filtro))
    .sort((a, b) => orden(a[0]) - orden(b[0]));

  return (
    <View style={{ flex: 1, backgroundColor: c.fondo }}>
      <Escena tenue />
      <FlatList
        data={lista}
        keyExtractor={([k]) => k}
        contentContainerStyle={{ paddingTop: ins.top + espacio.s, paddingBottom: ins.bottom + espacio.xl, paddingHorizontal: margen, gap: espacio.m, maxWidth: 680, width: '100%', alignSelf: 'center' }}
        ListHeaderComponent={
          <View style={{ gap: espacio.l, marginBottom: espacio.s }}>
            <Cabecera sobre="Herramientas" titulo="Notas y resaltados" />
            <View style={s.chips}>
              <Chip texto="Todo" activo={filtro === 'todo'} onPress={() => setFiltro('todo')} />
              <Chip texto="Con nota" activo={filtro === 'notas'} onPress={() => setFiltro('notas')} />
              {COLORES_MARCA.map((x) => <Chip key={x.id} texto={x.nombre} punto={x.color} activo={filtro === x.id} onPress={() => setFiltro(x.id)} />)}
            </View>
          </View>
        }
        ListEmptyComponent={listo ? <EstadoVacio imagen="guardados" titulo="Aún no marcas versículos" texto="En cualquier versículo toca «Resaltar» o «Nota». Aquí se juntan todos, en orden bíblico." /> : undefined}
        renderItem={({ item: [cita, m] }) => (
          <Pressable onPress={() => router.push(`/pasaje/${encodeURIComponent(cita)}`)} accessibilityRole="button" accessibilityLabel={cita} style={({ pressed }) => [s.fila, { backgroundColor: c.vidrio, borderColor: c.linea, transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
            <View style={[s.marca, { backgroundColor: colorMarca(m.color) ?? c.linea }]} />
            <View style={{ flex: 1, gap: 2 }}>
              <Texto v="titular">{cita}</Texto>
              {m.nota ? <Texto tono="tinta2" numberOfLines={4}>{m.nota}</Texto> : <Texto v="etiqueta" tono="tinta3">{ORDEN[(leerCita(cita)?.nl ?? 1) - 1]}</Texto>}
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
  fila: { flexDirection: 'row', gap: espacio.m, padding: espacio.l, borderRadius: radio.tarjeta, borderWidth: StyleSheet.hairlineWidth },
  marca: { width: 6, borderRadius: 3 },
});
