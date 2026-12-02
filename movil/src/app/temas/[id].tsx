// Un tema en todos los diccionarios que lo tratan, con sus citas tocables.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Cabecera } from '@/components/Cabecera';
import { Chip } from '@/components/ui/Chip';
import { Esqueleto } from '@/components/ui/Estados';
import { Pantalla } from '@/components/ui/Pantalla';
import { Tarjeta } from '@/components/ui/Tarjeta';
import { Texto } from '@/components/ui/Texto';
import { citasEn, diccionarioTema, EntradaTema, indiceTemas, listaTemas } from '@/data/herramientas';
import { leerCita, textoCita } from '@/data/libros';
import { useTema } from '@/theme/ThemeProvider';
import { espacio } from '@/theme/tokens';

type Bloque = { dic: string; nombre: string; fuente: string; e: EntradaTema };

export default function Tema() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { c } = useTema();
  const titulo = decodeURIComponent(id ?? '');
  const [bloques, setBloques] = useState<Bloque[] | null>(null);
  const [abierto, setAbierto] = useState(0);

  useEffect(() => {
    let vivo = true;
    (async () => {
      const [ix, temas] = await Promise.all([indiceTemas(), listaTemas()]);
      const t = temas.find((x) => x.titulo === titulo);
      const out: Bloque[] = [];
      for (const en of t?.entradas ?? []) {
        const d = await diccionarioTema(en.dic).catch(() => ({}) as Record<string, EntradaTema>);
        if (d[en.clave]) out.push({ dic: en.dic, nombre: ix.nombres[en.dic] ?? en.dic, fuente: ix.fuentes[en.dic] ?? '', e: d[en.clave] });
      }
      if (vivo) setBloques(out);
    })().catch(() => { if (vivo) setBloques([]); });
    return () => { vivo = false; };
  }, [titulo]);

  const b = bloques?.[abierto];
  const citas = b ? citasEn(b.e.p.join(' ')).map((x) => leerCita(x)).filter((x) => x !== null).map((x) => textoCita(x!)) : [];

  return (
    <Pantalla conBarra={false} escena="tenue">
      <Cabecera sobre="Explorador de temas" titulo={titulo} />
      {!bloques ? <Tarjeta><Esqueleto alto={20} /><Esqueleto alto={20} /><Esqueleto alto={20} ancho={180} /></Tarjeta> : null}
      {bloques && bloques.length > 1 ? <View style={s.chips}>{bloques.map((x, i) => <Chip key={x.dic} texto={x.nombre} activo={i === abierto} onPress={() => setAbierto(i)} />)}</View> : null}
      {b ? (
        <Tarjeta color={c.teologico}>
          <Texto v="sobretitulo" tono="tinta2">{b.nombre}</Texto>
          {b.e.p.map((p, i) => <Texto key={i} v={p.length < 40 && !/\d:\d/.test(p) ? 'titular' : 'cuerpo'}>{p}</Texto>)}
          <Texto v="etiqueta" tono="tinta3">{b.fuente} Traducción al español: Conociendo.</Texto>
        </Tarjeta>
      ) : null}
      {citas.length ? (
        <>
          <Texto v="titulo2" accessibilityRole="header">Citas del tema</Texto>
          <View style={s.chips}>{citas.slice(0, 40).map((x) => <Chip key={x} texto={x} onPress={() => router.push(`/pasaje/${encodeURIComponent(x)}`)} />)}</View>
        </>
      ) : null}
    </Pantalla>
  );
}

const s = StyleSheet.create({ chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s } });
