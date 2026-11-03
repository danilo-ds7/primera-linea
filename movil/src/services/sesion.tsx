// Sesión de usuario: correo y contraseña, Google o Apple (vía Supabase). La cuenta es opcional.
import type { Session } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';

import { supabase } from './supabase';

WebBrowser.maybeCompleteAuthSession();

type Resultado = { error: string | null };
type Sesion = {
  sesion: Session | null;
  correo: string | null;
  cargando: boolean;
  entrar: (correo: string, clave: string) => Promise<Resultado>;
  registrarse: (correo: string, clave: string) => Promise<Resultado>;
  entrarCon: (proveedor: 'google' | 'apple') => Promise<Resultado>;
  recuperar: (correo: string) => Promise<Resultado>;
  salir: () => Promise<void>;
  eliminarCuenta: () => Promise<Resultado>;
};

const SIN_CUENTA: Resultado = { error: 'La cuenta todavía no está configurada en esta versión de la app.' };
const Contexto = createContext<Sesion | null>(null);

const traducir = (m?: string): string | null => {
  if (!m) return null;
  if (/invalid login/i.test(m)) return 'El correo o la contraseña no coinciden.';
  if (/already registered/i.test(m)) return 'Ese correo ya tiene una cuenta. Entra con tu contraseña.';
  if (/password should be/i.test(m)) return 'La contraseña debe tener al menos 6 caracteres.';
  if (/email not confirmed/i.test(m)) return 'Confirma tu correo con el enlace que te enviamos.';
  if (/network|fetch/i.test(m)) return 'No hay conexión. Inténtalo de nuevo.';
  return m;
};

export function SesionProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Session | null>(null);
  const [cargando, setCargando] = useState(!!supabase);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSesion(data.session);
      setCargando(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSesion(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const valor = useMemo<Sesion>(
    () => ({
      sesion,
      correo: sesion?.user.email ?? null,
      cargando,
      async entrar(correo, clave) {
        if (!supabase) return SIN_CUENTA;
        const { error } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: clave });
        return { error: traducir(error?.message) };
      },
      async registrarse(correo, clave) {
        if (!supabase) return SIN_CUENTA;
        const { error } = await supabase.auth.signUp({ email: correo.trim(), password: clave });
        return { error: traducir(error?.message) };
      },
      async entrarCon(proveedor) {
        if (!supabase) return SIN_CUENTA;
        const redirectTo = Linking.createURL('cuenta');
        const { data, error } = await supabase.auth.signInWithOAuth({ provider: proveedor, options: { redirectTo, skipBrowserRedirect: true } });
        if (error || !data.url) return { error: traducir(error?.message) ?? 'No se pudo abrir el inicio de sesión.' };
        const res = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
        if (res.type !== 'success') return { error: null };
        const frag = res.url.split('#')[1] ?? res.url.split('?')[1] ?? '';
        const p = new URLSearchParams(frag);
        const access_token = p.get('access_token');
        const refresh_token = p.get('refresh_token');
        if (!access_token || !refresh_token) return { error: 'No se recibió la sesión. Inténtalo de nuevo.' };
        const r = await supabase.auth.setSession({ access_token, refresh_token });
        return { error: traducir(r.error?.message) };
      },
      async recuperar(correo) {
        if (!supabase) return SIN_CUENTA;
        const { error } = await supabase.auth.resetPasswordForEmail(correo.trim());
        return { error: traducir(error?.message) };
      },
      async salir() {
        await supabase?.auth.signOut();
      },
      async eliminarCuenta() {
        if (!supabase) return SIN_CUENTA;
        const { error } = await supabase.rpc('eliminar_mi_cuenta');
        if (!error) await supabase.auth.signOut();
        return { error: traducir(error?.message) };
      },
    }),
    [sesion, cargando],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useSesion(): Sesion {
  const s = useContext(Contexto);
  if (!s) throw new Error('useSesion debe usarse dentro de SesionProvider');
  return s;
}
