import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Platform, Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

import { useTema } from '@/theme/ThemeProvider';
import { alturaBoton, espacio, fuentes, radio, toque } from '@/theme/tokens';

import { Icono, NombreIcono } from './Icono';
import { Texto } from './Texto';

type Props = {
  texto?: string;
  onPress: () => void;
  tipo?: 'primario' | 'secundario' | 'texto' | 'icono';
  icono?: NombreIcono;
  cargando?: boolean;
  deshabilitado?: boolean;
  etiqueta?: string; // accesibilidad
  style?: StyleProp<ViewStyle>;
};

const vibrar = () => { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); };

/** Botón con estados normal, presionado (escala 0,97), deshabilitado y cargando. */
export function Boton({ texto, onPress, tipo = 'primario', icono, cargando, deshabilitado, etiqueta, style }: Props) {
  const { c } = useTema();
  const off = deshabilitado || cargando;
  const colorTxt = tipo === 'primario' ? c.acentoTinta : tipo === 'icono' ? c.tinta : c.acento;
  const contenido = (
    <View style={s.fila}>
      {cargando ? <ActivityIndicator color={colorTxt} /> : icono ? <Icono nombre={icono} tam={20} color={colorTxt} /> : null}
      {texto ? <Texto v="titular" style={{ color: colorTxt, fontFamily: fuentes.sansBold }}>{texto}</Texto> : null}
    </View>
  );
  return (
    <Pressable
      onPress={() => { vibrar(); onPress(); }}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={etiqueta ?? texto}
      accessibilityState={{ disabled: !!off, busy: !!cargando }}
      hitSlop={tipo === 'texto' ? 8 : 0}
      style={({ pressed }) => [
        tipo === 'icono' ? [s.icono, { backgroundColor: c.vidrio, borderColor: c.linea }] : tipo === 'texto' ? s.texto : s.base,
        tipo === 'secundario' && { borderWidth: 1.5, borderColor: c.acento },
        { opacity: off ? 0.5 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
        style,
      ]}>
      {tipo === 'primario' ? (
        <LinearGradient colors={c.degradado} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[StyleSheet.absoluteFill, { borderRadius: radio.boton }]} />
      ) : null}
      {contenido}
    </Pressable>
  );
}

const s = StyleSheet.create({
  base: { height: alturaBoton, borderRadius: radio.boton, paddingHorizontal: espacio.xl, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  texto: { minHeight: toque, justifyContent: 'center', paddingHorizontal: espacio.xs },
  icono: { width: toque + 4, height: toque + 4, borderRadius: radio.pastilla, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
});
