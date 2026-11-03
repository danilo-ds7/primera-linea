import { useNetInfo } from '@react-native-community/netinfo';

/** true si hay internet; mientras no se sabe, se asume que sí para no mostrar avisos falsos. */
export function useConexion(): boolean {
  const n = useNetInfo();
  return n.isConnected !== false && n.isInternetReachable !== false;
}
