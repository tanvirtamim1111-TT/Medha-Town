import { AnekBangla_600SemiBold, AnekBangla_700Bold } from '@expo-google-fonts/anek-bangla';
import {
  HindSiliguri_400Regular,
  HindSiliguri_500Medium,
  HindSiliguri_600SemiBold,
} from '@expo-google-fonts/hind-siliguri';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AdsProvider } from '@/lib/ads';
import { AppProvider, useApp } from '@/lib/store';
import { useTheme } from '@/theme/useTheme';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function RootStack() {
  const { colors } = useTheme();
  const { ready } = useApp();
  const [fontsLoaded, fontError] = useFonts({
    AnekBangla_600SemiBold,
    AnekBangla_700Bold,
    HindSiliguri_400Regular,
    HindSiliguri_500Medium,
    HindSiliguri_600SemiBold,
  });
  const done = ready && (fontsLoaded || !!fontError);

  useEffect(() => {
    if (done) SplashScreen.hideAsync().catch(() => undefined);
  }, [done]);

  if (!done) return null;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.white } }}>
      <Stack.Screen name="plan" options={{ presentation: 'modal' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <AdsProvider>
          <StatusBar style="dark" />
          <RootStack />
        </AdsProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}
