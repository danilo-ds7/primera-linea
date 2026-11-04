// Resaltados y notas por versículo (como en Logos). Se guardan en el teléfono.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

export type ColorMarca = 'oro' | 'cielo' | 'verde' | 'rosa' | 'lila';
export const COLORES_MARCA: { id: ColorMarca; nombre: string; color: string }[] = [
  { id: 'oro', nombre: 'Dorado', color: 'rgba(233,195,122,0.42)' },
  { id: 'cielo', nombre: 'Celeste', color: 'rgba(110,160,240,0.38)' },
  { id: 'verde', nombre: 'Verde', color: 'rgba(108,196,174,0.40)' },
  { id: 'rosa', nombre: 'Rosa', color: 'rgba(240,140,160,0.38)' },
  { id: 'lila', nombre: 'Lila', color: 'rgba(180,155,230,0.40)' },
];
export const colorMarca = (id?: ColorMarca) => COLORES_MARCA.find((x) => x.id === id)?.color;

export type Marca = { color?: ColorMarca; nota?: string; actualizado: string };
const K = 'yada-marcas';

type Oyente = () => void;
const oyentes = new Set<Oyente>();
let cache: Record<string, Marca> | null = null;

async function leer(): Promise<Record<string, Marca>> {
  if (cache) return cache;
  try {
    const v = await AsyncStorage.getItem(K);
    cache = v ? (JSON.parse(v) as Record<string, Marca>) : {};
  } catch {
    cache = {};
  }
  return cache;
}

/** Cambia el color o la nota de un versículo («Juan 1:1»). Sin color ni nota, la marca se borra. */
export async function marcar(cita: string, cambio: { color?: ColorMarca | null; nota?: string | null }): Promise<void> {
  const todas = { ...(await leer()) };
  const previa = todas[cita] ?? { actualizado: '' };
  const nueva: Marca = { ...previa, actualizado: new Date().toISOString() };
  if (cambio.color !== undefined) nueva.color = cambio.color ?? undefined;
  if (cambio.nota !== undefined) nueva.nota = cambio.nota?.trim() || undefined;
  if (!nueva.color && !nueva.nota) delete todas[cita];
  else todas[cita] = nueva;
  cache = todas;
  await AsyncStorage.setItem(K, JSON.stringify(todas));
  oyentes.forEach((f) => f());
}

/** Todas las marcas, siempre al día. */
export function useMarcas(): { marcas: Record<string, Marca>; listo: boolean } {
  const [estado, setEstado] = useState<{ marcas: Record<string, Marca>; listo: boolean }>({ marcas: cache ?? {}, listo: cache !== null });
  useEffect(() => {
    let vivo = true;
    const recargar = () => { leer().then((m) => { if (vivo) setEstado({ marcas: m, listo: true }); }); };
    recargar();
    oyentes.add(recargar);
    return () => { vivo = false; oyentes.delete(recargar); };
  }, []);
  return estado;
}
