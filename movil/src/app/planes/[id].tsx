// Un plan de lectura: lectura de hoy y lista de días con su avance.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Cabecera } from '@/components/Cabecera';
import { Boton } from '@/components/ui/Boton';
import { Chip } from '@/components/ui/Chip';
import { Esqueleto } from '@/components/ui/Estados';
import { Icono } from '@/components/ui/Icono';
import { Pantalla } from '@/components/ui/Pantalla';
import { Tarjeta } from '@/components/ui/Tarjeta';
import { Texto } from '@/components/ui/Texto';
import { diaDeHoy, dejarPlan, empezarPlan, lecturasDe, marcarDia, PLANES, useAvances } from '@/services/planes';
import { useTema } from '@/theme/ThemeProvider';
import { espacio, radio } from '@/theme/tokens';

export default function PlanDetalle() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { c } = useTema();
  const plan = PLANES.find((p) => p.id === id);
  const avance = useAvances()[id ?? ''];
  const [dias, setDias] = useState<string[][] | null>(null);
  const [verTodos, setVerTodos] = useState(false);

  useEffect(() => {
    if (!id) return;
    let vivo = true;
    lecturasDe(id).then((d) => { if (vivo) setDias(d); }).catch(() => { if (vivo) setDias([]); });
    return () => { vivo = false; };
  }, [id]);

  if (!plan) return <Pantalla conBarra={false}><Cabecera titulo="Plan no encontrado" /></Pantalla>;
  const hoy = avance ? diaDeHoy(avance, plan.dias) : 1;
  const ir = (cita: string) => router.push(`/pasaje/${encodeURIComponent(cita)}`);
  const visibles = dias ? (verTodos ? dias.map((d, i) => [d, i + 1] as const) : dias.map((d, i) => [d, i + 1] as const).slice(Math.max(0, hoy - 3), hoy + 7)) : [];

  return (
    <Pantalla conBarra={false} escena="tenue">
      <Cabecera sobre="Plan de lectura" titulo={plan.nombre} />
      <Texto tono="tinta2">{plan.descripcion}</Texto>
      {!avance ? (
        <Boton texto="Empezar hoy" icono="calendario" onPress={() => empezarPlan(plan.id)} />
      ) : dias?.[hoy - 1] ? (
        <Tarjeta color={c.literario}>
          <Texto v="sobretitulo" tono="tinta2">{`Hoy · día ${hoy} de ${plan.dias}`}</Texto>
          <View style={s.chips}>{dias[hoy - 1].map((x) => <Chip key={x} texto={x} onPress={() => ir(x)} />)}</View>
          <Boton tipo={avance.hechos.includes(hoy) ? 'secundario' : 'primario'} texto={avance.hechos.includes(hoy) ? 'Leído ✓' : 'Marcar como leído'} onPress={() => marcarDia(plan.id, hoy, !avance.hechos.includes(hoy))} />
        </Tarjeta>
      ) : null}

      <Texto v="titulo2" accessibilityRole="header">{verTodos ? 'Todos los días' : 'Próximos días'}</Texto>
      {!dias ? <><Esqueleto alto={56} /><Esqueleto alto={56} /></> : null}
      {visibles.map(([lect, d]) => {
        const hecho = !!avance?.hechos.includes(d);
        return (
          <View key={d} style={[s.dia, { borderColor: d === hoy && avance ? c.literario : c.linea, backgroundColor: c.vidrio }]}>
            <Pressable onPress={() => avance && marcarDia(plan.id, d, !hecho)} disabled={!avance} accessibilityRole="checkbox" accessibilityState={{ checked: hecho, disabled: !avance }} accessibilityLabel={`Día ${d}`} hitSlop={8} style={[s.check, { borderColor: hecho ? c.literario : c.tinta3, backgroundColor: hecho ? c.literario : 'transparent' }]}>
              {hecho ? <Icono nombre="ok" color="#ffffff" tam={16} grosor={2.4} /> : null}
            </Pressable>
            <View style={{ flex: 1, gap: 2 }}>
              <Texto v="etiqueta" tono="tinta3">{`Día ${d}`}</Texto>
              <Texto v="cuerpoChico" onPress={() => ir(lect[0])}>{lect.join(' · ')}</Texto>
            </View>
          </View>
        );
      })}
      {dias && dias.length > 10 ? <Boton tipo="texto" texto={verTodos ? 'Ver menos' : `Ver los ${dias.length} días`} onPress={() => setVerTodos(!verTodos)} /> : null}
      {avance ? <Boton tipo="texto" texto="Dejar este plan" onPress={() => dejarPlan(plan.id)} /> : null}
    </Pantalla>
  );
}

const s = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
  dia: { flexDirection: 'row', alignItems: 'center', gap: espacio.m, padding: espacio.m, borderRadius: radio.boton, borderWidth: 1, minHeight: 60 },
  check: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
