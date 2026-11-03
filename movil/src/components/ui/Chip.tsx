import { Pressable, StyleSheet, View } from 'react-native';

import { useTema } from '@/theme/ThemeProvider';
import { espacio, fuentes, radio } from '@/theme/tokens';

import { Texto } from './Texto';

/** Pastilla para opciones, pestañas cortas y etiquetas. Con onPress es un botón (zona táctil ≥ 44 pt). */
export function Chip({ texto, activo, onPress, color, punto, lleno }: { texto: string; activo?: boolean; onPress?: () => void; color?: string; punto?: string; lleno?: boolean }) {
  const { c, modo } = useTema();
  const fondo = activo ? color ?? c.acento : c.vidrio;
  const tinta = activo ? (color && modo === 'noche' ? '#0b1024' : color ? '#ffffff' : c.acentoTinta) : c.tinta2;
  const cuerpo = (
    <View style={[s.chip, lleno && s.lleno, { backgroundColor: fondo, borderColor: activo ? fondo : c.linea }]}>
      {punto ? <View style={[s.punto, { backgroundColor: activo ? tinta : punto }]} /> : null}
      <Texto v="etiqueta" numberOfLines={1} style={{ color: tinta, fontFamily: activo ? fuentes.sansBold : fuentes.sansSemi }}>{texto}</Texto>
    </View>
  );
  if (!onPress) return cuerpo;
  return (
    <Pressable onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: !!activo }} hitSlop={6} style={({ pressed }) => [lleno && { flex: 1 }, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}>
      {cuerpo}
    </Pressable>
  );
}

const s = StyleSheet.create({
  chip: { minHeight: 36, paddingHorizontal: 14, borderRadius: radio.pastilla, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: espacio.s - 2 },
  punto: { width: 7, height: 7, borderRadius: 4 },
  lleno: { paddingHorizontal: 6, justifyContent: 'center', minHeight: 44 },
});
