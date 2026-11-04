// Barra inferior de vidrio: 5 destinos al alcance del pulgar, activo en el acento.
import { BlurView } from 'expo-blur';
import { usePathname, useRouter } from 'expo-router';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTema } from '@/theme/ThemeProvider';
import { espacio, fuentes, margen, radio } from '@/theme/tokens';

import { Icono, NombreIcono } from './ui/Icono';
import { ALTO_BARRA } from './ui/Pantalla';
import { Texto } from './ui/Texto';

const DESTINOS: { ruta: '/' | '/estudiar' | '/herramientas' | '/guardados' | '/ajustes'; nombre: string; icono: NombreIcono }[] = [
  { ruta: '/', nombre: 'Inicio', icono: 'inicio' },
  { ruta: '/estudiar', nombre: 'Estudiar', icono: 'cuatro' },
  { ruta: '/herramientas', nombre: 'Herramientas', icono: 'herramientas' },
  { ruta: '/guardados', nombre: 'Guardados', icono: 'marcador' },
  { ruta: '/ajustes', nombre: 'Ajustes', icono: 'ajustes' },
];

export function BarraPestanas() {
  const { c } = useTema();
  const ins = useSafeAreaInsets();
  const ruta = usePathname();
  const router = useRouter();
  return (
    <View style={[s.envoltura, { bottom: Math.max(ins.bottom, espacio.m) }]} pointerEvents="box-none">
      <View style={[s.barra, { borderColor: c.linea, backgroundColor: Platform.OS === 'android' ? c.superficie : 'transparent' }]} accessibilityRole="tablist">
        {Platform.OS !== 'android' ? <BlurView intensity={50} tint={c.desenfoque} style={StyleSheet.absoluteFill} /> : null}
        <View style={[StyleSheet.absoluteFill, { backgroundColor: c.barra }]} />
        {DESTINOS.map((d) => {
          const activo = ruta === d.ruta;
          const color = activo ? c.acento : c.tinta2;
          return (
            <Pressable
              key={d.ruta}
              onPress={() => router.navigate(d.ruta)}
              accessibilityRole="tab"
              accessibilityState={{ selected: activo }}
              accessibilityLabel={d.nombre}
              style={({ pressed }) => [s.item, activo && { backgroundColor: c.acentoSuave }, { transform: [{ scale: pressed ? 0.95 : 1 }] }]}>
              <Icono nombre={d.icono} color={color} grosor={activo ? 2 : 1.8} />
              <Texto v="sobretitulo" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={{ color, fontFamily: activo ? fuentes.sansBold : fuentes.sansSemi, textTransform: 'none', letterSpacing: -0.2, fontSize: 10 }}>{d.nombre}</Texto>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  envoltura: { position: 'absolute', left: margen, right: margen },
  barra: { height: ALTO_BARRA, borderRadius: radio.hoja, borderWidth: 1, overflow: 'hidden', flexDirection: 'row', padding: 6, gap: 2 },
  item: { flex: 1, borderRadius: 18, alignItems: 'center', justifyContent: 'center', gap: 2 },
});
