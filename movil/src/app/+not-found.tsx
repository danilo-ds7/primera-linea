import { useRouter } from 'expo-router';

import { EstadoVacio } from '@/components/ui/Estados';
import { Pantalla } from '@/components/ui/Pantalla';

export default function NoEncontrado() {
  const router = useRouter();
  return (
    <Pantalla conBarra={false}>
      <EstadoVacio imagen="busqueda" titulo="Esta pantalla no existe" texto="Vuelve al inicio para seguir estudiando." accion="Ir al inicio" onAccion={() => router.replace('/')} />
    </Pantalla>
  );
}
