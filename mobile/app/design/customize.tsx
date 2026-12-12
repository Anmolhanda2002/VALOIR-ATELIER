import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { HeaderBar } from '../../src/components/HeaderBar';
import { LuxuryButton } from '../../src/components/LuxuryButton';
import { CustomizationTabs } from '../../src/components/CustomizationTabs';
import { useDesignStore } from '../../src/store/designStore';
import { assetUri } from '../../src/config';

export default function CustomizeStudioScreen() {
  const router = useRouter();
  const { activeConfig, setActiveConfig, selectedDesign, startCustomization } = useDesignStore();
  const [loading, setLoading] = useState(false);

  // Dynamic preview selector based on active customization
  const getPreviewImage = () => {
    if (activeConfig.garment === 'jacket' || activeConfig.length === 'mini') {
      return '/assets/concept2.jpg';
    }
    if (activeConfig.fabric === 'velvet' || activeConfig.color === '#7F1D1D') {
      return '/assets/concept4.jpg';
    }
    if (activeConfig.color === '#E6CA65' || activeConfig.pattern === 'geometric') {
      return '/assets/concept3.jpg';
    }
    if (activeConfig.color === '#064E3B') {
      return '/assets/tryon_after.jpg';
    }
    return selectedDesign?.imageUrl || '/assets/concept1.jpg';
  };

  const handleRegenerate = async () => {
    setLoading(true);
    // Dispatches structured configuration payload to the backend
    await startCustomization(selectedDesign?.id || 'dsgn_01', selectedDesign?.version || 1);
    setLoading(false);
    router.push('/design/generate');
  };

  const handleOrder = () => {
    router.push('/commerce/checkout');
  };

  return (
    <View style={styles.container}>
      <HeaderBar
        title="CUSTOMIZATION STUDIO"
        subtitle="PARAMETRIC ATELIER EDITOR"
        rightAction={
          <TouchableOpacity style={styles.orderShortcut} onPress={handleOrder}>
            <Text style={styles.orderShortcutText}>ORDER →</Text>
          </TouchableOpacity>
        }
      />

      {/* Top Large Outfit Preview */}
      <View style={styles.previewContainer}>
        <Image
          source={{ uri: assetUri(getPreviewImage()) }}
          style={styles.previewImage}
          resizeMode="cover"
        />

        <View style={styles.specOverlay}>
          <View style={styles.specTag}>
            <Text style={styles.specTagText}>
              {activeConfig.garment.toUpperCase()} · {activeConfig.fabric.toUpperCase()} · {activeConfig.length?.toUpperCase()}
            </Text>
          </View>
        </View>
      </View>

      {/* Bottom Customization Panel with 9 Tabs */}
      <View style={styles.bottomPanel}>
        <CustomizationTabs
          config={activeConfig}
          onChange={(updates) => setActiveConfig(updates)}
        />

        <View style={styles.buttonRow}>
          <LuxuryButton
            title="REGENERATE WITH AI"
            onPress={handleRegenerate}
            loading={loading}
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
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  orderShortcut: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: Colors.goldGlow,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  orderShortcutText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1,
  },
  previewContainer: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#141417',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  specOverlay: {
    position: 'absolute',
    top: 16,
    left: 16,
  },
  specTag: {
    backgroundColor: 'rgba(10, 10, 11, 0.75)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  specTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1,
  },
  bottomPanel: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: 24,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
});
