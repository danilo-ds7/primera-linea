// Gráficos de la minería de texto: ficha «Qué muestra / Hallazgo / Decisión», nube, barras, red, mapa y matriz de relaciones.
import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Rect, Text as SvgText } from 'react-native-svg';

import { Tarjeta } from '@/components/ui/Tarjeta';
import { Texto } from '@/components/ui/Texto';
import { circulo, tamanoNube } from '@/data/mineria-core';
import { useTema } from '@/theme/ThemeProvider';
import { espacio, fuentes, radio, tipo } from '@/theme/tokens';

export type Lemas = Map<string, { l: string; x?: string }>;
export type Vista = { idioma: 'es' | 'or'; he: boolean; lemas: Lemas; formas?: Map<string, string> };

/** Cómo se muestra un término: palabra española, o lema del original (con transliteración). */
export function nombreTermino(t: string, v: Vista): { p: string; s?: string } {
  if (v.idioma === 'es') return { p: v.formas?.get(t) ?? t };
  const x = v.lemas.get(t);
  return { p: x?.l ?? t, s: x?.x ? `${x.x} · ${t}` : t };
}
export function estiloOriginal(v: Vista, tam: number) {
  if (v.idioma === 'es') return { fontFamily: fuentes.sansSemi, fontSize: tam, lineHeight: Math.round(tam * 1.25) };
  return v.he ? { fontFamily: fuentes.hebreo, fontSize: tam * 1.1, lineHeight: Math.round(tam * 1.9) } : { fontFamily: fuentes.griego, fontSize: tam * 1.05, lineHeight: Math.round(tam * 1.5) };
}

/** Tarjeta de un gráfico con la estructura de la presentación: qué muestra, hallazgo y decisión. */
export function Ficha({ g, titulo, muestra, hallazgo, decision, children, color }: { g: string; titulo: string; muestra: string; hallazgo?: string; decision?: string; children: ReactNode; color?: string }) {
  const { c } = useTema();
  return (
    <Tarjeta color={color ?? c.acento} vidrio={false}>
      <View style={s.cab}>
        <View style={[s.g, { backgroundColor: c.acentoSuave }]}><Texto v="sobretitulo" style={{ color: c.acento, letterSpacing: 0.5 }}>{g}</Texto></View>
        <Texto v="titular" style={{ flex: 1 }}>{titulo}</Texto>
      </View>
      {children}
      <View style={[s.pie, { borderTopColor: c.linea }]}>
        <Texto v="cuerpoChico" tono="tinta2"><Texto v="cuerpoChico" style={{ fontFamily: fuentes.sansBold, lineHeight: tipo.cuerpoChico.lineHeight }}>Qué muestra: </Texto>{muestra}</Texto>
        {hallazgo ? <Texto v="cuerpoChico" tono="tinta2"><Texto v="cuerpoChico" style={{ fontFamily: fuentes.sansBold, lineHeight: tipo.cuerpoChico.lineHeight }}>Hallazgo: </Texto>{hallazgo}</Texto> : null}
        {decision ? <Texto v="cuerpoChico" tono="tinta2"><Texto v="cuerpoChico" style={{ fontFamily: fuentes.sansBold, lineHeight: tipo.cuerpoChico.lineHeight }}>Para el estudio: </Texto>{decision}</Texto> : null}
      </View>
    </Tarjeta>
  );
}

const PALETA = (c: ReturnType<typeof useTema>['c']) => [c.historico, c.filologico, c.teologico, c.literario, c.acento];

/** G1 · Nube de palabras: tamaño = frecuencia. Tocar una palabra la abre en «Contexto». */
export function Nube({ frec, v, onTermino }: { frec: [string, number][]; v: Vista; onTermino: (t: string) => void }) {
  const { c } = useTema();
  const top = frec.slice(0, 36);
  const max = top[0]?.[1] ?? 1;
  const orden = [...top].sort((a, b) => (a[0] < b[0] ? -1 : 1)); // orden alfabético: evita leerla como ranking
  const col = PALETA(c);
  return (
    <View style={[s.nube, v.idioma === 'or' && v.he && { flexDirection: 'row-reverse' }]}>
      {orden.map(([t, n], i) => (
        <Pressable key={t} onPress={() => onTermino(t)} accessibilityRole="button" accessibilityLabel={`${nombreTermino(t, v).p}, ${n} veces`} hitSlop={4}>
          <Texto style={[estiloOriginal(v, tamanoNube(n, max, 13, 34)), { color: col[i % col.length] }]}>{nombreTermino(t, v).p}</Texto>
        </Pressable>
      ))}
    </View>
  );
}

/** Barras horizontales (G2, G3, temas): etiqueta, barra y valor. */
export function Barras({ filas, v, color, formato = (x: number) => String(x), onTermino }: { filas: [string, number][]; v?: Vista; color?: string; formato?: (x: number) => string; onTermino?: (t: string) => void }) {
  const { c } = useTema();
  const max = Math.max(1e-9, ...filas.map((f) => f[1]));
  return (
    <View style={{ gap: 6 }}>
      {filas.map(([t, n]) => {
        const nom = v ? nombreTermino(t, v) : { p: t };
        return (
          <Pressable key={t} disabled={!onTermino} onPress={() => onTermino?.(t)} style={s.barra} accessibilityLabel={`${nom.p}: ${formato(n)}`}>
            <View style={{ width: 118 }}>
              <Texto numberOfLines={1} style={v ? estiloOriginal(v, 14) : tipo.cuerpoChico}>{nom.p}</Texto>
              {nom.s ? <Texto v="etiqueta" tono="tinta3" numberOfLines={1} style={{ fontSize: 11, lineHeight: 14 }}>{nom.s}</Texto> : null}
            </View>
            <View style={[s.fondoBarra, { backgroundColor: c.linea }]}><View style={{ width: `${Math.max(3, (n / max) * 100)}%`, height: '100%', borderRadius: 4, backgroundColor: color ?? c.filologico }} /></View>
            <Texto v="etiqueta" tono="tinta2" style={{ width: 48, textAlign: 'right' }}>{formato(n)}</Texto>
          </Pressable>
        );
      })}
    </View>
  );
}

/** G4 · Red de co-ocurrencia: nodo = término (tamaño por frecuencia); línea = aparecen juntos (grosor por veces). */
export function Red({ nodos, aristas, v, ancho }: { nodos: { t: string; n: number }[]; aristas: { a: number; b: number; w: number }[]; v: Vista; ancho: number }) {
  const { c } = useTema();
  const alto = Math.min(ancho, 360);
  const pos = circulo(nodos.length).map(([x, y]) => [x * ancho, y * alto]);
  const maxN = Math.max(1, ...nodos.map((n) => n.n));
  const maxW = Math.max(1, ...aristas.map((e) => e.w));
  const fam = v.idioma === 'es' ? fuentes.sansSemi : v.he ? fuentes.hebreo : fuentes.griego;
  return (
    <Svg width={ancho} height={alto}>
      {aristas.map((e, i) => <Line key={i} x1={pos[e.a][0]} y1={pos[e.a][1]} x2={pos[e.b][0]} y2={pos[e.b][1]} stroke={c.acento} strokeOpacity={0.25 + 0.6 * (e.w / maxW)} strokeWidth={1 + 4 * (e.w / maxW)} />)}
      {nodos.map((n, i) => {
        const r = 6 + 12 * Math.sqrt(n.n / maxN);
        return (
          <G key={n.t}>
            <Circle cx={pos[i][0]} cy={pos[i][1]} r={r} fill={c.superficie} stroke={c.filologico} strokeWidth={2} />
            <SvgText x={pos[i][0]} y={pos[i][1] + r + 13} fontSize={12} fontFamily={fam} fill={c.tinta} textAnchor="middle">{nombreTermino(n.t, v).p}</SvgText>
          </G>
        );
      })}
    </Svg>
  );
}

/** G6 · Mapa de embeddings: cada punto es un documento; color = grupo semántico. */
export function Mapa({ puntos, grupos, etiquetas, ancho, marcado, onPunto }: { puntos: [number, number][]; grupos: number[]; etiquetas: string[]; ancho: number; marcado?: number; onPunto: (i: number) => void }) {
  const { c } = useTema();
  const alto = Math.min(ancho, 320);
  const xs = puntos.map((p) => p[0]), ys = puntos.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const px = (x: number) => 20 + ((x - x0) / (x1 - x0 || 1)) * (ancho - 40);
  const py = (y: number) => 20 + ((y - y0) / (y1 - y0 || 1)) * (alto - 40);
  const col = PALETA(c);
  return (
    <Svg width={ancho} height={alto}>
      <Rect x={0} y={0} width={ancho} height={alto} rx={12} fill={c.fondo} />
      {puntos.map((p, i) => (
        <Circle key={i} cx={px(p[0])} cy={py(p[1])} r={i === marcado ? 9 : 6} fill={col[grupos[i] % col.length]} fillOpacity={0.85} stroke={i === marcado ? c.tinta : 'none'} strokeWidth={2} onPress={() => onPunto(i)} />
      ))}
      {puntos.length <= 40 ? puntos.map((p, i) => <SvgText key={`t${i}`} x={px(p[0]) + 8} y={py(p[1]) + 4} fontSize={10} fill={c.tinta2}>{etiquetas[i]}</SvgText>) : null}
    </Svg>
  );
}

/** Mapa de relaciones (tipo atención): fila = palabra que consulta; columna = palabra consultada. */
export function MatrizRelaciones({ tokens, pares, v, ancho }: { tokens: string[]; pares: { de: number; a: number; peso: number }[]; v: Vista; ancho: number }) {
  const { c } = useTema();
  const n = tokens.length;
  const izq = 86;
  const celda = Math.max(14, Math.min(26, (ancho - izq) / Math.max(1, n)));
  const M = Array.from({ length: n }, () => new Array(n).fill(0));
  pares.forEach((p) => { if (M[p.de] && p.a < n) M[p.de][p.a] = Math.max(M[p.de][p.a], Math.min(1, Math.max(0, p.peso))); });
  const fam = v.idioma === 'es' ? fuentes.sans : v.he ? fuentes.hebreo : fuentes.griego;
  return (
    <Svg width={izq + n * celda} height={n * celda + 4}>
      {tokens.map((t, i) => <SvgText key={`f${i}`} x={izq - 6} y={i * celda + celda * 0.68} fontSize={11} fontFamily={fam} fill={c.tinta} textAnchor="end">{t.slice(0, 14)}</SvgText>)}
      {M.map((fila, i) => fila.map((w, j) => <Rect key={`${i}-${j}`} x={izq + j * celda} y={i * celda} width={celda - 2} height={celda - 2} rx={3} fill={c.filologico} fillOpacity={0.06 + 0.9 * w} />))}
    </Svg>
  );
}

const s = StyleSheet.create({
  cab: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
  g: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: radio.boton },
  pie: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: espacio.s, gap: 4, marginTop: espacio.xs },
  nube: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'center', paddingVertical: espacio.s },
  barra: { flexDirection: 'row', alignItems: 'center', gap: espacio.s, minHeight: 28 },
  fondoBarra: { flex: 1, height: 12, borderRadius: 4, overflow: 'hidden' },
});
