import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { HeaderBar } from '../../src/components/HeaderBar';
import { LuxuryButton } from '../../src/components/LuxuryButton';
import { ComparisonSlider } from '../../src/components/ComparisonSlider';
import { useTryOnStore } from '../../src/store/tryonStore';

export default function TryOnResultScreen() {
  const router = useRouter();
  const { tryonResult, userPhotoUrl } = useTryOnStore();

  const beforeUrl = tryonResult?.userPhotoUrl || userPhotoUrl || '/assets/tryon_before.jpg';
  const afterUrl = tryonResult?.resultImageUrl || '/assets/tryon_after.jpg';

  const handleCustomize = () => {
    router.push('/design/customize');
  };

  const handleTryAnother = () => {
    router.replace('/(tabs)/tryon');
  };

  const handleOrder = () => {
    router.push('/commerce/checkout');
  };

  return (
    <View style={styles.container}>
      <HeaderBar
        title="VIRTUAL TRY-ON"
        subtitle="INTERACTIVE BEFORE / AFTER"
        rightAction={
          <TouchableOpacity style={styles.shareBtn}>
            <Text style={styles.shareText}>SHARE</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Interactive Before / After Slider */}
        <ComparisonSlider
          beforeImageUrl={beforeUrl}
          afterImageUrl={afterUrl}
          height={540}
        />

        {/* Confidence & Fit Metrics */}
        <View style={styles.metricsCard}>
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>SYNTHESIS FIDELITY</Text>
            <Text style={styles.metricVal}>98.5% Ultra HD</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>POSE ALIGNMENT</Text>
            <Text style={styles.metricVal}>Perfect Symmetrical</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>FABRIC DRAPE</Text>
            <Text style={styles.metricVal}>Mulberry Silk Crepe</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <View style={styles.row}>
            <LuxuryButton
              title="ORDER COMMISSION"
              onPress={handleOrder}
              variant="primary"
              size="lg"
              style={{ flex: 1 }}
            />
            <LuxuryButton
              title="CUSTOMIZE"
              onPress={handleCustomize}
              variant="secondary"
              size="lg"
              style={{ flex: 1 }}
            />
          </View>

          <View style={styles.row}>
            <LuxuryButton
              title="SAVE TO PROFILE"
              onPress={() => alert('Saved look to your personal atelier profile.')}
              variant="outline"
              size="md"
              style={{ flex: 1 }}
            />
            <LuxuryButton
              title="TRY ANOTHER OUTFIT"
              onPress={handleTryAnother}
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
  shareBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  shareText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 60,
    gap: 16,
  },
  metricsCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricDivider: {
    width: 1,
    height: 28,
    backgroundColor: Colors.border,
  },
  metricLabel: {
    fontSize: 8,
    fontWeight: '700',
    color: Colors.textDim,
    letterSpacing: 0.8,
    marginBottom: 4,
    textAlign: 'center',
  },
  metricVal: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.goldLight,
    textAlign: 'center',
  },
  actions: {
    gap: 12,
    marginTop: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
});
