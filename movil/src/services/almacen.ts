// Recientes y estudios guardados. Se guardan en el teléfono y, si hay sesión, se sincronizan con Supabase.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { supabase } from './supabase';

export type Guardado = { cita: string; nota: string; actualizado: string };

const K_RECIENTES = 'yada-recientes';
const K_GUARDADOS = 'yada-guardados';
const K_ONBOARDING = 'yada-onboarding-visto';

type Oyente = () => void;
const oyentes = new Set<Oyente>();
const avisar = () => oyentes.forEach((f) => f());

async function leer<T>(k: string, defecto: T): Promise<T> {
  try {
    const v = await AsyncStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : defecto;
  } catch {
    return defecto;
  }
}

// ---------- Recientes ----------
export async function recientes(): Promise<string[]> {
  return leer<string[]>(K_RECIENTES, []);
}
export async function agregarReciente(cita: string): Promise<void> {
  const l = (await recientes()).filter((x) => x !== cita);
  l.unshift(cita);
  await AsyncStorage.setItem(K_RECIENTES, JSON.stringify(l.slice(0, 10)));
  avisar();
}

// ---------- Guardados ----------
export async function guardados(): Promise<Guardado[]> {
  return leer<Guardado[]>(K_GUARDADOS, []);
}
async function escribir(l: Guardado[]) {
  await AsyncStorage.setItem(K_GUARDADOS, JSON.stringify(l));
  avisar();
}

export async function guardar(cita: string, nota = ''): Promise<void> {
  const ahora = new Date().toISOString();
  const l = (await guardados()).filter((g) => g.cita !== cita);
  l.unshift({ cita, nota, actualizado: ahora });
  await escribir(l);
  const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
  if (supabase && data.user) {
    await supabase.from('estudios').upsert({ user_id: data.user.id, cita, nota, actualizado: ahora }, { onConflict: 'user_id,cita' });
  }
}

export async function quitar(cita: string): Promise<void> {
  await escribir((await guardados()).filter((g) => g.cita !== cita));
  const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
  if (supabase && data.user) await supabase.from('estudios').delete().eq('user_id', data.user.id).eq('cita', cita);
}

/** Une lo guardado en el teléfono con lo de la cuenta (gana lo más reciente) y sube lo que falte. */
export async function sincronizar(): Promise<{ error: string | null }> {
  if (!supabase) return { error: null };
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return { error: null };
  const { data, error } = await supabase.from('estudios').select('cita, nota, actualizado').eq('user_id', u.user.id);
  if (error) return { error: 'No se pudo sincronizar. Revisa tu conexión.' };
  const remotos = (data ?? []) as Guardado[];
  const mapa = new Map<string, Guardado>();
  [...(await guardados()), ...remotos].forEach((g) => {
    const previo = mapa.get(g.cita);
    if (!previo || previo.actualizado < g.actualizado) mapa.set(g.cita, g);
  });
  const unidos = [...mapa.values()].sort((a, b) => (a.actualizado < b.actualizado ? 1 : -1));
  await escribir(unidos);
  const faltan = unidos.filter((g) => !remotos.some((r) => r.cita === g.cita && r.actualizado >= g.actualizado));
  if (faltan.length) await supabase.from('estudios').upsert(faltan.map((g) => ({ ...g, user_id: u.user!.id })), { onConflict: 'user_id,cita' });
  return { error: null };
}

// ---------- Onboarding ----------
export const onboardingVisto = async () => (await AsyncStorage.getItem(K_ONBOARDING)) === '1';
export const marcarOnboarding = (visto = true) => (visto ? AsyncStorage.setItem(K_ONBOARDING, '1') : AsyncStorage.removeItem(K_ONBOARDING));

/** Hook que vuelve a leer recientes y guardados cada vez que cambian. */
export function useAlmacen() {
  const [estado, setEstado] = useState<{ recientes: string[]; guardados: Guardado[]; listo: boolean }>({ recientes: [], guardados: [], listo: false });
  useEffect(() => {
    let vivo = true;
    const recargar = () => {
      Promise.all([recientes(), guardados()]).then(([r, g]) => { if (vivo) setEstado({ recientes: r, guardados: g, listo: true }); });
    };
    recargar();
    oyentes.add(recargar);
    return () => {
      vivo = false;
      oyentes.delete(recargar);
    };
  }, []);
  return estado;
}
