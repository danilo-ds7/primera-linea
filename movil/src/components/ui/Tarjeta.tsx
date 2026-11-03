import { BlurView } from 'expo-blur';
import { ReactNode } from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { useTema } from '@/theme/ThemeProvider';
import { espacio, radio, sombra } from '@/theme/tokens';

/** Tarjeta de vidrio (sobre la escena) o sólida (en listas y hojas). */
export function Tarjeta({ children, vidrio = true, style, color }: { children: ReactNode; vidrio?: boolean; style?: StyleProp<ViewStyle>; color?: string }) {
  const { c, modo } = useTema();
  const borde = color ? { borderTopWidth: 3, borderTopColor: color } : null;
  const base = [s.base, { borderColor: c.linea }, modo === 'noche' ? sombra.oscuro : sombra.claro, borde, style];
  if (vidrio && Platform.OS !== 'android') {
    return (
      <View style={[base, { overflow: 'hidden' }]}>
        <BlurView intensity={40} tint={c.desenfoque} style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: c.vidrio }]} />
        <View style={s.dentro}>{children}</View>
      </View>
    );
  }
  return <View style={[base, { backgroundColor: vidrio ? c.vidrio : c.superficie }]}><View style={s.dentro}>{children}</View></View>;
}

const s = StyleSheet.create({
  base: { borderRadius: radio.tarjeta, borderWidth: StyleSheet.hairlineWidth },
  dentro: { padding: espacio.l, gap: espacio.s },
});
