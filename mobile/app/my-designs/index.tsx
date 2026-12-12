import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { HeaderBar } from '../../src/components/HeaderBar';
import { useDesignStore } from '../../src/store/designStore';
import { assetUri } from '../../src/config';

const TABS = ['ALL', 'SAVED', 'DRAFTS', 'ORDERED'];

export default function MyDesignsScreen() {
  const router = useRouter();
  const { feedDesigns, setSelectedDesign } = useDesignStore();
  const [activeTab, setActiveTab] = useState('ALL');

  const filteredDesigns = feedDesigns;

  const handleOpen = (d: any) => {
    setSelectedDesign(d);
    router.push(`/design/${d.id}` as any);
  };

  const handleCustomize = (d: any) => {
    setSelectedDesign(d);
    router.push('/design/customize');
  };

  const handleTryOn = (d: any) => {
    setSelectedDesign(d);
    router.push('/(tabs)/tryon');
  };

  const handleOrder = (d: any) => {
    setSelectedDesign(d);
    router.push('/commerce/checkout');
  };

  return (
    <View style={styles.container}>
      <HeaderBar title="MY DESIGNS" subtitle="HAUTE COUTURE ARCHIVE" />

      {/* Tabs */}
      <View style={styles.tabContainer}>
        {TABS.map((tab) => {
          const isSelected = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              activeOpacity={0.7}
              style={[styles.tabBtn, isSelected && styles.tabBtnActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, isSelected && styles.tabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.grid}>
          {filteredDesigns.map((d, idx) => (
            <View key={d.id} style={styles.card}>
              <TouchableOpacity activeOpacity={0.85} onPress={() => handleOpen(d)}>
                <Image source={{ uri: assetUri(d.imageUrl) }} style={styles.cardImg} resizeMode="cover" />
                {/* Version Tag */}
                <View style={styles.versionBadge}>
                  <Text style={styles.versionText}>Design v{d.version || (idx % 3 + 1)}</Text>
                </View>
              </TouchableOpacity>

              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle} numberOfLines={1}>{d.title}</Text>
                <Text style={styles.cardMeta}>
                  {d.configuration.garment?.toUpperCase()} · ${d.pricingEstimate || 1450}
                </Text>

                {/* Quick Action Matrix */}
                <View style={styles.actionsRow}>
                  <TouchableOpacity style={styles.actionBtn} onPress={() => handleCustomize(d)}>
                    <Text style={styles.actionText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.actionBtn} onPress={() => handleTryOn(d)}>
                    <Text style={styles.actionText}>Try On</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, styles.orderBtn]} onPress={() => handleOrder(d)}>
                    <Text style={styles.orderBtnText}>Order</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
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
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 8,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabBtnActive: {
    backgroundColor: Colors.goldGlow,
    borderColor: Colors.gold,
  },
  tabText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 1,
  },
  tabTextActive: {
    color: Colors.goldLight,
  },
  content: {
    padding: 20,
    paddingBottom: 60,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  card: {
    width: '48%',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  cardImg: {
    width: '100%',
    height: 220,
  },
  versionBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(10, 10, 11, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  versionText: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.goldLight,
  },
  cardInfo: {
    padding: 12,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  cardMeta: {
    fontSize: 11,
    color: Colors.textMuted,
    marginBottom: 10,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 4,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionText: {
    fontSize: 9,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  orderBtn: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  orderBtnText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#000',
  },
});
