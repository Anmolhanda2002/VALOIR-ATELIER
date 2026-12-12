import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { LuxuryButton } from '../../src/components/LuxuryButton';
import { useAuthStore } from '../../src/store/authStore';
import { useDesignStore } from '../../src/store/designStore';
import { assetUri } from '../../src/config';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { feedDesigns, fetchFeed, setSelectedDesign, toggleFavorite } = useDesignStore();

  useEffect(() => {
    fetchFeed();
  }, []);

  const openDesign = (d: any) => {
    setSelectedDesign(d);
    router.push(`/design/${d.id}` as any);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Top Bar Greeting & Profile */}
      <View style={styles.topBar}>
        <View>
          <Text style={styles.greetingText}>Good evening,</Text>
          <Text style={styles.userNameText}>{user?.name || 'Aria'}</Text>
        </View>

        <View style={styles.topIcons}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.iconCircle}
            onPress={() => router.push('/stylist')}
          >
            <Text style={styles.iconSymbol}>💬</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.avatarCircle}
            onPress={() => router.push('/(tabs)/profile')}
          >
            <Image
              source={{ uri: assetUri('/assets/logo.jpg') }}
              style={styles.avatarImg}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Hero Section: Large Fashion Photography */}
      <View style={styles.heroSection}>
        <Image
          source={{ uri: assetUri('/assets/hero.jpg') }}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <View style={styles.heroOverlay} />

        <View style={styles.heroContent}>
          <View style={styles.coutureBadge}>
            <Text style={styles.coutureBadgeText}>VALOIR ATELIER · 2026</Text>
          </View>

          <Text style={styles.heroTitle}>
            Create Your Style.{'\n'}Wear Your Imagination.
          </Text>

          <Text style={styles.heroSubtitle}>
            Design unique outfits with AI and see them on you.
          </Text>

          <View style={styles.heroActionRow}>
            <LuxuryButton
              title="CREATE WITH AI"
              onPress={() => router.push('/(tabs)/create')}
              variant="primary"
              size="md"
              style={{ flex: 1 }}
            />
            <LuxuryButton
              title="TRY ON"
              onPress={() => router.push('/(tabs)/tryon')}
              variant="secondary"
              size="md"
              style={{ flex: 0.8 }}
            />
          </View>
        </View>
      </View>

      {/* WHAT DO YOU WANT TO CREATE? */}
      <View style={styles.section}>
        <Text style={styles.sectionHeading}>WHAT DO YOU WANT TO CREATE?</Text>
        <View style={styles.createGrid}>
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.createCard}
            onPress={() => router.push('/(tabs)/create')}
          >
            <Text style={styles.cardIcon}>✦</Text>
            <Text style={styles.cardTitle}>TEXT TO DESIGN</Text>
            <Text style={styles.cardDesc}>Describe your dream silhouette</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.createCard}
            onPress={() => router.push('/design/image-to-design')}
          >
            <Text style={styles.cardIcon}>📷</Text>
            <Text style={styles.cardTitle}>IMAGE TO DESIGN</Text>
            <Text style={styles.cardDesc}>Inspiration photo breakdown</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.createCard}
            onPress={() => router.push('/design/fabric-to-design')}
          >
            <Text style={styles.cardIcon}>🧵</Text>
            <Text style={styles.cardTitle}>FABRIC TO DESIGN</Text>
            <Text style={styles.cardDesc}>Craft from your textile swatch</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.createCard}
            onPress={() => router.push('/(tabs)/tryon')}
          >
            <Text style={styles.cardIcon}>◈</Text>
            <Text style={styles.cardTitle}>VIRTUAL TRY-ON</Text>
            <Text style={styles.cardDesc}>See looks on your photo</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* TRENDING NOW: Horizontal Fashion Cards */}
      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionHeading}>TRENDING NOW</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/explore')}>
            <Text style={styles.seeAllText}>EXPLORE ALL →</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
          {feedDesigns.slice(0, 4).map((design) => (
            <TouchableOpacity
              key={design.id}
              activeOpacity={0.9}
              style={styles.trendingCard}
              onPress={() => openDesign(design)}
            >
              <Image source={{ uri: assetUri(design.imageUrl) }} style={styles.trendingImg} resizeMode="cover" />
              <View style={styles.trendingInfo}>
                <Text style={styles.trendingTitle} numberOfLines={1}>{design.title}</Text>
                <Text style={styles.trendingMeta}>
                  {design.configuration.garment?.toUpperCase()} · ${design.pricingEstimate}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* INSPIRED FOR YOU: AI Personalized Designs */}
      <View style={styles.section}>
        <Text style={styles.sectionHeading}>INSPIRED FOR YOU</Text>
        <Text style={styles.sectionSubHeading}>Curated around your minimal and luxury silk preferences</Text>
        <View style={styles.galleryGrid}>
          {feedDesigns.slice(1, 3).map((design) => (
            <TouchableOpacity
              key={design.id}
              activeOpacity={0.9}
              style={styles.inspiredCard}
              onPress={() => openDesign(design)}
            >
              <Image source={{ uri: assetUri(design.imageUrl) }} style={styles.inspiredImg} resizeMode="cover" />
              <View style={styles.inspiredInfo}>
                <View style={styles.tagBadge}>
                  <Text style={styles.tagBadgeText}>✦ AI RECOMMENDATION</Text>
                </View>
                <Text style={styles.inspiredTitle}>{design.title}</Text>
                <Text style={styles.inspiredDesc} numberOfLines={2}>{design.description}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* AI STYLIST BANNER */}
      <View style={styles.section}>
        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.stylistBanner}
          onPress={() => router.push('/stylist')}
        >
          <View style={styles.stylistContent}>
            <Text style={styles.stylistTag}>CONCIERGE COUTURE</Text>
            <Text style={styles.stylistTitle}>YOUR PERSONAL AI STYLIST</Text>
            <Text style={styles.stylistDesc}>"Ask your personal fashion AI about dress codes, pairings, and custom silhouettes."</Text>
            <View style={styles.stylistBtn}>
              <Text style={styles.stylistBtnText}>CONSULT STYLIST →</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      {/* HOW IT WORKS */}
      <View style={[styles.section, { marginBottom: 60 }]}>
        <Text style={styles.sectionHeading}>HOW IT WORKS</Text>
        <View style={styles.timeline}>
          {[
            { step: '1', title: 'IMAGINE', desc: 'Describe your vision or upload inspiration textiles' },
            { step: '2', title: 'DESIGN', desc: 'Neural engines render bespoke haute couture concepts' },
            { step: '3', title: 'CUSTOMIZE', desc: 'Fine-tune necklines, sleeves, lengths, and fabrics' },
            { step: '4', title: 'TRY ON', desc: 'Neural virtual try-on renders look directly onto you' },
            { step: '5', title: 'ORDER', desc: 'Bespoke tailoring handcrafted to your measurements' },
          ].map((item, idx) => (
            <View key={item.step} style={styles.timelineRow}>
              <View style={styles.stepCircle}>
                <Text style={styles.stepNum}>{item.step}</Text>
              </View>
              <View style={styles.stepTextContent}>
                <Text style={styles.stepTitle}>{item.title}</Text>
                <Text style={styles.stepDesc}>{item.desc}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topBar: {
    paddingTop: 54,
    paddingHorizontal: 24,
    paddingBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greetingText: {
    fontSize: 12,
    color: Colors.textMuted,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  userNameText: {
    fontFamily: 'serif',
    fontSize: 22,
    color: Colors.textPrimary,
    letterSpacing: 1,
  },
  topIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSymbol: {
    fontSize: 16,
  },
  avatarCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    borderColor: Colors.goldBorder,
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  heroSection: {
    height: 480,
    position: 'relative',
    marginHorizontal: 16,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10, 10, 11, 0.45)',
  },
  heroContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    backgroundColor: 'rgba(10, 10, 11, 0.7)',
  },
  coutureBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: Colors.goldGlow,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    marginBottom: 10,
  },
  coutureBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1.5,
  },
  heroTitle: {
    fontFamily: 'serif',
    fontSize: 24,
    color: Colors.textPrimary,
    lineHeight: 32,
    letterSpacing: 1,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 20,
    letterSpacing: 0.3,
  },
  heroActionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  section: {
    marginTop: 36,
    paddingHorizontal: 20,
  },
  sectionHeading: {
    fontFamily: 'serif',
    fontSize: 18,
    letterSpacing: 2,
    color: Colors.textPrimary,
    marginBottom: 16,
  },
  sectionSubHeading: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: -10,
    marginBottom: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  seeAllText: {
    fontSize: 11,
    color: Colors.goldLight,
    letterSpacing: 1,
    fontWeight: '600',
  },
  createGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  createCard: {
    width: (width - 52) / 2,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardIcon: {
    fontSize: 24,
    color: Colors.goldLight,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 1,
    marginBottom: 4,
  },
  cardDesc: {
    fontSize: 11,
    color: Colors.textMuted,
    lineHeight: 16,
  },
  horizontalScroll: {
    gap: 14,
  },
  trendingCard: {
    width: 220,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  trendingImg: {
    width: '100%',
    height: 260,
  },
  trendingInfo: {
    padding: 12,
  },
  trendingTitle: {
    fontSize: 14,
    color: Colors.textPrimary,
    fontWeight: '500',
    marginBottom: 4,
  },
  trendingMeta: {
    fontSize: 11,
    color: Colors.goldLight,
    fontWeight: '600',
  },
  galleryGrid: {
    gap: 16,
  },
  inspiredCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  inspiredImg: {
    width: '100%',
    height: 300,
  },
  inspiredInfo: {
    padding: 16,
  },
  tagBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.goldGlow,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 8,
  },
  tagBadgeText: {
    fontSize: 9,
    color: Colors.goldLight,
    fontWeight: '600',
  },
  inspiredTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  inspiredDesc: {
    fontSize: 12,
    color: Colors.textMuted,
    lineHeight: 18,
  },
  stylistBanner: {
    backgroundColor: '#16161A',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    padding: 24,
  },
  stylistContent: {
    gap: 8,
  },
  stylistTag: {
    fontSize: 10,
    letterSpacing: 2,
    color: Colors.goldLight,
    fontWeight: '700',
  },
  stylistTitle: {
    fontFamily: 'serif',
    fontSize: 20,
    color: Colors.textPrimary,
    letterSpacing: 1,
  },
  stylistDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  stylistBtn: {
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  stylistBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.gold,
    letterSpacing: 1.5,
  },
  timeline: {
    gap: 18,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNum: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.goldLight,
  },
  stepTextContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 1.5,
  },
  stepDesc: {
    fontSize: 12,
    color: Colors.textMuted,
  },
});
