// Ficha de una palabra del original (hoja inferior): lema, forma, cómo la traduce Reina-Valera, raíz y diccionarios.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Boton } from '@/components/ui/Boton';
import { Chip } from '@/components/ui/Chip';
import { EstadoVacio, Esqueleto } from '@/components/ui/Estados';
import { Texto } from '@/components/ui/Texto';
import { conteos, Lex, lexico, strongEs } from '@/data/estudio';
import { SinConexion } from '@/data/fuente';
import { morfGr, morfHe } from '@/data/morfologia';
import { useTema } from '@/theme/ThemeProvider';
import { espacio, margen, radio, tipo } from '@/theme/tokens';

type Ficha = { e: Lex; es: string | null; n: number; raiz: Lex | null };
const REL: Record<string, string> = { prim: 'raíz primitiva', igual: 'de la misma raíz que', de: 'deriva de', ref: 'forma reforzada de', afin: 'emparentada con', aram: 'arameo, corresponde a', heb: 'de origen hebreo', ext: 'de origen extranjero', nousada: 'de una raíz que no aparece en la Biblia' };

export default function Palabra() {
  const { strong, m, w } = useLocalSearchParams<{ strong: string; m?: string; w?: string }>();
  const router = useRouter();
  const ins = useSafeAreaInsets();
  const { c } = useTema();
  const [f, setF] = useState<Ficha | null>(null);
  const [error, setError] = useState<'red' | 'nada' | null>(null);
  const [dic, setDic] = useState<'es' | 'en' | 'origen'>('es');
  const pref = (strong?.[0] === 'G' ? 'G' : 'H') as 'H' | 'G';
  const he = pref === 'H';

  useEffect(() => {
    if (!strong) return;
    Promise.all([lexico(pref), strongEs(pref).catch(() => ({} as Record<string, string>)), conteos().catch(() => ({} as Record<string, number>))])
      .then(([L, ES, C]) => {
        const e = L[strong];
        if (!e) { setError('nada'); return; }
        const r0 = e.r?.[0];
        setF({ e, es: ES[strong] ?? null, n: C[strong] ?? 0, raiz: r0 ? L[r0] ?? null : null });
      })
      .catch((err: unknown) => setError(err instanceof SinConexion ? 'red' : 'nada'));
  }, [strong, pref]);

  const forma = m ? (he ? morfHe(m) : morfGr(m)) : '';
  const fuenteOriginal = he ? tipo.hebreo : tipo.griego;

  return (
    <ScrollView style={{ backgroundColor: c.superficie }} contentContainerStyle={{ padding: margen, paddingBottom: ins.bottom + espacio.xl, gap: espacio.l }}>
      <View style={s.arriba}>
        <Texto v="sobretitulo" tono="tinta2">Ficha de la palabra</Texto>
        <Boton tipo="icono" icono="cerrar" etiqueta="Cerrar" onPress={() => router.back()} />
      </View>

      {error === 'red' ? <EstadoVacio imagen="red" titulo="Sin conexión" texto="El diccionario aún no está guardado en el teléfono. Ábrelo una vez con internet." /> : null}
      {error === 'nada' ? <EstadoVacio imagen="busqueda" titulo="Sin ficha" texto={`No hay datos de Strong para ${strong}.`} /> : null}

      {!f && !error ? (<View style={{ gap: espacio.m }}><Esqueleto alto={56} ancho={180} /><Esqueleto alto={20} /><Esqueleto alto={20} /></View>) : null}

      {f ? (
        <>
          <View style={[s.cabeza, { backgroundColor: c.acentoSuave }]}>
            <Texto style={[fuenteOriginal, { fontSize: 44, lineHeight: 64, color: c.original }]}>{f.e.l ?? w}</Texto>
            <View style={{ flex: 1, gap: 4 }}>
              <Texto v="titulo2">{f.e.x}</Texto>
              <View style={s.chips}>
                <Chip texto={strong ?? ''} />
                {f.n ? <Chip texto={`${f.n} veces`} /> : null}
              </View>
            </View>
          </View>

          {w && w !== f.e.l ? <Texto tono="tinta2">En el texto: <Texto style={[fuenteOriginal, { fontSize: 20, lineHeight: 30, color: c.original }]}>{w}</Texto></Texto> : null}
          {forma ? (
            <View style={{ gap: 2 }}>
              <Texto v="sobretitulo" tono="tinta2">Forma gramatical</Texto>
              <Texto>{forma}.</Texto>
            </View>
          ) : null}

          {f.e.es?.length ? (
            <View style={{ gap: espacio.s }}>
              <Texto v="sobretitulo" tono="tinta2">Cómo la traduce Reina-Valera</Texto>
              <View style={s.chips}>{f.e.es.slice(0, 10).map((x, i) => <Chip key={x} texto={f.e.n?.[i] ? `${x} · ${f.e.n[i]}` : x} />)}</View>
            </View>
          ) : null}

          {f.e.rel ? (
            <View style={{ gap: espacio.s }}>
              <Texto v="sobretitulo" tono="tinta2">Origen</Texto>
              <Texto>{REL[f.e.rel] ? `${REL[f.e.rel][0].toUpperCase()}${REL[f.e.rel].slice(1)}` : f.e.rel}{f.e.rel !== 'prim' && f.raiz ? ':' : '.'}</Texto>
              {f.e.rel !== 'prim' && f.raiz && f.e.r?.[0] ? (
                <Boton tipo="secundario" texto={`${f.raiz.l ?? ''}  ${f.raiz.x ?? ''} · ${f.e.r[0]}`} onPress={() => router.push({ pathname: '/palabra/[strong]', params: { strong: f.e.r![0] } })} etiqueta={`Ver la raíz ${f.raiz.x ?? f.e.r[0]}`} />
              ) : null}
            </View>
          ) : null}

          <View style={{ gap: espacio.s }}>
            <Texto v="sobretitulo" tono="tinta2">Diccionario de Strong</Texto>
            <View style={s.chips} accessibilityRole="tablist">
              <Chip texto="Español" activo={dic === 'es'} onPress={() => setDic('es')} />
              <Chip texto="Inglés" activo={dic === 'en'} onPress={() => setDic('en')} />
              <Chip texto="Derivación" activo={dic === 'origen'} onPress={() => setDic('origen')} />
            </View>
            <View style={[s.def, { borderColor: c.linea, backgroundColor: c.fondo }]}>
              <Texto>
                {dic === 'es' ? f.es ?? 'Aún no hay traducción al español de esta entrada.' : dic === 'en' ? f.e.df ?? '—' : f.e.dv ?? '—'}
              </Texto>
            </View>
            <Texto v="etiqueta" tono="tinta3">Strong (1890), dominio público. Traducción al español de Yada.</Texto>
          </View>
        </>
      ) : null}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  arriba: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cabeza: { flexDirection: 'row', alignItems: 'center', gap: espacio.l, padding: espacio.l, borderRadius: radio.tarjeta },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
  def: { borderWidth: 1, borderRadius: radio.boton, padding: espacio.l },
});
