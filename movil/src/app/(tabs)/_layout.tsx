import { Redirect, Tabs } from 'expo-router';
import { useEffect, useState } from 'react';

import { BarraPestanas } from '@/components/BarraPestanas';
import { onboardingVisto } from '@/services/almacen';

export default function Pestanas() {
  const [visto, setVisto] = useState<boolean | null>(null);
  useEffect(() => {
    onboardingVisto().then(setVisto).catch(() => setVisto(true));
  }, []);
  if (visto === null) return null;
  if (!visto) return <Redirect href="/onboarding" />;
  return (
    <Tabs tabBar={() => <BarraPestanas />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Inicio' }} />
      <Tabs.Screen name="estudiar" options={{ title: 'Estudiar' }} />
      <Tabs.Screen name="analisis" options={{ title: 'Análisis' }} />
      <Tabs.Screen name="herramientas" options={{ title: 'Herramientas' }} />
      <Tabs.Screen name="guardados" options={{ title: 'Guardados' }} />
      <Tabs.Screen name="ajustes" options={{ title: 'Ajustes' }} />
    </Tabs>
  );
}
