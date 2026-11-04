// Planes de lectura.
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Cabecera } from '@/components/Cabecera';
import { Icono } from '@/components/ui/Icono';
import { Pantalla } from '@/components/ui/Pantalla';
import { Tarjeta } from '@/components/ui/Tarjeta';
import { Texto } from '@/components/ui/Texto';
import { diaDeHoy, PLANES, useAvances } from '@/services/planes';
import { useTema } from '@/theme/ThemeProvider';
import { espacio, radio } from '@/theme/tokens';

export default function Planes() {
  const { c } = useTema();
  const router = useRouter();
  const avances = useAvances();
  const orden = [...PLANES].sort((a, b) => Number(!!avances[b.id]) - Number(!!avances[a.id]));
  return (
    <Pantalla conBarra={false} escena="tenue">
      <Cabecera sobre="Herramientas" titulo="Planes de lectura" />
      {orden.map((p) => {
        const a = avances[p.id];
        const pct = a ? Math.round((a.hechos.length / p.dias) * 100) : 0;
        return (
          <Pressable key={p.id} onPress={() => router.push({ pathname: '/planes/[id]', params: { id: p.id } })} accessibilityRole="button" accessibilityLabel={p.nombre} style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.98 : 1 }] })}>
            <Tarjeta color={a ? c.literario : undefined}>
              <View style={s.fila}>
                <View style={[s.icono, { backgroundColor: c.acentoSuave }]}><Icono nombre="calendario" color={c.literario} /></View>
                <View style={{ flex: 1 }}>
                  <Texto v="titular">{p.nombre}</Texto>
                  <Texto v="etiqueta" tono="tinta3">{a ? `Día ${diaDeHoy(a, p.dias)} de ${p.dias} · ${pct} % leído` : `${p.dias} días`}</Texto>
                </View>
                <Icono nombre="chevron" color={c.tinta3} tam={20} />
              </View>
              <Texto v="cuerpoChico" tono="tinta2">{p.descripcion}</Texto>
              {a ? <View style={[s.barra, { backgroundColor: c.linea }]}><View style={{ width: `${pct}%`, height: '100%', backgroundColor: c.literario, borderRadius: 3 }} /></View> : null}
            </Tarjeta>
          </Pressable>
        );
      })}
    </Pantalla>
  );
}

const s = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.m },
  icono: { width: 44, height: 44, borderRadius: radio.boton, alignItems: 'center', justifyContent: 'center' },
  barra: { height: 6, borderRadius: 3, overflow: 'hidden' },
});
