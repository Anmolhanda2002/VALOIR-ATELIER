import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { HeaderBar } from '../../src/components/HeaderBar';
import { LuxuryButton } from '../../src/components/LuxuryButton';
import { useDesignStore } from '../../src/store/designStore';
import { assetUri } from '../../src/config';

export default function DesignDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { selectedDesign, toggleFavorite, setActiveConfig } = useDesignStore();

  const design = selectedDesign;

  if (!design) {
    return (
      <View style={styles.container}>
        <HeaderBar title="ATELIER COUTURE" />
        <View style={styles.empty}>
          <Text style={{ color: Colors.textMuted }}>Design not found.</Text>
        </View>
      </View>
    );
  }

  const handleTryOn = () => {
    router.push('/(tabs)/tryon');
  };

  const handleCustomize = () => {
    setActiveConfig(design.configuration);
    router.push('/design/customize');
  };

  const handleOrder = () => {
    router.push('/commerce/checkout');
  };

  return (
    <View style={styles.container}>
      <HeaderBar
        title={design.title}
        subtitle="HAUTE COUTURE SPECIFICATION"
        rightAction={
          <TouchableOpacity
            style={styles.favBtn}
            onPress={() => toggleFavorite(design.id)}
          >
            <Text style={{ color: design.isFavorite ? '#F87171' : Colors.textPrimary, fontSize: 18 }}>
              {design.isFavorite ? '♥' : '♡'}
            </Text>
          </TouchableOpacity>
        }
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        <Image source={{ uri: assetUri(design.imageUrl) }} style={styles.heroImage} resizeMode="cover" />

        <View style={styles.detailsContainer}>
          <View style={styles.priceRow}>
            <Text style={styles.badge}>✦ 1 OF 1 BESPOKE</Text>
            <Text style={styles.price}>${design.pricingEstimate || 1450}</Text>
          </View>

          <Text style={styles.title}>{design.title}</Text>
          <Text style={styles.desc}>{design.description}</Text>

          {/* AI Generated Attributes Breakdown */}
          <Text style={styles.specsHeading}>AI GENERATED ATTRIBUTES</Text>
          <View style={styles.specsGrid}>
            <View style={styles.specBox}>
              <Text style={styles.specLabel}>GARMENT</Text>
              <Text style={styles.specVal}>{design.configuration.garment?.toUpperCase()}</Text>
            </View>
            <View style={styles.specBox}>
              <Text style={styles.specLabel}>SILHOUETTE</Text>
              <Text style={styles.specVal}>{design.configuration.fit?.toUpperCase() || 'STRUCTURED'}</Text>
            </View>
            <View style={styles.specBox}>
              <Text style={styles.specLabel}>FABRIC</Text>
              <Text style={styles.specVal}>{design.configuration.fabric?.toUpperCase()}</Text>
            </View>
            <View style={styles.specBox}>
              <Text style={styles.specLabel}>COLOR</Text>
              <Text style={styles.specVal}>{design.configuration.color}</Text>
            </View>
            <View style={styles.specBox}>
              <Text style={styles.specLabel}>OCCASION</Text>
              <Text style={styles.specVal}>{design.configuration.occasion?.toUpperCase() || 'GALA'}</Text>
            </View>
            <View style={styles.specBox}>
              <Text style={styles.specLabel}>STYLE</Text>
              <Text style={styles.specVal}>{design.configuration.style?.toUpperCase()}</Text>
            </View>
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <LuxuryButton
              title="VIRTUAL TRY ON"
              onPress={handleTryOn}
              variant="primary"
              size="lg"
            />
            <LuxuryButton
              title="CUSTOMIZE STUDIO"
              onPress={handleCustomize}
              variant="secondary"
              size="lg"
            />
            <LuxuryButton
              title="ORDER COMMISSION"
              onPress={handleOrder}
              variant="outline"
              size="md"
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
  favBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  heroImage: {
    width: '100%',
    height: 480,
  },
  detailsContainer: {
    padding: 24,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -20,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: 60,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  badge: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1,
  },
  price: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  title: {
    fontFamily: 'serif',
    fontSize: 24,
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  desc: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 24,
  },
  specsHeading: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: Colors.textMuted,
    marginBottom: 12,
  },
  specsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 32,
  },
  specBox: {
    width: '48%',
    backgroundColor: Colors.surfaceElevated,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  specLabel: {
    fontSize: 9,
    color: Colors.textDim,
    letterSpacing: 1,
    fontWeight: '700',
    marginBottom: 4,
  },
  specVal: {
    fontSize: 12,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  actions: {
    gap: 12,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
