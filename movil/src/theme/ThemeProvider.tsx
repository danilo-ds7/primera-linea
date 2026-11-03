import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { Modo, Paleta, paletas } from './tokens';

type Tema = { modo: Modo; c: Paleta; cambiarModo: (m: Modo) => void; listo: boolean };

const CLAVE = 'yada-modo';
const TemaContexto = createContext<Tema>({ modo: 'noche', c: paletas.noche, cambiarModo: () => {}, listo: false });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [modo, setModo] = useState<Modo>('noche');
  const [listo, setListo] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CLAVE)
      .then((m) => {
        if (m === 'noche' || m === 'claro' || m === 'medio') setModo(m);
      })
      .finally(() => setListo(true));
  }, []);

  const cambiarModo = useCallback((m: Modo) => {
    setModo(m);
    AsyncStorage.setItem(CLAVE, m).catch(() => {});
  }, []);

  const valor = useMemo(() => ({ modo, c: paletas[modo], cambiarModo, listo }), [modo, cambiarModo, listo]);
  return <TemaContexto.Provider value={valor}>{children}</TemaContexto.Provider>;
}

export const useTema = () => useContext(TemaContexto);
