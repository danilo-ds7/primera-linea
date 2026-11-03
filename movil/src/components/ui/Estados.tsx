// Estado vacío, error, carga (skeleton) y aviso sin conexión.
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { useConexion } from '@/hooks/useConexion';
import { useTema } from '@/theme/ThemeProvider';
import { espacio, radio } from '@/theme/tokens';

import { Boton } from './Boton';
import { Icono } from './Icono';
import { Texto } from './Texto';

const IMAGENES = {
  guardados: require('../../../assets/empty_guardados.png'),
  busqueda: require('../../../assets/empty_busqueda.png'),
  red: require('../../../assets/empty_sin_conexion.png'),
} as const;

export function EstadoVacio({ imagen, titulo, texto, accion, onAccion }: { imagen: keyof typeof IMAGENES; titulo: string; texto: string; accion?: string; onAccion?: () => void }) {
  return (
    <View style={s.vacio} accessibilityRole="summary">
      <Image source={IMAGENES[imagen]} style={s.img} contentFit="cover" accessibilityIgnoresInvertColors />
      <Texto v="titulo2" style={{ textAlign: 'center' }}>{titulo}</Texto>
      <Texto tono="tinta2" style={{ textAlign: 'center' }}>{texto}</Texto>
      {accion && onAccion ? <Boton texto={accion} onPress={onAccion} style={{ alignSelf: 'stretch' }} /> : null}
    </View>
  );
}

/** Placeholder animado mientras carga. */
export function Esqueleto({ alto = 18, ancho = '100%' as const, radioBorde = 8 }: { alto?: number; ancho?: number | '100%'; radioBorde?: number }) {
  const { c } = useTema();
  const [op] = useState(() => new Animated.Value(0.4));
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([Animated.timing(op, { toValue: 0.9, duration: 700, useNativeDriver: true }), Animated.timing(op, { toValue: 0.4, duration: 700, useNativeDriver: true })]));
    a.start();
    return () => a.stop();
  }, [op]);
  return <Animated.View style={{ height: alto, width: ancho, borderRadius: radioBorde, backgroundColor: c.linea, opacity: op }} accessibilityLabel="Cargando" />;
}

/** Aviso fijo cuando no hay internet: lo ya abierto sigue funcionando. */
export function AvisoConexion() {
  const { c } = useTema();
  const hay = useConexion();
  if (hay) return null;
  return (
    <View style={[s.aviso, { backgroundColor: c.acentoSuave, borderColor: c.linea }]} accessibilityLiveRegion="polite">
      <Icono nombre="nube" tam={18} color={c.acento} />
      <Texto v="etiqueta" tono="tinta2" style={{ flex: 1 }}>Sin conexión: puedes seguir con los pasajes que ya abriste.</Texto>
    </View>
  );
}

const s = StyleSheet.create({
  vacio: { alignItems: 'center', gap: espacio.m, paddingVertical: espacio.xl, paddingHorizontal: espacio.l },
  img: { width: 168, height: 168, borderRadius: radio.hoja },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: espacio.s, paddingHorizontal: espacio.m, paddingVertical: espacio.s, borderRadius: radio.boton, borderWidth: 1 },
});
