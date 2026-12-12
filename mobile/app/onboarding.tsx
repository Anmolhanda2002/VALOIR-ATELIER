import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { Colors } from '../src/theme/colors';
import { LuxuryButton } from '../src/components/LuxuryButton';
import { assetUri } from '../src/config';
import { tokenStorage } from '../src/services/tokenStorage';

const SLIDES = [
  {
    title: 'DESIGN WITH AI',
    subtitle: 'Describe an idea or share an inspiration photo and get AI design concepts to refine.',
    imageUrl: '/assets/hero.jpg',
    tag: 'GENERATIVE COUTURE',
  },
  {
    title: 'PREVIEW IT ON YOU',
    subtitle: 'Upload a photo of yourself to preview how a look could appear on you.',
    imageUrl: '/assets/tryon_after.jpg',
    tag: 'VIRTUAL FITTING ROOM',
  },
  {
    title: 'MAKE IT YOURS',
    subtitle: 'Adjust colors, fabrics, silhouettes and details of your concepts.',
    imageUrl: '/assets/concept1.jpg',
    tag: 'ATELIER STUDIO',
  },
  {
    title: 'ASK THE STYLIST',
    subtitle: 'Get styling advice and outfit ideas based on the preferences you share.',
    imageUrl: '/assets/concept3.jpg',
    tag: 'CONCIERGE STYLING',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const slide = SLIDES[currentIndex];
  const isLast = currentIndex === SLIDES.length - 1;

  const finish = async (to: Href) => {
    try {
      await tokenStorage.setOnboarded();
    } catch {
      /* not critical: the introduction will simply show again next launch */
    }
    router.replace(to);
  };

  const handleNext = () => {
    if (!isLast) setCurrentIndex(currentIndex + 1);
    else finish('/auth/login');
  };

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: assetUri(slide.imageUrl) }}
        style={styles.backgroundImage}
        resizeMode="cover"
        accessible={false}
      />
      <View style={styles.gradientOverlay} />

      <View style={styles.topBar}>
        <Text style={styles.brandMark}>VALOIR</Text>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => finish('/auth/login')}
          style={styles.skipBtn}
          accessibilityRole="button"
          accessibilityLabel="Skip introduction"
        >
          <Text style={styles.skipText}>SKIP</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bottomArea}>
        <View style={styles.headerRow}>
          <Text style={styles.tagText}>{slide.tag}</Text>
          <View
            style={styles.dotsContainer}
            accessibilityLabel={`Step ${currentIndex + 1} of ${SLIDES.length}`}
          >
            {SLIDES.map((_, idx) => (
              <View key={idx} style={[styles.dot, currentIndex === idx && styles.dotActive]} />
            ))}
          </View>
        </View>

        <Text style={styles.title} accessibilityRole="header">{slide.title}</Text>
        <Text style={styles.subtitle}>{slide.subtitle}</Text>

        <View style={styles.actions}>
          <LuxuryButton
            title={isLast ? 'SIGN IN' : 'CONTINUE'}
            onPress={handleNext}
            variant="primary"
            size="lg"
          />
          {isLast ? (
            <LuxuryButton
              title="CREATE ACCOUNT"
              onPress={() => finish('/auth/register')}
              variant="secondary"
              size="lg"
            />
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    position: 'relative',
  },
  backgroundImage: {
    width: '100%',
    height: '65%',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10, 10, 11, 0.4)',
  },
  topBar: {
    paddingTop: 54,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  brandMark: {
    fontFamily: 'serif',
    fontSize: 18,
    letterSpacing: 4,
    color: Colors.textPrimary,
  },
  skipBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: 'rgba(10, 10, 11, 0.6)',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  skipText: {
    fontSize: 11,
    letterSpacing: 1.5,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  bottomArea: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 28,
    paddingTop: 32,
    paddingBottom: 44,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
    color: Colors.goldLight,
    textTransform: 'uppercase',
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  dotActive: {
    width: 24,
    backgroundColor: Colors.gold,
  },
  title: {
    fontFamily: 'serif',
    fontSize: 26,
    fontWeight: '400',
    letterSpacing: 2,
    color: Colors.textPrimary,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textMuted,
    lineHeight: 22,
    marginBottom: 28,
    letterSpacing: 0.3,
  },
  actions: {
    gap: 12,
  },
});
