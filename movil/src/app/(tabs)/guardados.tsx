// Guardados: los estudios marcados, sincronizados con la cuenta si hay sesión.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Boton } from '@/components/ui/Boton';
import { EstadoVacio } from '@/components/ui/Estados';
import { Icono } from '@/components/ui/Icono';
import { ALTO_BARRA, Escena } from '@/components/ui/Pantalla';
import { Tarjeta } from '@/components/ui/Tarjeta';
import { Texto } from '@/components/ui/Texto';
import { Guardado, quitar, sincronizar, useAlmacen } from '@/services/almacen';
import { useSesion } from '@/services/sesion';
import { useTema } from '@/theme/ThemeProvider';
import { espacio, margen } from '@/theme/tokens';

export default function Guardados() {
  const { c } = useTema();
  const router = useRouter();
  const ins = useSafeAreaInsets();
  const { guardados, listo } = useAlmacen();
  const { sesion } = useSesion();
  const [sincronizando, setSincronizando] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  const refrescar = async () => {
    setSincronizando(true);
    const r = await sincronizar();
    setAviso(r.error);
    setSincronizando(false);
  };

  const confirmarQuitar = (g: Guardado) =>
    Alert.alert('Quitar de guardados', `¿Quitar ${g.cita}?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Quitar', style: 'destructive', onPress: () => quitar(g.cita) },
    ]);

  const cabecera = (
    <View style={{ gap: espacio.m, marginBottom: espacio.l }}>
      <Texto v="titulo1" accessibilityRole="header" style={{ marginTop: espacio.l }}>Guardados</Texto>
      {sesion ? (
        <Texto tono="tinta2">Sincronizados con tu cuenta. Desliza hacia abajo para actualizar.</Texto>
      ) : (
        <Tarjeta>
          <Texto tono="tinta2">Crea una cuenta para ver tus estudios guardados también en otro equipo.</Texto>
          <Boton tipo="secundario" texto="Crear cuenta o entrar" onPress={() => router.push('/cuenta')} />
        </Tarjeta>
      )}
      {aviso ? <Texto style={{ color: '#ef4444' }}>{aviso}</Texto> : null}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.fondo }}>
      <Escena tenue />
      <FlatList
        data={guardados}
        keyExtractor={(g) => g.cita}
        contentContainerStyle={{ paddingTop: ins.top + espacio.s, paddingBottom: ALTO_BARRA + espacio.xxl + ins.bottom, paddingHorizontal: margen, gap: espacio.m }}
        ListHeaderComponent={cabecera}
        refreshControl={sesion ? <RefreshControl refreshing={sincronizando} onRefresh={refrescar} tintColor={c.acento} /> : undefined}
        ListEmptyComponent={
          listo ? (
            <EstadoVacio imagen="guardados" titulo="Aún no guardas estudios" texto="Toca el marcador en cualquier pasaje y aparecerá aquí para volver a él." accion="Buscar un pasaje" onAccion={() => router.navigate('/estudiar')} />
          ) : undefined
        }
        renderItem={({ item }) => (
          <Pressable onPress={() => router.push(`/pasaje/${encodeURIComponent(item.cita)}`)} onLongPress={() => confirmarQuitar(item)} accessibilityRole="button" accessibilityLabel={`Abrir ${item.cita}`} accessibilityHint="Mantén presionado para quitarlo">
            <Tarjeta>
              <View style={s.fila}>
                <Icono nombre="marcadorLleno" color={c.acento} />
                <View style={{ flex: 1 }}>
                  <Texto v="titular">{item.cita}</Texto>
                  <Texto v="etiqueta" tono="tinta3">Guardado el {new Date(item.actualizado).toLocaleDateString('es-CL', { day: 'numeric', month: 'long' })}</Texto>
                  {item.nota ? <Texto v="cuerpoChico" tono="tinta2" numberOfLines={2}>{item.nota}</Texto> : null}
                </View>
                <Boton tipo="icono" icono="basura" etiqueta={`Quitar ${item.cita}`} onPress={() => confirmarQuitar(item)} />
              </View>
            </Tarjeta>
          </Pressable>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({ fila: { flexDirection: 'row', alignItems: 'center', gap: espacio.m } });
