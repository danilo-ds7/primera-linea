// Búsqueda de palabras o frases en toda la Reina-Valera 1909.
import { useRouter } from 'expo-router';
import { ReactElement, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Cabecera } from '@/components/Cabecera';
import { Chip } from '@/components/ui/Chip';
import { EstadoVacio } from '@/components/ui/Estados';
import { Icono } from '@/components/ui/Icono';
import { Escena } from '@/components/ui/Pantalla';
import { Texto } from '@/components/ui/Texto';
import { buscarBiblia, citaDe, Hallazgo } from '@/data/herramientas';
import { useTema } from '@/theme/ThemeProvider';
import { alturaBoton, espacio, fuentes, margen, radio, tipo } from '@/theme/tokens';

const EJEMPLOS = ['misericordia', 'fiesta solemne', '"el Santo de Israel"', 'pacto eterno', 'gloria de Jehová'];
type Filtro = 'todo' | 'at' | 'nt';

export default function Buscar() {
  const { c } = useTema();
  const router = useRouter();
  const ins = useSafeAreaInsets();
  const [q, setQ] = useState('');
  const [res, setRes] = useState<{ q: string; total: number; lista: Hallazgo[] } | null>(null);
  const [buscando, setBuscando] = useState(false);
  const [filtro, setFiltro] = useState<Filtro>('todo');

  const buscar = async (texto = q) => {
    const t = texto.trim();
    if (t.length < 2) return;
    setQ(t);
    setBuscando(true);
    try {
      setRes({ q: t, ...(await buscarBiblia(t)) });
    } finally {
      setBuscando(false);
    }
  };
  const lista = (res?.lista ?? []).filter((h) => filtro === 'todo' || (filtro === 'at' ? h.nl <= 39 : h.nl > 39));
  const palabras = (res?.q ?? '').replace(/["«»]/g, '').split(/\s+/).filter((p) => p.length > 2);

  return (
    <View style={{ flex: 1, backgroundColor: c.fondo }}>
      <Escena tenue />
      <FlatList
        data={lista}
        keyExtractor={(h) => `${h.nl}.${h.cap}.${h.ver}`}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: ins.top + espacio.s, paddingBottom: ins.bottom + espacio.xl, paddingHorizontal: margen, gap: espacio.m, maxWidth: 680, width: '100%', alignSelf: 'center' }}
        ListHeaderComponent={
          <View style={{ gap: espacio.l, marginBottom: espacio.s }}>
            <Cabecera sobre="Herramientas" titulo="Buscar en la Biblia" />
            <View style={[s.buscador, { backgroundColor: c.superficie, borderColor: c.linea }]}>
              <Icono nombre="buscar" color={c.tinta2} />
              <TextInput value={q} onChangeText={setQ} onSubmitEditing={() => buscar()} placeholder="Palabra o «frase exacta»" placeholderTextColor={c.tinta3} returnKeyType="search" autoCorrect={false} maxFontSizeMultiplier={1.3} accessibilityLabel="Buscar en la Biblia" style={[s.input, { color: c.tinta }]} />
              {buscando ? <ActivityIndicator color={c.acento} /> : null}
            </View>
            {!res ? <View style={s.chips}>{EJEMPLOS.map((e) => <Chip key={e} texto={e} onPress={() => buscar(e)} />)}</View> : null}
            {res ? (
              <>
                <Texto tono="tinta2">{res.total ? `${res.total} versículo${res.total === 1 ? '' : 's'} con «${res.q}»${res.total > res.lista.length ? ` (se muestran los primeros ${res.lista.length})` : ''} · Reina-Valera 1909` : ''}</Texto>
                {res.total ? <View style={s.chips}>{(['todo', 'at', 'nt'] as Filtro[]).map((f) => <Chip key={f} texto={f === 'todo' ? 'Toda la Biblia' : f === 'at' ? 'Antiguo T.' : 'Nuevo T.'} activo={filtro === f} onPress={() => setFiltro(f)} />)}</View> : null}
              </>
            ) : null}
          </View>
        }
        ListEmptyComponent={res && !buscando ? <EstadoVacio imagen="busqueda" titulo="Sin resultados" texto="Prueba con menos palabras o sin comillas. La búsqueda no distingue tildes." /> : undefined}
        renderItem={({ item }) => (
          <Pressable onPress={() => router.push(`/pasaje/${encodeURIComponent(citaDe(item))}`)} accessibilityRole="button" accessibilityLabel={`Estudiar ${citaDe(item)}`} style={({ pressed }) => [s.fila, { backgroundColor: c.vidrio, borderColor: c.linea, transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
            <Texto v="titular" style={{ color: c.acento }}>{citaDe(item)}</Texto>
            <Texto style={[tipo.cita, { fontSize: 19, lineHeight: 27 }]}>{marcar(item.texto, palabras, c.resaltado)}</Texto>
          </Pressable>
        )}
      />
    </View>
  );
}

/** Resalta las palabras buscadas (sin distinguir tildes). Los fragmentos llevan la misma altura de línea del párrafo. */
function marcar(texto: string, palabras: string[], fondo: string) {
  if (!palabras.length) return texto;
  const quitar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const base = quitar(texto);
  const marcas: [number, number][] = [];
  palabras.forEach((p) => { const w = quitar(p); let i = base.indexOf(w); while (i >= 0) { marcas.push([i, i + w.length]); i = base.indexOf(w, i + w.length); } });
  if (!marcas.length) return texto;
  marcas.sort((a, b) => a[0] - b[0]);
  const out: (string | ReactElement)[] = [];
  let pos = 0;
  marcas.forEach(([a, b], k) => {
    if (a < pos) return;
    out.push(texto.slice(pos, a));
    out.push(<Texto key={k} style={[tipo.cita, { fontSize: 19, lineHeight: 27, backgroundColor: fondo }]}>{texto.slice(a, b)}</Texto>);
    pos = b;
  });
  out.push(texto.slice(pos));
  return out;
}

const s = StyleSheet.create({
  buscador: { flexDirection: 'row', alignItems: 'center', gap: espacio.s, height: alturaBoton + 4, borderRadius: radio.boton, borderWidth: 1, paddingHorizontal: espacio.l },
  input: { flex: 1, fontFamily: fuentes.sans, fontSize: 17, height: '100%' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
  fila: { padding: espacio.l, borderRadius: radio.tarjeta, borderWidth: StyleSheet.hairlineWidth, gap: 4 },
});
