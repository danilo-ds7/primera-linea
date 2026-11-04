// Comparación de versiones: el mismo pasaje en varias versiones, lado a lado en pantallas anchas (pantalla dividida).
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';

import { Cabecera } from '@/components/Cabecera';
import { Boton } from '@/components/ui/Boton';
import { Chip } from '@/components/ui/Chip';
import { Esqueleto } from '@/components/ui/Estados';
import { Pantalla } from '@/components/ui/Pantalla';
import { Tarjeta } from '@/components/ui/Tarjeta';
import { Texto } from '@/components/ui/Texto';
import { capituloVersion, Version, versionesPara } from '@/data/herramientas';
import { leerCita, textoCita } from '@/data/libros';
import { useTema } from '@/theme/ThemeProvider';
import { alturaBoton, espacio, fuentes, radio, tipo } from '@/theme/tokens';

const PREFERIDAS = ['valera', 'rv1862', 'codex', 'byzantine', 'kjv'];

export default function Comparar() {
  const { cita } = useLocalSearchParams<{ cita: string }>();
  const router = useRouter();
  const { c } = useTema();
  const { width } = useWindowDimensions();
  const r = leerCita(decodeURIComponent(cita ?? ''));
  const disponibles = r ? versionesPara(r.nl) : [];
  const testamento = r && r.nl > 39 ? 'nt' : 'at';
  const [porTestamento, setPorTestamento] = useState<Record<string, string[]>>({});
  const elegidas = porTestamento[testamento] ?? disponibles.filter((v) => PREFERIDAS.includes(v.id)).map((v) => v.id);
  const [textos, setTextos] = useState<Record<string, Record<string, string>>>({});
  const [q, setQ] = useState('');
  const clave = r ? `${r.nl}.${r.cap}` : '';

  useEffect(() => {
    if (!r) return;
    let vivo = true;
    elegidas.forEach((id) => {
      if (textos[`${clave}|${id}`]) return;
      capituloVersion(id, r.nl, r.cap).then((t) => { if (vivo) setTextos((x) => ({ ...x, [`${clave}|${id}`]: t })); });
    });
    return () => { vivo = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, elegidas.join(',')]);

  if (!r) return <Pantalla conBarra={false}><Cabecera titulo="Comparar versiones" /><Texto>No reconozco esa cita.</Texto></Pantalla>;

  const vers = elegidas.map((id) => disponibles.find((v) => v.id === id)).filter(Boolean) as Version[];
  const versos = r.ver ? [r.ver] : Object.keys(textos[`${clave}|valera`] ?? textos[`${clave}|${elegidas[0]}`] ?? {}).map(Number).sort((a, b) => a - b);
  const columnas = width >= 760 && vers.length > 1;
  const alternar = (id: string) => setPorTestamento((x) => ({ ...x, [testamento]: elegidas.includes(id) ? (elegidas.length > 1 ? elegidas.filter((y) => y !== id) : elegidas) : [...elegidas, id] }));
  const cambiar = () => { const n = leerCita(q); if (n) router.setParams({ cita: textoCita(n) }); };

  const textoDe = (v: Version, ver: number) => {
    const t = textos[`${clave}|${v.id}`];
    if (!t) return null;
    return t[String(ver)] ?? '—';
  };
  const estilo = (v: Version) =>
    v.original === 'he' ? [tipo.hebreo, { fontSize: 22, lineHeight: 38, textAlign: 'right' as const, writingDirection: 'rtl' as const, color: c.original }]
      : v.original === 'gr' ? [tipo.griego, { fontSize: 20, lineHeight: 30, color: c.original }]
        : v.original === 'sir' ? [{ fontSize: 22, lineHeight: 36, textAlign: 'right' as const, writingDirection: 'rtl' as const, color: c.original }]
          : [tipo.cita, { fontSize: 20, lineHeight: 29 }];

  return (
    <Pantalla conBarra={false} escena="tenue">
      <Cabecera sobre="Comparar versiones" titulo={textoCita(r)} />
      <View style={[s.buscador, { backgroundColor: c.superficie, borderColor: c.linea }]}>
        <TextInput value={q} onChangeText={setQ} onSubmitEditing={cambiar} placeholder="Otro pasaje: Jn 3:16, Sal 23…" placeholderTextColor={c.tinta3} returnKeyType="go" autoCorrect={false} maxFontSizeMultiplier={1.3} style={[s.input, { color: c.tinta }]} accessibilityLabel="Cambiar pasaje" />
        <Boton tipo="texto" texto="Ir" onPress={cambiar} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
        {disponibles.map((v) => <Chip key={v.id} texto={v.corto} activo={elegidas.includes(v.id)} onPress={() => alternar(v.id)} />)}
      </ScrollView>

      {versos.length === 0 ? <Tarjeta><Esqueleto alto={22} /><Esqueleto alto={22} /></Tarjeta> : null}
      {versos.map((ver) => (
        <View key={ver} style={{ gap: espacio.s }}>
          {!r.ver ? <Texto v="sobretitulo" style={{ color: c.acento }}>{`Versículo ${ver}`}</Texto> : null}
          <View style={columnas ? s.columnas : { gap: espacio.s }}>
            {vers.map((v) => {
              const t = textoDe(v, ver);
              return (
                <Tarjeta key={v.id} style={columnas ? { flex: 1 } : undefined}>
                  <Texto v="sobretitulo" tono="tinta2">{v.nombre}</Texto>
                  {t === null ? <Esqueleto alto={20} /> : <Texto style={estilo(v)}>{t}</Texto>}
                </Tarjeta>
              );
            })}
          </View>
        </View>
      ))}
      <View style={s.fila}>
        <Boton tipo="secundario" texto="Estudiar el pasaje" icono="cuatro" onPress={() => router.push(`/pasaje/${encodeURIComponent(textoCita(r))}`)} style={{ flex: 1 }} />
      </View>
      <Texto v="etiqueta" tono="tinta3">Versiones de dominio público. Toca una versión para agregarla o quitarla.</Texto>
    </Pantalla>
  );
}

const s = StyleSheet.create({
  buscador: { flexDirection: 'row', alignItems: 'center', height: alturaBoton, borderRadius: radio.boton, borderWidth: 1, paddingLeft: espacio.l },
  input: { flex: 1, fontFamily: fuentes.sans, fontSize: 16, height: '100%' },
  chips: { gap: espacio.s, paddingRight: espacio.l },
  columnas: { flexDirection: 'row', gap: espacio.s, alignItems: 'stretch' },
  fila: { flexDirection: 'row', gap: espacio.s },
});
