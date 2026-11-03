import { useState } from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';

import { useTema } from '@/theme/ThemeProvider';
import { alturaBoton, espacio, fuentes, radio } from '@/theme/tokens';

import { Texto } from './Texto';

/** Campo de texto con etiqueta superior, anillo de foco del acento y mensaje de error. */
export function Campo({ etiqueta, error, ...rest }: TextInputProps & { etiqueta: string; error?: string | null }) {
  const { c } = useTema();
  const [foco, setFoco] = useState(false);
  return (
    <View style={{ gap: espacio.xs }}>
      <Texto v="etiqueta" tono="tinta2">{etiqueta}</Texto>
      <TextInput
        placeholderTextColor={c.tinta3}
        accessibilityLabel={etiqueta}
        maxFontSizeMultiplier={1.3}
        {...rest}
        onFocus={(e) => { setFoco(true); rest.onFocus?.(e); }}
        onBlur={(e) => { setFoco(false); rest.onBlur?.(e); }}
        style={[s.campo, { backgroundColor: c.superficie, color: c.tinta, borderColor: error ? '#ef4444' : foco ? c.acento : c.linea, borderWidth: foco ? 2 : 1 }]}
      />
      {error ? <Texto v="etiqueta" style={{ color: '#ef4444' }}>{error}</Texto> : null}
    </View>
  );
}

const s = StyleSheet.create({ campo: { height: alturaBoton, borderRadius: radio.boton, paddingHorizontal: espacio.l, fontFamily: fuentes.sans, fontSize: 16 } });
