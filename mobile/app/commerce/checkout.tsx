import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { HeaderBar } from '../../src/components/HeaderBar';
import { LuxuryButton } from '../../src/components/LuxuryButton';
import { useDesignStore } from '../../src/store/designStore';
import { useCartStore } from '../../src/store/cartStore';
import { useAuthStore } from '../../src/store/authStore';
import { assetUri } from '../../src/config';

export default function CheckoutScreen() {
  const router = useRouter();
  const { selectedDesign, activeConfig } = useDesignStore();
  const { placeOrder, isLoading } = useCartStore();
  const { user } = useAuthStore();

  const [address, setAddress] = useState('740 Park Avenue, Apt 11B, New York, NY 10021');

  const design = selectedDesign || {
    id: 'dsgn_06_emerald_tryon',
    title: 'Emerald Silk Draped Wrap Gown',
    imageUrl: '/assets/tryon_after.jpg',
    pricingEstimate: 1390,
  };

  const handleConfirmOrder = async () => {
    const order = await placeOrder(design.id, {
      title: design.title,
      imageUrl: design.imageUrl,
      price: design.pricingEstimate || 1450,
      configuration: activeConfig,
      shippingAddress: {
        fullName: user?.name || 'Aria Vance',
        street: address,
      },
    });
    router.replace('/commerce/orders');
  };

  return (
    <View style={styles.container}>
      <HeaderBar title="COMMISSION ORDER" subtitle="BESPOKE COUTURE SUMMARY" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* DESIGN SUMMARY CARD */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>DESIGN SUMMARY</Text>
          <View style={styles.designRow}>
            <Image source={{ uri: assetUri(design.imageUrl) }} style={styles.thumb} resizeMode="cover" />
            <View style={styles.designDetails}>
              <Text style={styles.designTitle}>{design.title}</Text>
              <Text style={styles.spec}>GARMENT: {activeConfig.garment.toUpperCase()}</Text>
              <Text style={styles.spec}>FABRIC: {activeConfig.fabric.toUpperCase()}</Text>
              <Text style={styles.spec}>COLOR: {activeConfig.color}</Text>
              <Text style={styles.spec}>NECK: {activeConfig.neckline?.toUpperCase() || 'V-NECK'}</Text>
            </View>
          </View>
        </View>

        {/* MEASUREMENTS SPEC */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>TAILORING MEASUREMENTS</Text>
          <View style={styles.metricsGrid}>
            <Text style={styles.metric}>Height: {user?.measurements.height || 176} cm</Text>
            <Text style={styles.metric}>Bust: {user?.measurements.bust || 86} cm</Text>
            <Text style={styles.metric}>Waist: {user?.measurements.waist || 66} cm</Text>
            <Text style={styles.metric}>Hip: {user?.measurements.hip || 92} cm</Text>
          </View>
        </View>

        {/* SHIPPING ADDRESS */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>DELIVERY CONCIERGE</Text>
          <TextInput
            style={styles.addressInput}
            value={address}
            onChangeText={setAddress}
            multiline
          />
          <Text style={styles.deliveryEst}>✦ Estimated Delivery: 14 Days (Handcrafted in Paris)</Text>
        </View>

        {/* PRICING BREAKDOWN */}
        <View style={styles.card}>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Atelier Hand-Crafting</Text>
            <Text style={styles.priceVal}>${design.pricingEstimate || 1390}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>White-Glove Insured Delivery</Text>
            <Text style={styles.priceVal}>COMPLIMENTARY</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.priceRow}>
            <Text style={styles.totalLabel}>TOTAL COMMISSION</Text>
            <Text style={styles.totalVal}>${design.pricingEstimate || 1390} USD</Text>
          </View>
        </View>

        <LuxuryButton
          title="ORDER THIS DESIGN"
          onPress={handleConfirmOrder}
          loading={isLoading}
          variant="primary"
          size="lg"
        />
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
    padding: 20,
    paddingBottom: 60,
    gap: 16,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 18,
    gap: 12,
  },
  cardHeading: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: Colors.goldLight,
  },
  designRow: {
    flexDirection: 'row',
    gap: 14,
  },
  thumb: {
    width: 90,
    height: 120,
    borderRadius: 8,
    backgroundColor: '#111',
  },
  designDetails: {
    flex: 1,
    gap: 4,
  },
  designTitle: {
    fontFamily: 'serif',
    fontSize: 16,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  spec: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metric: {
    fontSize: 12,
    color: Colors.textSecondary,
    width: '45%',
  },
  addressInput: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 8,
    padding: 12,
    color: Colors.textPrimary,
    fontSize: 13,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  deliveryEst: {
    fontSize: 11,
    color: Colors.goldLight,
    fontWeight: '500',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  priceVal: {
    fontSize: 12,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 4,
  },
  totalLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    color: Colors.textPrimary,
  },
  totalVal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.goldLight,
  },
});
