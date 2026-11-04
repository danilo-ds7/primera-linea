// Cabecera de las pantallas secundarias: volver, sobretítulo y título.
import { useRouter } from 'expo-router';
import { ReactNode } from 'react';
import { View } from 'react-native';

import { espacio } from '@/theme/tokens';

import { Boton } from './ui/Boton';
import { Texto } from './ui/Texto';

export function Cabecera({ sobre, titulo, derecha }: { sobre?: string; titulo: string; derecha?: ReactNode }) {
  const router = useRouter();
  return (
    <View style={{ gap: espacio.s }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: espacio.s }}>
        <Boton tipo="icono" icono="flechaIzq" etiqueta="Volver" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        <View style={{ flex: 1 }} />
        {derecha}
      </View>
      <View style={{ gap: 2 }}>
        {sobre ? <Texto v="sobretitulo" tono="tinta2">{sobre}</Texto> : null}
        <Texto v="titulo1" accessibilityRole="header">{titulo}</Texto>
      </View>
    </View>
  );
}
