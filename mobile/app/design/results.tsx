import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { HeaderBar } from '../../src/components/HeaderBar';
import { LuxuryButton } from '../../src/components/LuxuryButton';
import { useDesignStore } from '../../src/store/designStore';
import { assetUri } from '../../src/config';

const { width } = Dimensions.get('window');

export default function DesignResultsScreen() {
  const router = useRouter();
  const { generatedConcepts, setSelectedDesign, toggleFavorite, startTextGeneration } = useDesignStore();
  const [activeIndex, setActiveIndex] = useState(0);

  const activeDesign = generatedConcepts[activeIndex] || generatedConcepts[0];

  const handleCustomize = () => {
    setSelectedDesign(activeDesign);
    router.push('/design/customize');
  };

  const handleTryOn = () => {
    setSelectedDesign(activeDesign);
    router.push('/(tabs)/tryon');
  };

  const handleRegenerate = async () => {
    await startTextGeneration();
    router.replace('/design/generate');
  };

  const handleCreateSimilar = () => {
    setSelectedDesign(activeDesign);
    router.push('/(tabs)/create');
  };

  return (
    <View style={styles.container}>
      <HeaderBar
        title="DESIGN READY"
        subtitle={`CONCEPT ${activeIndex + 1} OF ${generatedConcepts.length}`}
        rightAction={
          <TouchableOpacity
            style={styles.favHeaderBtn}
            onPress={() => toggleFavorite(activeDesign?.id)}
          >
            <Text style={{ color: activeDesign?.isFavorite ? '#F87171' : Colors.textPrimary, fontSize: 18 }}>
              {activeDesign?.isFavorite ? '♥' : '♡'}
            </Text>
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Horizontal Swipeable Large Fashion Cards */}
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={(e) => {
            const offset = e.nativeEvent.contentOffset.x;
            const index = Math.round(offset / (width - 40));
            setActiveIndex(index);
          }}
          scrollEventThrottle={16}
          contentContainerStyle={styles.cardsScroll}
        >
          {generatedConcepts.map((concept, idx) => (
            <View key={concept.id || idx} style={styles.cardWrapper}>
              <View style={styles.imageCard}>
                <Image source={{ uri: assetUri(concept.imageUrl) }} style={styles.cardImage} resizeMode="cover" />
                <View style={styles.tagBadge}>
                  <Text style={styles.tagBadgeText}>✦ BESPOKE CONCEPT #{idx + 1}</Text>
                </View>
              </View>

              <View style={styles.infoArea}>
                <Text style={styles.conceptTitle}>{concept.title}</Text>
                <Text style={styles.conceptDesc}>{concept.description}</Text>
                <View style={styles.specsRow}>
                  <Text style={styles.specChip}>{concept.configuration?.garment?.toUpperCase()}</Text>
                  <Text style={styles.specChip}>{concept.configuration?.fabric?.toUpperCase()}</Text>
                  <Text style={styles.specChip}>EST. ${concept.pricingEstimate || 1450}</Text>
                </View>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* Action Panel */}
        <View style={styles.actionsPanel}>
          <View style={styles.primaryActionRow}>
            <LuxuryButton
              title="TRY ON LOOK"
              onPress={handleTryOn}
              variant="primary"
              size="lg"
              style={{ flex: 1 }}
            />
            <LuxuryButton
              title="CUSTOMIZE STUDIO"
              onPress={handleCustomize}
              variant="secondary"
              size="lg"
              style={{ flex: 1 }}
            />
          </View>

          <View style={styles.secondaryActionRow}>
            <LuxuryButton
              title="REGENERATE"
              onPress={handleRegenerate}
              variant="outline"
              size="md"
              style={{ flex: 1 }}
            />
            <LuxuryButton
              title="CREATE SIMILAR"
              onPress={handleCreateSimilar}
              variant="outline"
              size="md"
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingBottom: 60,
  },
  favHeaderBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardsScroll: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 16,
  },
  cardWrapper: {
    width: width - 40,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  imageCard: {
    width: '100%',
    height: 440,
    position: 'relative',
    backgroundColor: '#16161A',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  tagBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(10, 10, 11, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  tagBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1,
  },
  infoArea: {
    padding: 20,
  },
  conceptTitle: {
    fontFamily: 'serif',
    fontSize: 20,
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  conceptDesc: {
    fontSize: 13,
    color: Colors.textMuted,
    lineHeight: 18,
    marginBottom: 14,
  },
  specsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  specChip: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.goldLight,
    backgroundColor: Colors.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionsPanel: {
    paddingHorizontal: 20,
    paddingTop: 24,
    gap: 12,
  },
  primaryActionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryActionRow: {
    flexDirection: 'row',
    gap: 12,
  },
});
