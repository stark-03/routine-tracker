import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { StoreProvider, useStore } from '../lib/store';
import { colors } from '../lib/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

function Gate({ fontsReady }: { fontsReady: boolean }) {
  const { ready } = useStore();
  const show = ready && fontsReady;

  useEffect(() => {
    if (show) SplashScreen.hideAsync().catch(() => {});
  }, [show]);

  if (!show) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'fade' }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="item" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="habit" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="block" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="reminder" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="habits" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="routine" options={{ animation: 'slide_from_right' }} />
      <Stack.Screen name="reminders" options={{ animation: 'slide_from_right' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="light" />
        <Gate fontsReady={fontsLoaded || !!fontError} />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
