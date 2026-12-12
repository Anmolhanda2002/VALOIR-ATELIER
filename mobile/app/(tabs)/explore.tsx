import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Image, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { useDesignStore } from '../../src/store/designStore';
import { GarmentCard } from '../../src/components/GarmentCard';
import { LuxuryButton } from '../../src/components/LuxuryButton';
import { assetUri } from '../../src/config';

const CATEGORIES = [
  'All',
  'Dresses',
  'Gowns',
  'Sarees',
  'Lehengas',
  'Casual',
  'Party',
  'Wedding',
  'Office',
  'Luxury',
  'Streetwear',
];

export default function ExploreScreen() {
  const router = useRouter();
  const {
    feedDesigns,
    selectedCategory,
    setCategory,
    searchQuery,
    setSearch,
    fetchFeed,
    toggleFavorite,
    setSelectedDesign,
    selectedDesign,
  } = useDesignStore();

  const [detailModalVisible, setDetailModalVisible] = useState(false);

  useEffect(() => {
    fetchFeed();
  }, [selectedCategory, searchQuery]);

  const handleCardPress = (design: any) => {
    setSelectedDesign(design);
    setDetailModalVisible(true);
  };

  const handleTryOn = () => {
    setDetailModalVisible(false);
    router.push('/(tabs)/tryon');
  };

  const handleCustomize = () => {
    setDetailModalVisible(false);
    router.push('/design/customize');
  };

  const handleCreateSimilar = () => {
    setDetailModalVisible(false);
    router.push('/(tabs)/create');
  };

  return (
    <View style={styles.container}>
      {/* Search Header */}
      <View style={styles.header}>
        <Text style={styles.screenTitle}>EXPLORE ATELIER</Text>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearch}
            placeholder="Search styles, outfits, colors..."
            placeholderTextColor={Colors.textDim}
          />
        </View>
      </View>

      {/* Category Filter Chips */}
      <View style={styles.chipsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();
            return (
              <TouchableOpacity
                key={cat}
                activeOpacity={0.7}
                style={[styles.chip, isSelected && styles.chipActive]}
                onPress={() => setCategory(cat)}
              >
                <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Grid Gallery */}
      <ScrollView contentContainerStyle={styles.galleryContent} showsVerticalScrollIndicator={false}>
        {feedDesigns.map((item) => (
          <GarmentCard
            key={item.id}
            id={item.id}
            title={item.title}
            imageUrl={item.imageUrl}
            garment={item.configuration.garment}
            fabric={item.configuration.fabric}
            price={item.pricingEstimate}
            isFavorite={item.isFavorite}
            onPress={() => handleCardPress(item)}
            onToggleFavorite={() => toggleFavorite(item.id)}
          />
        ))}
      </ScrollView>

      {/* Design Detail Bottom Modal */}
      <Modal
        visible={detailModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setDetailModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.dragHandle} />
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => setDetailModalVisible(false)}
              >
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>

            {selectedDesign && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Image
                  source={{ uri: assetUri(selectedDesign.imageUrl) }}
                  style={styles.modalImage}
                  resizeMode="cover"
                />

                <View style={styles.modalInfo}>
                  <View style={styles.badgeRow}>
                    <Text style={styles.modalBadge}>✦ AI GENERATED HAUTE COUTURE</Text>
                    <Text style={styles.modalPrice}>${selectedDesign.pricingEstimate || 1450}</Text>
                  </View>

                  <Text style={styles.modalTitle}>{selectedDesign.title}</Text>
                  <Text style={styles.modalDesc}>{selectedDesign.description}</Text>

                  {/* Attributes Spec */}
                  <View style={styles.specsGrid}>
                    <View style={styles.specBox}>
                      <Text style={styles.specLabel}>GARMENT</Text>
                      <Text style={styles.specValue}>{selectedDesign.configuration.garment?.toUpperCase()}</Text>
                    </View>
                    <View style={styles.specBox}>
                      <Text style={styles.specLabel}>FABRIC</Text>
                      <Text style={styles.specValue}>{selectedDesign.configuration.fabric?.toUpperCase()}</Text>
                    </View>
                    <View style={styles.specBox}>
                      <Text style={styles.specLabel}>SILHOUETTE</Text>
                      <Text style={styles.specValue}>{selectedDesign.configuration.fit?.toUpperCase() || 'STRUCTURED'}</Text>
                    </View>
                    <View style={styles.specBox}>
                      <Text style={styles.specLabel}>OCCASION</Text>
                      <Text style={styles.specValue}>{selectedDesign.configuration.occasion?.toUpperCase() || 'GALA'}</Text>
                    </View>
                  </View>

                  {/* Action Buttons */}
                  <View style={styles.modalActions}>
                    <LuxuryButton
                      title="VIRTUAL TRY ON"
                      onPress={handleTryOn}
                      variant="primary"
                      size="md"
                    />
                    <LuxuryButton
                      title="CUSTOMIZE IN STUDIO"
                      onPress={handleCustomize}
                      variant="secondary"
                      size="md"
                    />
                    <View style={styles.secondaryActionRow}>
                      <LuxuryButton
                        title="SAVE LOOK"
                        onPress={() => {
                          toggleFavorite(selectedDesign.id);
                          setDetailModalVisible(false);
                        }}
                        variant="outline"
                        size="sm"
                        style={{ flex: 1 }}
                      />
                      <LuxuryButton
                        title="CREATE SIMILAR"
                        onPress={handleCreateSimilar}
                        variant="outline"
                        size="sm"
                        style={{ flex: 1 }}
                      />
                    </View>
                  </View>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingTop: 54,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  screenTitle: {
    fontFamily: 'serif',
    fontSize: 22,
    letterSpacing: 2,
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 14,
    height: 46,
    gap: 10,
  },
  searchIcon: {
    fontSize: 14,
  },
  searchInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 13,
  },
  chipsContainer: {
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  chipsRow: {
    paddingHorizontal: 20,
    gap: 8,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.goldGlow,
    borderColor: Colors.gold,
  },
  chipText: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  chipTextActive: {
    color: Colors.goldLight,
    fontWeight: '600',
  },
  galleryContent: {
    padding: 20,
    paddingBottom: 60,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  modalHeader: {
    alignItems: 'center',
    paddingVertical: 12,
    position: 'relative',
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.borderLight,
  },
  closeBtn: {
    position: 'absolute',
    right: 20,
    top: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeIcon: {
    color: Colors.textMuted,
    fontSize: 14,
  },
  modalImage: {
    width: '100%',
    height: 420,
  },
  modalInfo: {
    padding: 24,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1,
  },
  modalPrice: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  modalTitle: {
    fontFamily: 'serif',
    fontSize: 22,
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  modalDesc: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 20,
    marginBottom: 20,
  },
  specsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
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
  specValue: {
    fontSize: 12,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  modalActions: {
    gap: 12,
    marginTop: 8,
  },
  secondaryActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
});
