// Ajustes: modo de lectura, cuenta, copia sin conexión y acerca de.
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { Boton } from '@/components/ui/Boton';
import { Icono } from '@/components/ui/Icono';
import { Pantalla } from '@/components/ui/Pantalla';
import { Tarjeta } from '@/components/ui/Tarjeta';
import { Texto } from '@/components/ui/Texto';
import { BASE, borrarCopia, tamanoCopia } from '@/data/fuente';
import { marcarOnboarding } from '@/services/almacen';
import { useSesion } from '@/services/sesion';
import { useTema } from '@/theme/ThemeProvider';
import { escenas, espacio, fuentes, Modo, nombresModo, radio } from '@/theme/tokens';

export default function Ajustes() {
  const { c, modo, cambiarModo } = useTema();
  const router = useRouter();
  const { correo, salir } = useSesion();
  const [mb, setMb] = useState(() => tamanoCopia());

  const borrar = () =>
    Alert.alert('Borrar copia sin conexión', 'Los pasajes se volverán a descargar cuando los abras con internet.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Borrar', style: 'destructive', onPress: () => { borrarCopia(); setMb(0); } },
    ]);

  return (
    <Pantalla escena="tenue">
      <Texto v="titulo1" accessibilityRole="header" style={{ marginTop: espacio.l }}>Ajustes</Texto>

      <Texto v="sobretitulo" tono="tinta2">Modo de lectura</Texto>
      <View style={s.modos} accessibilityRole="radiogroup">
        {(Object.keys(nombresModo) as Modo[]).map((m) => {
          const activo = m === modo;
          return (
            <Pressable key={m} onPress={() => cambiarModo(m)} accessibilityRole="radio" accessibilityState={{ checked: activo }} accessibilityLabel={`${nombresModo[m].nombre}: ${nombresModo[m].descripcion}`} style={({ pressed }) => [s.modo, { borderColor: activo ? c.acento : c.linea, borderWidth: activo ? 2.5 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
              <Image source={escenas[m]} style={s.mini} contentFit="cover" contentPosition="top" />
              <View style={[s.pie, { backgroundColor: c.superficie }]}>
                <Icono nombre={m === 'noche' ? 'luna' : m === 'claro' ? 'sol' : 'medio'} tam={16} color={activo ? c.acento : c.tinta2} />
                <Texto v="etiqueta" style={{ fontFamily: activo ? fuentes.sansBold : fuentes.sansSemi }}>{nombresModo[m].nombre}</Texto>
              </View>
            </Pressable>
          );
        })}
      </View>

      <Texto v="sobretitulo" tono="tinta2">Cuenta</Texto>
      <Tarjeta>
        <View style={s.fila}>
          <Icono nombre="usuario" color={c.acento} />
          <View style={{ flex: 1 }}>
            <Texto v="titular">{correo ?? 'Invitado'}</Texto>
            <Texto v="etiqueta" tono="tinta3">{correo ? 'Tus estudios guardados se sincronizan.' : 'Entra para guardar tus estudios en la nube.'}</Texto>
          </View>
        </View>
        {correo ? (
          <View style={s.fila}>
            <Boton tipo="secundario" texto="Mi cuenta" onPress={() => router.push('/cuenta')} style={{ flex: 1 }} />
            <Boton tipo="texto" texto="Cerrar sesión" onPress={salir} />
          </View>
        ) : (
          <Boton texto="Crear cuenta o entrar" onPress={() => router.push('/cuenta')} />
        )}
      </Tarjeta>

      <Texto v="sobretitulo" tono="tinta2">Sin conexión</Texto>
      <Tarjeta>
        <Texto tono="tinta2">Los pasajes que abres quedan guardados en el teléfono para estudiarlos sin internet. Ocupan {mb.toFixed(1)} MB.</Texto>
        <Boton tipo="texto" texto="Borrar copia sin conexión" onPress={borrar} />
      </Tarjeta>

      <Texto v="sobretitulo" tono="tinta2">Acerca de</Texto>
      <Tarjeta>
        <Fila texto="Sitio Conociendo" onPress={() => WebBrowser.openBrowserAsync(BASE)} />
        <Fila texto="Metodología de estudio" onPress={() => WebBrowser.openBrowserAsync(`${BASE}metodologia.html`)} />
        <Fila texto="Ver la bienvenida de nuevo" onPress={() => { marcarOnboarding(false); router.replace('/onboarding'); }} />
        <Texto v="etiqueta" tono="tinta3">
          Textos: Reina-Valera 1909; Códice de Leningrado y SBL Greek New Testament (Open Scriptures, CC BY 4.0); diccionario de Strong; Treasury of Scripture Knowledge; introducciones a partir de los comentarios de la biblioteca de Conociendo.
        </Texto>
      </Tarjeta>
    </Pantalla>
  );
}

function Fila({ texto, onPress }: { texto: string; onPress: () => void }) {
  const { c } = useTema();
  return (
    <Pressable onPress={onPress} accessibilityRole="link" style={({ pressed }) => [s.filaLink, { borderBottomColor: c.linea, opacity: pressed ? 0.6 : 1 }]}>
      <Texto style={{ flex: 1 }}>{texto}</Texto>
      <Icono nombre="chevron" tam={20} color={c.tinta3} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  modos: { flexDirection: 'row', gap: espacio.s },
  modo: { flex: 1, borderRadius: radio.tarjeta, overflow: 'hidden' },
  mini: { height: 96, width: '100%' },
  pie: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: espacio.s, minHeight: 44 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.m },
  filaLink: { flexDirection: 'row', alignItems: 'center', minHeight: 48, borderBottomWidth: StyleSheet.hairlineWidth },
});
