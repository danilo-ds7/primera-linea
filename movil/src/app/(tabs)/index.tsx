// Inicio: portada, versículo del día, accesos rápidos y continuar estudio.
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';

import { Boton } from '@/components/ui/Boton';
import { Chip } from '@/components/ui/Chip';
import { AvisoConexion, Esqueleto } from '@/components/ui/Estados';
import { Icono, NombreIcono } from '@/components/ui/Icono';
import { Pantalla } from '@/components/ui/Pantalla';
import { Tarjeta } from '@/components/ui/Tarjeta';
import { Texto } from '@/components/ui/Texto';
import { textoRV } from '@/data/estudio';
import { BASE } from '@/data/fuente';
import { leerCita, versiculoDelDia } from '@/data/libros';
import { guardar, quitar, useAlmacen } from '@/services/almacen';
import { useTema } from '@/theme/ThemeProvider';
import { espacio, fuentes, radio } from '@/theme/tokens';

const abrirPasaje = (cita: string) => `/pasaje/${encodeURIComponent(cita)}` as const;

export default function Inicio() {
  const { c } = useTema();
  const router = useRouter();
  const { recientes, guardados } = useAlmacen();
  const cita = versiculoDelDia();
  const [texto, setTexto] = useState<string | null>(null);
  const guardado = guardados.some((g) => g.cita === cita);

  useEffect(() => {
    const r = leerCita(cita);
    if (r?.ver) textoRV(r.nl, r.cap, r.ver).then(setTexto);
  }, [cita]);

  const hora = new Date().getHours();
  const saludo = hora < 12 ? 'Buenos días' : hora < 20 ? 'Buenas tardes' : 'Buenas noches';
  const fecha = new Date().toLocaleDateString('es-CL', { day: 'numeric', month: 'short' });

  const accesos: { nombre: string; icono: NombreIcono; color: string; accion: () => void }[] = [
    { nombre: 'Buscar cita', icono: 'cuatro', color: c.historico, accion: () => router.navigate('/estudiar') },
    { nombre: 'Asistente', icono: 'chispa', color: c.acento, accion: () => router.push({ pathname: '/asistente', params: { cita } }) },
    { nombre: 'Buscar texto', icono: 'buscar', color: c.filologico, accion: () => router.push('/buscar') },
    { nombre: 'Comparar', icono: 'columnas', color: c.teologico, accion: () => router.push({ pathname: '/comparar/[cita]', params: { cita } }) },
    { nombre: 'Temas', icono: 'temas', color: c.literario, accion: () => router.push('/temas') },
    { nombre: 'Planes', icono: 'calendario', color: c.historico, accion: () => router.push('/planes') },
    { nombre: 'Análisis', icono: 'mineria', color: c.filologico, accion: () => router.navigate('/analisis') },
    { nombre: 'Sitio Conociendo', icono: 'sitio', color: c.literario, accion: () => WebBrowser.openBrowserAsync(BASE) },
  ];

  return (
    <Pantalla>
      <View style={s.arriba}>
        <Texto v="etiqueta" tono="tinta2">{saludo}</Texto>
        <Boton tipo="icono" icono="buscar" etiqueta="Buscar una cita" onPress={() => router.navigate('/estudiar')} />
      </View>

      <View style={s.portada} accessibilityRole="header">
        <Texto v="display" style={s.sombra}>Conociendo</Texto>
        <Texto style={{ fontFamily: fuentes.hebreo, fontSize: 20, color: c.original }}>יָדַע</Texto>
        <Texto tono="tinta2">Conociendo al Dios de la Biblia</Texto>
      </View>

      <AvisoConexion />

      <Tarjeta>
        <View style={s.fila}>
          <Texto v="sobretitulo" style={{ color: c.acento }}>Versículo del día</Texto>
          <Texto v="etiqueta" tono="tinta3">{fecha}</Texto>
        </View>
        {texto === null ? (
          <View style={{ gap: 8 }}><Esqueleto alto={24} /><Esqueleto alto={24} /><Esqueleto alto={24} ancho={180} /></View>
        ) : (
          <Texto v="cita" style={{ fontSize: 25, lineHeight: 31 }}>{texto ? `«${texto}»` : 'Abre el versículo para leerlo cuando tengas conexión.'}</Texto>
        )}
        <Texto v="etiqueta" tono="tinta2">{cita} · Reina-Valera 1909</Texto>
        <View style={[s.fila, { marginTop: espacio.s }]}>
          <Boton texto="Estudiar" icono="cuatro" onPress={() => router.push(abrirPasaje(cita))} style={{ flex: 1 }} />
          <Boton tipo="icono" icono={guardado ? 'marcadorLleno' : 'marcador'} etiqueta={guardado ? 'Quitar de guardados' : 'Guardar'} onPress={() => (guardado ? quitar(cita) : guardar(cita))} />
          <Boton tipo="icono" icono="compartir" etiqueta="Compartir" onPress={() => Share.share({ message: `«${texto ?? ''}» ${cita} (RV1909) · Conociendo` })} />
        </View>
      </Tarjeta>

      <View style={s.accesos} accessibilityRole="menu">
        {accesos.map((a) => (
          <Pressable key={a.nombre} onPress={a.accion} accessibilityRole="button" accessibilityLabel={a.nombre} style={({ pressed }) => [s.acceso, { transform: [{ scale: pressed ? 0.94 : 1 }] }]}>
            <View style={[s.burbuja, { backgroundColor: c.vidrio, borderColor: a.color }]}>
              <Icono nombre={a.icono} color={a.color} />
            </View>
            <Texto v="etiqueta" style={{ textAlign: 'center', fontFamily: fuentes.sansSemi }}>{a.nombre}</Texto>
          </Pressable>
        ))}
      </View>

      {recientes[0] ? (
        <Pressable onPress={() => router.push(abrirPasaje(recientes[0]))} accessibilityRole="button" accessibilityLabel={`Continuar estudio de ${recientes[0]}`}>
          <Tarjeta>
            <View style={s.fila}>
              <View style={[s.sello, { backgroundColor: c.acento }]}>
                <Icono nombre="libro" color={c.acentoTinta} />
              </View>
              <View style={{ flex: 1 }}>
                <Texto v="sobretitulo" tono="tinta3">Continuar estudio</Texto>
                <Texto v="titular">{recientes[0]}</Texto>
              </View>
              <Icono nombre="chevron" color={c.tinta3} />
            </View>
          </Tarjeta>
        </Pressable>
      ) : null}

      {recientes.length > 1 ? (
        <View style={{ gap: espacio.s }}>
          <Texto v="titulo2">Estudiados hace poco</Texto>
          <View style={s.chips}>
            {recientes.slice(1, 8).map((r) => <Chip key={r} texto={r} onPress={() => router.push(abrirPasaje(r))} />)}
          </View>
        </View>
      ) : null}
    </Pantalla>
  );
}

const s = StyleSheet.create({
  arriba: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  portada: { alignItems: 'center', gap: 2, paddingTop: espacio.l, paddingBottom: espacio.xl },
  sombra: { textShadowColor: 'rgba(0,0,0,0.35)', textShadowRadius: 18, textShadowOffset: { width: 0, height: 4 } },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espacio.s },
  accesos: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: espacio.l },
  acceso: { width: '24%', alignItems: 'center', gap: 6, minHeight: 44 },
  burbuja: { width: 58, height: 58, borderRadius: 20, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  sello: { width: 48, height: 48, borderRadius: radio.boton, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacio.s },
});
