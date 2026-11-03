// Contenedor de pantalla: escena del modo actual detrás, safe areas y desplazamiento.
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTema } from '@/theme/ThemeProvider';
import { escenas, espacio, margen } from '@/theme/tokens';

export const ALTO_BARRA = 64;

export function Escena({ alto, tenue = false }: { alto?: number; tenue?: boolean }) {
  const { modo, c } = useTema();
  const { height } = useWindowDimensions();
  const h = alto ?? (tenue ? 360 : Math.min(height * 0.8, 680));
  return (
    <View style={[StyleSheet.absoluteFill, { height: h, opacity: tenue ? 0.4 : 1 }]} pointerEvents="none">
      <Image source={escenas[modo]} style={StyleSheet.absoluteFill} contentFit="cover" contentPosition="top" transition={300} />
      <LinearGradient colors={['transparent', c.fondo]} locations={[0.55, 1]} style={StyleSheet.absoluteFill} />
    </View>
  );
}

type Props = { children: ReactNode; escena?: boolean | 'tenue'; desplazable?: boolean; conBarra?: boolean; alRefrescar?: () => void; refrescando?: boolean };

export function Pantalla({ children, escena = true, desplazable = true, conBarra = true, alRefrescar, refrescando = false }: Props) {
  const { c } = useTema();
  const ins = useSafeAreaInsets();
  const relleno = { paddingTop: ins.top + espacio.s, paddingBottom: (conBarra ? ALTO_BARRA + espacio.xl : espacio.xl) + ins.bottom, paddingHorizontal: margen };
  return (
    <View style={{ flex: 1, backgroundColor: c.fondo }}>
      {escena ? <Escena tenue={escena === 'tenue'} /> : null}
      {desplazable ? (
        <ScrollView
          contentContainerStyle={[relleno, s.col]}
          keyboardShouldPersistTaps="handled"
          refreshControl={alRefrescar ? <RefreshControl refreshing={refrescando} onRefresh={alRefrescar} tintColor={c.acento} /> : undefined}>
          {children}
        </ScrollView>
      ) : (
        <View style={[relleno, s.col, { flex: 1 }]}>{children}</View>
      )}
    </View>
  );
}

const s = StyleSheet.create({ col: { gap: espacio.l, width: '100%', maxWidth: 640, alignSelf: 'center' } });
