// Bienvenida: 3 pantallas con los beneficios del elevator pitch.
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ComponentRef, useRef, useState } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Boton } from '@/components/ui/Boton';
import { Texto } from '@/components/ui/Texto';
import { marcarOnboarding } from '@/services/almacen';
import { espacio, margen, paletas, radio } from '@/theme/tokens';

const PASOS = [
  { img: require('../../assets/onboarding_1.png'), titulo: 'Escribe la cita', texto: '«Lv 23:4», «Juan 1» o «Salmo 23». Conociendo abre el versículo o el capítulo completo al instante.' },
  { img: require('../../assets/onboarding_2.png'), titulo: 'Toca la palabra', texto: 'Mira el hebreo o el griego, su forma, su raíz y cómo la traduce Reina-Valera, sin saber el idioma.' },
  { img: require('../../assets/onboarding_3.png'), titulo: 'Cuatro miradas y paralelos', texto: 'Histórica, filológica, teológica y literaria, con su fuente, y los pasajes que iluminan el texto. También sin conexión.' },
];

export default function Onboarding() {
  const router = useRouter();
  const ins = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const [i, setI] = useState(0);
  const noche = paletas.noche;

  const terminar = async () => { await marcarOnboarding(true); router.replace('/'); };
  const siguiente = () => {
    if (i >= PASOS.length - 1) { terminar(); return; }
    ref.current?.scrollTo({ x: (i + 1) * width, animated: true });
    setI(i + 1);
  };
  const alMover = (ev: NativeSyntheticEvent<NativeScrollEvent>) => setI(Math.round(ev.nativeEvent.contentOffset.x / width));

  return (
    <View style={{ flex: 1, backgroundColor: noche.fondo, paddingTop: ins.top, paddingBottom: ins.bottom + espacio.l }}>
      <View style={[s.arriba, { paddingHorizontal: margen }]}>
        <Texto v="titulo2" style={{ color: noche.tinta }}>Conociendo</Texto>
        <Boton tipo="texto" texto="Saltar" onPress={terminar} style={{ minWidth: 60 }} />
      </View>
      <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={alMover} onScrollEndDrag={alMover} scrollEventThrottle={16}>
        {PASOS.map((p) => (
          <View key={p.titulo} style={{ width, paddingHorizontal: margen + 8, justifyContent: 'center', gap: espacio.xl }}>
            <Image source={p.img} style={[s.img, { width: width - 2 * margen - 16, height: width - 2 * margen - 16 }]} contentFit="cover" accessibilityIgnoresInvertColors />
            <View style={{ gap: espacio.s }}>
              <Texto v="titulo1" style={{ color: noche.tinta }}>{p.titulo}</Texto>
              <Texto style={{ color: noche.tinta2, fontSize: 17, lineHeight: 26 }}>{p.texto}</Texto>
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={{ paddingHorizontal: margen, gap: espacio.l }}>
        <View style={s.puntos} accessibilityLabel={`Paso ${i + 1} de ${PASOS.length}`}>
          {PASOS.map((_, k) => <View key={k} style={[s.punto, { backgroundColor: k === i ? noche.acento : noche.linea, width: k === i ? 24 : 8 }]} />)}
        </View>
        <Boton texto={i === PASOS.length - 1 ? 'Comenzar' : 'Siguiente'} onPress={siguiente} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  arriba: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 52 },
  img: { borderRadius: radio.hoja, alignSelf: 'center' },
  puntos: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  punto: { height: 8, borderRadius: 4 },
});
