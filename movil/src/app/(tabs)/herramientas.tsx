// Herramientas de estudio (como en Logos): asistente, búsqueda, comparación, temas, planes y notas.
import { Href, useRouter } from 'expo-router';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Icono, NombreIcono } from '@/components/ui/Icono';
import { Pantalla } from '@/components/ui/Pantalla';
import { Tarjeta } from '@/components/ui/Tarjeta';
import { Texto } from '@/components/ui/Texto';
import { versiculoDelDia } from '@/data/libros';
import { useTema } from '@/theme/ThemeProvider';
import { espacio, radio } from '@/theme/tokens';

type Item = { titulo: string; texto: string; icono: NombreIcono; ruta: Href; color: 'historico' | 'filologico' | 'teologico' | 'literario' | 'acento' };

export default function Herramientas() {
  const { c } = useTema();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const dos = width < 700;
  const ITEMS: Item[] = [
    { titulo: 'Asistente IA', texto: 'Pregunta sobre cualquier pasaje con el método de Conociendo.', icono: 'chispa', ruta: '/asistente', color: 'acento' },
    { titulo: 'Buscar en la Biblia', texto: 'Palabras o frases en toda la Reina-Valera 1909.', icono: 'buscar', ruta: '/buscar', color: 'historico' },
    { titulo: 'Comparar versiones', texto: 'Doce versiones lado a lado, con el original.', icono: 'columnas', ruta: { pathname: '/comparar/[cita]', params: { cita: versiculoDelDia() } }, color: 'filologico' },
    { titulo: 'Explorador de temas', texto: 'Diccionarios bíblicos por tema, con sus citas.', icono: 'temas', ruta: '/temas', color: 'teologico' },
    { titulo: 'Planes de lectura', texto: 'Lectura diaria con tu avance guardado.', icono: 'calendario', ruta: '/planes', color: 'literario' },
    { titulo: 'Guardados', texto: 'Los estudios que guardaste, en el teléfono o en tu cuenta.', icono: 'marcador', ruta: '/guardados', color: 'filologico' },
    { titulo: 'Notas y resaltados', texto: 'Los versículos que marcaste y tus notas.', icono: 'resaltar', ruta: '/notas', color: 'acento' },
  ];
  return (
    <Pantalla escena="tenue">
      <View style={{ gap: 4, marginTop: espacio.l }}>
        <Texto v="sobretitulo" tono="tinta2">Herramientas de estudio</Texto>
        <Texto v="titulo1" accessibilityRole="header">Todo para estudiar a fondo</Texto>
      </View>
      <View style={s.rejilla}>
        {ITEMS.map((it) => (
          <Pressable key={it.titulo} onPress={() => router.push(it.ruta)} accessibilityRole="button" accessibilityLabel={it.titulo} style={({ pressed }) => [{ width: dos ? '48%' : '31.5%', transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
            <Tarjeta style={{ minHeight: 164 }}>
              <View style={[s.icono, { backgroundColor: c.acentoSuave }]}><Icono nombre={it.icono} color={c[it.color]} /></View>
              <Texto v="titular">{it.titulo}</Texto>
              <Texto v="cuerpoChico" tono="tinta2">{it.texto}</Texto>
            </Tarjeta>
          </Pressable>
        ))}
      </View>
      <Texto v="etiqueta" tono="tinta3">En cada pasaje también tienes: resaltar, nota, comparar y asistente. En la ficha de cada palabra: cómo la traduce la Reina-Valera y dónde aparece en la Biblia.</Texto>
    </Pantalla>
  );
}

const s = StyleSheet.create({
  rejilla: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: espacio.m },
  icono: { width: 44, height: 44, borderRadius: radio.boton, alignItems: 'center', justifyContent: 'center' },
});
