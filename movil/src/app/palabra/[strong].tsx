// Ficha de una palabra del original (hoja inferior): lema, forma, cómo la traduce Reina-Valera, raíz y diccionarios.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Boton } from '@/components/ui/Boton';
import { Chip } from '@/components/ui/Chip';
import { EstadoVacio, Esqueleto } from '@/components/ui/Estados';
import { Texto } from '@/components/ui/Texto';
import { conteos, Lex, lexico, strongEs, textoRV } from '@/data/estudio';
import { SinConexion } from '@/data/fuente';
import { citaDe, usosDe } from '@/data/herramientas';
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

          {f.e.es?.length ? <Traducciones es={f.e.es} n={f.e.n ?? []} /> : null}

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
            <Texto v="etiqueta" tono="tinta3">Strong (1890), dominio público. Traducción al español de Conociendo.</Texto>
          </View>

          {strong ? <Boton tipo="secundario" icono="chispa" texto="Preguntar a la IA sobre esta palabra" onPress={() => { const q = `¿Qué significa ${f.e.l ?? strong} (${f.e.x ?? ''}, ${strong}) y cómo se usa en toda la Biblia?`; router.back(); setTimeout(() => router.push({ pathname: '/asistente', params: { pregunta: q } }), 250); }} /> : null}

          {strong ? <Usos strong={strong} onCita={(x) => { router.back(); setTimeout(() => router.push(`/pasaje/${encodeURIComponent(x)}`), 250); }} /> : null}
        </>
      ) : null}
    </ScrollView>
  );
}

/** Gráfico de barras: las traducciones de la Reina-Valera 1909 y cuántas veces aparece cada una (como el estudio de palabra de Logos). */
function Traducciones({ es, n }: { es: string[]; n: number[] }) {
  const { c } = useTema();
  const filas = es.slice(0, 8).map((x, i) => ({ x, n: n[i] ?? 0 }));
  const max = Math.max(1, ...filas.map((f) => f.n));
  const total = n.reduce((a, b) => a + b, 0);
  return (
    <View style={{ gap: espacio.s }}>
      <Texto v="sobretitulo" tono="tinta2">Cómo la traduce Reina-Valera 1909</Texto>
      {filas.map((f) => (
        <View key={f.x} style={s.barraFila} accessibilityLabel={`${f.x}: ${f.n} veces`}>
          <Texto v="cuerpoChico" style={{ width: 104 }} numberOfLines={1}>{f.x}</Texto>
          <View style={[s.barraFondo, { backgroundColor: c.linea }]}>
            <View style={{ width: `${Math.max(4, (f.n / max) * 100)}%`, height: '100%', borderRadius: 4, backgroundColor: c.filologico }} />
          </View>
          <Texto v="etiqueta" tono="tinta2" style={{ width: 44, textAlign: 'right' }}>{f.n || ''}</Texto>
        </View>
      ))}
      {total ? <Texto v="etiqueta" tono="tinta3">{`${total} apariciones traducidas · las ${filas.length} formas más frecuentes`}</Texto> : null}
    </View>
  );
}

/** Ejemplos de uso: dónde aparece la palabra en la Biblia, con el texto de la Reina-Valera 1909. */
function Usos({ strong, onCita }: { strong: string; onCita: (cita: string) => void }) {
  const { c } = useTema();
  const [u, setU] = useState<{ total: number; citas: { nl: number; cap: number; ver: number }[] } | null>(null);
  const [cuantos, setCuantos] = useState(8);
  const [textos, setTextos] = useState<Record<string, string>>({});
  useEffect(() => {
    let vivo = true;
    usosDe(strong).then((x) => { if (vivo) setU(x); });
    return () => { vivo = false; };
  }, [strong]);
  useEffect(() => {
    if (!u) return;
    let vivo = true;
    u.citas.slice(0, cuantos).forEach((x) => {
      textoRV(x.nl, x.cap, x.ver).then((t) => { if (vivo) setTextos((p) => ({ ...p, [citaDe(x)]: t })); });
    });
    return () => { vivo = false; };
  }, [u, cuantos]);
  if (!u || !u.citas.length) return null;
  return (
    <View style={{ gap: espacio.s }}>
      <Texto v="sobretitulo" tono="tinta2">{`Ejemplos de uso · ${u.total} en la Biblia`}</Texto>
      {u.citas.slice(0, cuantos).map((x) => {
        const cita = citaDe(x);
        return (
          <Pressable key={cita} onPress={() => onCita(cita)} accessibilityRole="button" accessibilityLabel={`Estudiar ${cita}`} style={({ pressed }) => [s.uso, { borderColor: c.linea, backgroundColor: pressed ? c.acentoSuave : c.fondo }]}>
            <Texto v="titular" style={{ color: c.acento }}>{cita}</Texto>
            {textos[cita] === undefined ? <Esqueleto alto={16} /> : <Texto v="cuerpoChico" tono="tinta2" numberOfLines={3}>{textos[cita]}</Texto>}
          </Pressable>
        );
      })}
      {cuantos < u.citas.length ? <Boton tipo="texto" texto="Ver más ejemplos" onPress={() => setCuantos(cuantos + 12)} /> : null}
      {u.total > u.citas.length && cuantos >= u.citas.length ? <Texto v="etiqueta" tono="tinta3">{`Se muestran los primeros ${u.citas.length} versículos.`}</Texto> : null}
    </View>
  );
}

const s = StyleSheet.create({
  barraFila: { flexDirection: 'row', alignItems: 'center', gap: espacio.s },
  barraFondo: { flex: 1, height: 12, borderRadius: 4, overflow: 'hidden' },
  uso: { padding: espacio.m, borderRadius: radio.boton, borderWidth: 1, gap: 2 },
  arriba: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cabeza: { flexDirection: 'row', alignItems: 'center', gap: espacio.l, padding: espacio.l, borderRadius: radio.tarjeta },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
  def: { borderWidth: 1, borderRadius: radio.boton, padding: espacio.l },
});
