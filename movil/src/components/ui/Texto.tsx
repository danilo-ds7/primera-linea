import { StyleProp, Text, TextProps, TextStyle } from 'react-native';

import { useTema } from '@/theme/ThemeProvider';
import { tipo } from '@/theme/tokens';

type Variante = keyof typeof tipo;
type Tono = 'tinta' | 'tinta2' | 'tinta3' | 'acento' | 'original';

/** Texto con la escala tipográfica y el color del modo actual. Respeta el tamaño de letra del sistema hasta 130 %. */
export function Texto({ v = 'cuerpo', tono = 'tinta', style, ...rest }: TextProps & { v?: Variante; tono?: Tono; style?: StyleProp<TextStyle> }) {
  const { c } = useTema();
  return <Text maxFontSizeMultiplier={1.3} {...rest} style={[tipo[v], { color: c[tono] }, style]} />;
}
