import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../src/theme/colors';
import { assetUri } from '../src/config';
import { useAuthStore } from '../src/store/authStore';
import { tokenStorage } from '../src/services/tokenStorage';

const MIN_DISPLAY_MS = 1200;

export default function SplashScreen() {
  const router = useRouter();
  const isHydrating = useAuthStore((s) => s.isHydrating);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const navigated = useRef(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
    ]).start();
    const timer = setTimeout(() => setMinTimeElapsed(true), MIN_DISPLAY_MS);
    return () => clearTimeout(timer);
  }, [fadeAnim, scaleAnim]);

  useEffect(() => {
    if (isHydrating || !minTimeElapsed || navigated.current) return;
    navigated.current = true;
    (async () => {
      if (isAuthenticated) {
        router.replace('/home');
        return;
      }
      const onboarded = await tokenStorage.hasOnboarded().catch(() => false);
      router.replace(onboarded ? '/auth/login' : '/onboarding');
    })();
  }, [isHydrating, minTimeElapsed, isAuthenticated, router]);

  return (
    <View style={styles.container} accessibilityLabel="VALOIR Atelier is loading">
      <Animated.View style={[styles.content, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
        <Image
          source={{ uri: assetUri('/assets/logo.jpg') }}
          style={styles.logoImage}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />
        <Text style={styles.brandTitle}>VALOIR</Text>
        <Text style={styles.brandSubtitle}>ATELIER</Text>
        <View style={styles.taglineBox}>
          <Text style={styles.taglineLine1}>AI FASHION</Text>
          <View style={styles.divider} />
          <Text style={styles.taglineLine2}>DESIGN YOUR STYLE</Text>
        </View>
      </Animated.View>
      <ActivityIndicator style={styles.spinner} color={Colors.goldDark} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  content: { alignItems: 'center' },
  logoImage: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 1.5,
    borderColor: Colors.goldBorder,
    marginBottom: 24,
  },
  brandTitle: {
    fontFamily: 'serif',
    fontSize: 34,
    fontWeight: '300',
    letterSpacing: 8,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  brandSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 6,
    color: Colors.goldLight,
    marginBottom: 32,
    textTransform: 'uppercase',
  },
  taglineBox: { alignItems: 'center', gap: 8 },
  taglineLine1: { fontSize: 11, letterSpacing: 4, color: Colors.textMuted, fontWeight: '500' },
  divider: { width: 32, height: 1, backgroundColor: Colors.goldBorder },
  taglineLine2: { fontSize: 11, letterSpacing: 4, color: Colors.textSecondary, fontWeight: '600' },
  spinner: { position: 'absolute', bottom: 64 },
});
