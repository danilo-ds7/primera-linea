// Estudiar: escribir una cita o elegir libro y capítulo.
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Boton } from '@/components/ui/Boton';
import { Chip } from '@/components/ui/Chip';
import { AvisoConexion, EstadoVacio, Esqueleto } from '@/components/ui/Estados';
import { Icono } from '@/components/ui/Icono';
import { Pantalla } from '@/components/ui/Pantalla';
import { Tarjeta } from '@/components/ui/Tarjeta';
import { Texto } from '@/components/ui/Texto';
import { indiceCapitulos } from '@/data/estudio';
import { leerCita, ORDEN, textoCita } from '@/data/libros';
import { useAlmacen } from '@/services/almacen';
import { useTema } from '@/theme/ThemeProvider';
import { alturaBoton, espacio, fuentes, radio } from '@/theme/tokens';

const EJEMPLOS = ['Lv 23:4', 'Juan 1', 'Salmo 23', 'Isaías 57:15', 'Éx 34:6'];

export default function Estudiar() {
  const { c } = useTema();
  const router = useRouter();
  const { recientes } = useAlmacen();
  const [q, setQ] = useState('');
  const [error, setError] = useState(false);
  const [testamento, setTestamento] = useState<'AT' | 'NT'>('AT');
  const [libro, setLibro] = useState<number | null>(null);
  const [idx, setIdx] = useState<Record<string, number[]> | null>(null);
  const [sinIdx, setSinIdx] = useState(false);

  useEffect(() => {
    indiceCapitulos().then(setIdx).catch(() => setSinIdx(true));
  }, []);

  const ir = (cita: string) => router.push(`/pasaje/${encodeURIComponent(cita)}`);
  const estudiar = () => {
    const r = leerCita(q);
    if (!r) { setError(true); return; }
    setError(false);
    ir(textoCita(r));
  };

  const libros = ORDEN.map((n, i) => ({ n, nl: i + 1 })).filter((b) => (testamento === 'AT' ? b.nl <= 39 : b.nl > 39));
  const caps = libro && idx ? idx[String(libro)] ?? [] : [];

  return (
    <Pantalla escena="tenue">
      <Texto v="titulo1" accessibilityRole="header" style={{ marginTop: espacio.l }}>¿Qué pasaje quieres estudiar?</Texto>
      <AvisoConexion />

      <View style={[s.buscador, { backgroundColor: c.superficie, borderColor: error ? '#ef4444' : c.linea }]}>
        <Icono nombre="buscar" color={c.tinta2} />
        <TextInput
          value={q}
          onChangeText={(t) => { setQ(t); setError(false); }}
          onSubmitEditing={estudiar}
          placeholder="Lv 23:4, Juan 1, Salmo 23…"
          placeholderTextColor={c.tinta3}
          returnKeyType="go"
          autoCorrect={false}
          accessibilityLabel="Cita bíblica"
          maxFontSizeMultiplier={1.3}
          style={[s.input, { color: c.tinta }]}
        />
      </View>
      <Boton texto="Estudiar" icono="flechaDer" onPress={estudiar} deshabilitado={!q.trim()} />

      {error ? (
        <EstadoVacio imagen="busqueda" titulo="No reconozco esa cita" texto="Escribe el libro, el capítulo y, si quieres, el versículo. Por ejemplo: «Levítico 23:4», «Lv 23» o «1 Juan 4:8»." />
      ) : (
        <View style={s.chips}>{EJEMPLOS.map((e) => <Chip key={e} texto={e} onPress={() => { const r = leerCita(e); if (r) ir(textoCita(r)); }} />)}</View>
      )}

      <Tarjeta>
        <View style={s.fila}>
          <Texto v="titular">Elegir libro y capítulo</Texto>
          <View style={s.seg}>
            {(['AT', 'NT'] as const).map((t) => (
              <Chip key={t} texto={t === 'AT' ? 'Antiguo' : 'Nuevo'} activo={testamento === t} onPress={() => { setTestamento(t); setLibro(null); }} />
            ))}
          </View>
        </View>
        {libro === null ? (
          <View style={s.chips}>{libros.map((b) => <Chip key={b.nl} texto={b.n} onPress={() => setLibro(b.nl)} />)}</View>
        ) : (
          <View style={{ gap: espacio.m }}>
            <View style={s.fila}>
              <Texto v="titulo2">{ORDEN[libro - 1]}</Texto>
              <Boton tipo="texto" texto="Otro libro" onPress={() => setLibro(null)} />
            </View>
            {!idx && !sinIdx ? <Esqueleto alto={44} /> : null}
            {sinIdx ? <Texto tono="tinta2">Sin conexión: escribe la cita en el buscador.</Texto> : null}
            <View style={s.chips}>
              {caps.map((_, i) => <Chip key={i} texto={String(i + 1)} onPress={() => ir(`${ORDEN[libro - 1]} ${i + 1}`)} />)}
            </View>
            <Texto v="etiqueta" tono="tinta3">Toca un capítulo para estudiarlo completo; después elige un versículo.</Texto>
          </View>
        )}
      </Tarjeta>

      {recientes.length ? (
        <View style={{ gap: espacio.s }}>
          <Texto v="titulo2">Estudiados hace poco</Texto>
          <View style={s.chips}>{recientes.map((r) => <Chip key={r} texto={r} onPress={() => ir(r)} />)}</View>
        </View>
      ) : null}
    </Pantalla>
  );
}

const s = StyleSheet.create({
  buscador: { height: alturaBoton + 4, borderRadius: radio.pastilla, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', gap: espacio.s, paddingHorizontal: espacio.l },
  input: { flex: 1, fontFamily: fuentes.sansMedia, fontSize: 17, height: '100%' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: espacio.s },
  seg: { flexDirection: 'row', gap: 6 },
});
