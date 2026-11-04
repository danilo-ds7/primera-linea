// Muestra las respuestas del asistente: párrafos, listas «- », títulos «#» y **negrita**.
// Los fragmentos en negrita llevan la misma altura de línea del párrafo (en iOS, un fragmento con otra altura descuadra todo el párrafo).
import { View } from 'react-native';

import { useTema } from '@/theme/ThemeProvider';
import { espacio, fuentes, tipo } from '@/theme/tokens';

import { Texto } from './ui/Texto';

function enLinea(t: string, lh: number, color: string) {
  return t.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((p, i) =>
    p.startsWith('**') && p.endsWith('**') ? <Texto key={i} style={{ fontFamily: fuentes.sansBold, lineHeight: lh, color }}>{p.slice(2, -2)}</Texto> : p.replace(/(^|\s)\*([^*]+)\*/g, '$1$2'),
  );
}

export function TextoRico({ texto }: { texto: string }) {
  const { c } = useTema();
  const lh = tipo.cuerpo.lineHeight;
  const bloques = texto.replace(/\r/g, '').split(/\n{2,}/);
  return (
    <View style={{ gap: espacio.s }}>
      {bloques.map((b, i) => {
        const lineas = b.split('\n').filter((l) => l.trim());
        if (lineas.every((l) => /^\s*([-*•]|\d+\.)\s+/.test(l))) {
          return (
            <View key={i} style={{ gap: 4 }}>
              {lineas.map((l, j) => {
                const num = /^\s*(\d+)\./.exec(l)?.[1];
                return (
                  <View key={j} style={{ flexDirection: 'row', gap: espacio.s }}>
                    <Texto style={{ color: c.acento, width: num ? 20 : 12 }}>{num ? `${num}.` : '•'}</Texto>
                    <Texto style={{ flex: 1 }}>{enLinea(l.replace(/^\s*([-*•]|\d+\.)\s+/, ''), lh, c.tinta)}</Texto>
                  </View>
                );
              })}
            </View>
          );
        }
        if (/^#{1,4}\s/.test(lineas[0] ?? '')) {
          return (
            <View key={i} style={{ gap: 4 }}>
              <Texto v="titular">{lineas[0].replace(/^#+\s*/, '').replace(/\*\*/g, '')}</Texto>
              {lineas.length > 1 ? <Texto>{enLinea(lineas.slice(1).join(' '), lh, c.tinta)}</Texto> : null}
            </View>
          );
        }
        return <Texto key={i}>{enLinea(lineas.join('\n'), lh, c.tinta)}</Texto>;
      })}
    </View>
  );
}
