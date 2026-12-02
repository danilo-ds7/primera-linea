// Cuenta: entrar, crear cuenta, Google/Apple, recuperar contraseña, cerrar sesión y eliminar la cuenta.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Boton } from '@/components/ui/Boton';
import { Campo } from '@/components/ui/Campo';
import { Chip } from '@/components/ui/Chip';
import { Tarjeta } from '@/components/ui/Tarjeta';
import { Texto } from '@/components/ui/Texto';
import { sincronizar } from '@/services/almacen';
import { useSesion } from '@/services/sesion';
import { cuentaDisponible } from '@/services/supabase';
import { useTema } from '@/theme/ThemeProvider';
import { espacio, margen } from '@/theme/tokens';

export default function Cuenta() {
  const { c } = useTema();
  const router = useRouter();
  const ins = useSafeAreaInsets();
  const ses = useSesion();
  const [modo, setModo] = useState<'entrar' | 'crear'>('entrar');
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  const enviar = async () => {
    setError(null); setAviso(null);
    if (!/^\S+@\S+\.\S+$/.test(correo.trim())) { setError('Escribe un correo válido.'); return; }
    if (clave.length < 6) { setError('La contraseña debe tener al menos 6 caracteres.'); return; }
    setCargando(true);
    const r = modo === 'entrar' ? await ses.entrar(correo, clave) : await ses.registrarse(correo, clave);
    setCargando(false);
    if (r.error) { setError(r.error); return; }
    if (modo === 'crear') { setAviso('Te enviamos un correo para confirmar tu cuenta.'); return; }
    await sincronizar();
    router.back();
  };

  const conProveedor = async (p: 'google' | 'apple') => {
    setError(null);
    const r = await ses.entrarCon(p);
    if (r.error) setError(r.error);
    else if (ses.sesion) { await sincronizar(); router.back(); }
  };

  const eliminar = () =>
    Alert.alert('Eliminar mi cuenta', 'Se borrará tu cuenta y tus estudios guardados en la nube. Lo guardado en este teléfono se mantiene. Esta acción no se puede deshacer.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => { const r = await ses.eliminarCuenta(); if (r.error) setError(r.error); else router.back(); } },
    ]);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: c.fondo }}>
      <ScrollView contentContainerStyle={{ padding: margen, paddingTop: ins.top + espacio.l, paddingBottom: ins.bottom + espacio.xl, gap: espacio.l }} keyboardShouldPersistTaps="handled">
        <View style={s.arriba}>
          <Texto v="titulo1" accessibilityRole="header">{ses.sesion ? 'Mi cuenta' : 'Tu cuenta Conociendo'}</Texto>
          <Boton tipo="icono" icono="cerrar" etiqueta="Cerrar" onPress={() => router.back()} />
        </View>

        {!cuentaDisponible ? (
          <Tarjeta vidrio={false}>
            <Texto v="titular">La cuenta aún no está activada</Texto>
            <Texto tono="tinta2">Puedes usar todo como invitado. Lo que guardas queda en este teléfono. Para activarla hay que conectar Supabase (ver README de la app).</Texto>
          </Tarjeta>
        ) : ses.sesion ? (
          <>
            <Tarjeta vidrio={false}>
              <Texto v="etiqueta" tono="tinta3">Sesión iniciada como</Texto>
              <Texto v="titular">{ses.correo}</Texto>
              <Boton tipo="secundario" texto="Sincronizar ahora" icono="nube" onPress={async () => { const r = await sincronizar(); setAviso(r.error ?? 'Estudios sincronizados.'); }} />
            </Tarjeta>
            <Boton tipo="secundario" texto="Cerrar sesión" onPress={async () => { await ses.salir(); router.back(); }} />
            <Boton tipo="texto" texto="Eliminar mi cuenta" onPress={eliminar} />
          </>
        ) : (
          <>
            <Texto tono="tinta2">Con una cuenta, tus estudios guardados te siguen a otro teléfono o al computador. Es opcional.</Texto>
            <View style={s.fila} accessibilityRole="tablist">
              <Chip texto="Entrar" activo={modo === 'entrar'} onPress={() => setModo('entrar')} />
              <Chip texto="Crear cuenta" activo={modo === 'crear'} onPress={() => setModo('crear')} />
            </View>
            <Campo etiqueta="Correo" value={correo} onChangeText={setCorreo} autoCapitalize="none" keyboardType="email-address" autoComplete="email" textContentType="emailAddress" placeholder="tu@correo.cl" />
            <Campo etiqueta="Contraseña" value={clave} onChangeText={setClave} secureTextEntry autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'} textContentType={modo === 'entrar' ? 'password' : 'newPassword'} placeholder="Mínimo 6 caracteres" onSubmitEditing={enviar} />
            <Boton texto={modo === 'entrar' ? 'Entrar' : 'Crear cuenta'} onPress={enviar} cargando={cargando} />
            {modo === 'entrar' ? (
              <Boton tipo="texto" texto="Olvidé mi contraseña" onPress={async () => { const r = await ses.recuperar(correo); setAviso(r.error ?? 'Te enviamos un correo para crear una nueva contraseña.'); }} />
            ) : null}
            <Texto v="etiqueta" tono="tinta3" style={{ textAlign: 'center' }}>o continúa con</Texto>
            <Boton tipo="secundario" texto="Google" onPress={() => conProveedor('google')} />
            {Platform.OS === 'ios' ? <Boton tipo="secundario" texto="Apple" onPress={() => conProveedor('apple')} /> : null}
          </>
        )}
        {error ? <Texto style={{ color: '#ef4444' }} accessibilityLiveRegion="assertive">{error}</Texto> : null}
        {aviso ? <Texto tono="tinta2" accessibilityLiveRegion="polite">{aviso}</Texto> : null}
        <Texto v="etiqueta" tono="tinta3">Al crear una cuenta aceptas que Conociendo guarde tu correo y tus estudios marcados para sincronizarlos. No se comparten con nadie.</Texto>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  arriba: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  fila: { flexDirection: 'row', gap: espacio.s },
});
