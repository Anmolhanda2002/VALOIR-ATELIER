import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors } from '../src/theme/colors';
import { useAuthStore } from '../src/store/authStore';

/** Screens reachable without signing in. */
const PUBLIC_ROOTS = new Set(['', 'index', 'splash', 'onboarding', 'auth']);

function useAuthGate() {
  const { isAuthenticated, isHydrating, hydrate } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (isHydrating) return;
    const root = (segments[0] as string | undefined) ?? '';
    const isPublic = PUBLIC_ROOTS.has(root);
    if (!isAuthenticated && !isPublic) {
      router.replace('/auth/login');
    } else if (isAuthenticated && (root === 'auth' || root === 'onboarding')) {
      router.replace('/home');
    }
  }, [isAuthenticated, isHydrating, segments, router]);
}

export default function RootLayout() {
  useAuthGate();

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="splash" options={{ animation: 'fade' }} />
        <Stack.Screen name="onboarding" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="auth/login" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="auth/register" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="auth/forgot-password" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="auth/otp" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="design/generate" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="design/results" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="design/customize" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="design/[id]" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="design/image-to-design" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="design/fabric-to-design" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="tryon/processing" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="tryon/result" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="stylist/index" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="wardrobe/index" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="my-designs/index" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="avatar/index" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="measurements/index" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="commerce/checkout" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="commerce/orders" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="settings/index" options={{ animation: 'slide_from_right' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
