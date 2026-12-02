// Lectura de los datos del sitio Conociendo (los mismos archivos JSON que usa la app web).
// Estrategia: si hay copia guardada en el teléfono se usa de inmediato y se actualiza en segundo plano;
// si no, se descarga y se guarda. Así la app funciona sin conexión con todo lo ya abierto.
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

/** Dirección del sitio publicado. Si el sitio se cambia a un dominio propio, se cambia solo aquí. */
export const BASE = process.env.EXPO_PUBLIC_YADA_BASE ?? 'https://danilo-ds7.github.io/primera-linea/';

export class SinConexion extends Error {
  constructor(ruta: string) {
    super(`Sin conexión y sin copia guardada de ${ruta}`);
    this.name = 'SinConexion';
  }
}

const memoria = new Map<string, Promise<unknown>>();
const web = Platform.OS === 'web';

function carpeta(): Directory | null {
  if (web) return null;
  const d = new Directory(Paths.document, 'yada-datos');
  if (!d.exists) d.create({ intermediates: true, idempotent: true });
  return d;
}

function archivo(ruta: string): File | null {
  const d = carpeta();
  return d ? new File(d, ruta.replace(/[^a-z0-9.-]+/gi, '_')) : null;
}

async function descargar(ruta: string, f: File | null): Promise<string> {
  const res = await fetch(BASE + ruta, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${res.status} ${ruta}`);
  const texto = await res.text();
  if (f) f.write(texto).catch(() => {});
  return texto;
}

/** Devuelve el JSON de una ruta del sitio (por ejemplo «app/estudio/libros.json»). */
export function datos<T>(ruta: string): Promise<T> {
  const enMemoria = memoria.get(ruta);
  if (enMemoria) return enMemoria as Promise<T>;
  const p = (async () => {
    const f = archivo(ruta);
    if (f && f.exists) {
      const guardado = await f.text();
      descargar(ruta, f).catch(() => {}); // se actualiza en segundo plano
      return JSON.parse(guardado) as T;
    }
    try {
      return JSON.parse(await descargar(ruta, f)) as T;
    } catch {
      throw new SinConexion(ruta);
    }
  })();
  p.catch(() => memoria.delete(ruta));
  memoria.set(ruta, p);
  return p;
}

/** Paquete de un libro dentro de un grupo (biblias, morfología, paralelos). */
export async function libroDe<T>(dir: string, nl: number, grupo: number): Promise<T> {
  const paquete = await datos<Record<string, T>>(`${dir}/g${grupo}.json`);
  const libro = paquete[String(nl)];
  if (!libro) throw new Error(`Sin datos del libro ${nl} en ${dir}`);
  return libro;
}

/** Espacio que ocupa la copia sin conexión, en MB. */
export function tamanoCopia(): number {
  const d = carpeta();
  if (!d) return 0;
  return d.list().reduce((s, x) => s + (x instanceof File ? x.size ?? 0 : 0), 0) / 1048576;
}

export function borrarCopia(): void {
  const d = carpeta();
  if (d) d.delete();
  memoria.clear();
}
