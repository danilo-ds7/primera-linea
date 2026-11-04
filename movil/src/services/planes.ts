// Planes de lectura con avance guardado en el teléfono.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { indiceCapitulos } from '@/data/estudio';
import { ORDEN } from '@/data/libros';

export type Plan = { id: string; nombre: string; descripcion: string; dias: number };
export const PLANES: Plan[] = [
  { id: 'biblia-anio', nombre: 'La Biblia en un año', descripcion: 'Los 1189 capítulos en orden, de Génesis a Apocalipsis.', dias: 365 },
  { id: 'nt-90', nombre: 'Nuevo Testamento en 90 días', descripcion: 'Los 260 capítulos del Nuevo Testamento, unos tres por día.', dias: 90 },
  { id: 'evangelios-30', nombre: 'Los Evangelios en 30 días', descripcion: 'Mateo, Marcos, Lucas y Juan: tres capítulos por día.', dias: 30 },
  { id: 'salmos-proverbios', nombre: 'Salmos y Proverbios en un mes', descripcion: 'Cada día, un capítulo de Proverbios y cinco salmos.', dias: 31 },
  { id: 'fiestas', nombre: 'Las fiestas santas', descripcion: 'Levítico 23 y los pasajes de cada fiesta, en diez días.', dias: 10 },
];

const FIESTAS: string[][] = [
  ['Levítico 23'], ['Éxodo 12'], ['Éxodo 13'], ['Levítico 16'], ['Números 28'], ['Números 29'], ['Deuteronomio 16'], ['Nehemías 8'], ['Juan 7'], ['Hechos 2'],
];

/** Lecturas de cada día del plan, como citas de capítulo («Génesis 1»). */
export async function lecturasDe(id: string): Promise<string[][]> {
  if (id === 'fiestas') return FIESTAS;
  if (id === 'salmos-proverbios') {
    return Array.from({ length: 31 }, (_, i) => {
      const d = i + 1;
      const salmos = [d, d + 30, d + 60, d + 90, d + 120].filter((n) => n <= 150).map((n) => `Salmos ${n}`);
      return [`Proverbios ${d}`, ...salmos];
    });
  }
  const ix = await indiceCapitulos();
  const libros = id === 'nt-90' ? range(40, 66) : id === 'evangelios-30' ? range(40, 43) : range(1, 66);
  const caps = libros.flatMap((nl) => Array.from({ length: (ix[String(nl)] ?? []).length }, (_, c) => `${ORDEN[nl - 1]} ${c + 1}`));
  const dias = PLANES.find((p) => p.id === id)?.dias ?? 365;
  return Array.from({ length: dias }, (_, d) => caps.slice(Math.round((d * caps.length) / dias), Math.round(((d + 1) * caps.length) / dias)));
}
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

// ---------- Avance ----------
export type Avance = { inicio: string; hechos: number[] };
const K = 'yada-planes';
type Oyente = () => void;
const oyentes = new Set<Oyente>();

async function leer(): Promise<Record<string, Avance>> {
  try {
    const v = await AsyncStorage.getItem(K);
    return v ? (JSON.parse(v) as Record<string, Avance>) : {};
  } catch {
    return {};
  }
}
async function escribir(x: Record<string, Avance>) {
  await AsyncStorage.setItem(K, JSON.stringify(x));
  oyentes.forEach((f) => f());
}

export async function empezarPlan(id: string) {
  const x = await leer();
  if (!x[id]) x[id] = { inicio: new Date().toISOString().slice(0, 10), hechos: [] };
  await escribir(x);
}
export async function dejarPlan(id: string) {
  const x = await leer();
  delete x[id];
  await escribir(x);
}
export async function marcarDia(id: string, dia: number, hecho: boolean) {
  const x = await leer();
  const a = x[id] ?? { inicio: new Date().toISOString().slice(0, 10), hechos: [] };
  a.hechos = hecho ? [...new Set([...a.hechos, dia])].sort((p, q) => p - q) : a.hechos.filter((d) => d !== dia);
  x[id] = a;
  await escribir(x);
}

/** Día del plan que corresponde a hoy (1 = día de inicio). */
export function diaDeHoy(a: Avance, dias: number): number {
  const ms = Date.now() - new Date(`${a.inicio}T00:00:00`).getTime();
  return Math.min(dias, Math.max(1, Math.floor(ms / 864e5) + 1));
}

export function useAvances(): Record<string, Avance> {
  const [x, setX] = useState<Record<string, Avance>>({});
  useEffect(() => {
    let vivo = true;
    const recargar = () => { leer().then((v) => { if (vivo) setX(v); }); };
    recargar();
    oyentes.add(recargar);
    return () => { vivo = false; oyentes.delete(recargar); };
  }, []);
  return x;
}
