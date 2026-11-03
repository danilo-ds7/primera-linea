import { GFSDidot_400Regular } from '@expo-google-fonts/gfs-didot';
import { InstrumentSerif_400Regular, InstrumentSerif_400Regular_Italic } from '@expo-google-fonts/instrument-serif';
import { NotoSerifHebrew_400Regular, NotoSerifHebrew_600SemiBold } from '@expo-google-fonts/noto-serif-hebrew';
import { PlusJakartaSans_400Regular, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold, PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { SesionProvider } from '@/services/sesion';
import { ThemeProvider, useTema } from '@/theme/ThemeProvider';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Navegacion() {
  const { c, listo } = useTema();
  const [fuentesListas] = useFonts({
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    NotoSerifHebrew_400Regular,
    NotoSerifHebrew_600SemiBold,
    GFSDidot_400Regular,
  });
  const preparado = fuentesListas && listo;
  useEffect(() => {
    if (preparado) SplashScreen.hideAsync().catch(() => {});
  }, [preparado]);
  if (!preparado) return null;

  return (
    <>
      <StatusBar style={c.estadoBarra} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.fondo }, animation: 'slide_from_right' }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        <Stack.Screen name="pasaje/[cita]" />
        <Stack.Screen
          name="palabra/[strong]"
          options={{ presentation: 'formSheet', sheetAllowedDetents: [0.6, 1], sheetGrabberVisible: true, sheetCornerRadius: 24, contentStyle: { backgroundColor: c.superficie } }}
        />
        <Stack.Screen name="cuenta" options={{ presentation: 'modal', contentStyle: { backgroundColor: c.fondo } }} />
      </Stack>
    </>
  );
}

export default function Raiz() {
  return (
    <ThemeProvider>
      <SesionProvider>
        <Navegacion />
      </SesionProvider>
    </ThemeProvider>
  );
}
