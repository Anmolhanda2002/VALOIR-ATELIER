import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { Colors } from '../../src/theme/colors';
import { HeaderBar } from '../../src/components/HeaderBar';
import { useCartStore } from '../../src/store/cartStore';
import { assetUri } from '../../src/config';

const ORDER_STAGES = [
  { key: 'design_submitted', label: 'Design Submitted' },
  { key: 'design_review', label: 'Design Review' },
  { key: 'production', label: 'Production' },
  { key: 'quality_check', label: 'Quality Check' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
];

export default function OrdersScreen() {
  const { orders } = useCartStore();

  const getStageIndex = (status: string) => {
    return ORDER_STAGES.findIndex((s) => s.key === status);
  };

  return (
    <View style={styles.container}>
      <HeaderBar title="COMMISSION ORDERS" subtitle="BESPOKE PRODUCTION TIMELINE" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {orders.map((order) => {
          const currentStageIdx = getStageIndex(order.status);

          return (
            <View key={order.id} style={styles.orderCard}>
              {/* Order Header */}
              <View style={styles.orderHeader}>
                <View>
                  <Text style={styles.orderNumber}>{order.orderNumber}</Text>
                  <Text style={styles.orderDate}>{new Date(order.createdAt).toLocaleDateString()}</Text>
                </View>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>{order.status.replace('_', ' ').toUpperCase()}</Text>
                </View>
              </View>

              {/* Garment Preview */}
              <View style={styles.previewRow}>
                <Image source={{ uri: assetUri(order.designImageUrl) }} style={styles.previewThumb} resizeMode="cover" />
                <View style={styles.details}>
                  <Text style={styles.designTitle}>{order.designTitle}</Text>
                  <Text style={styles.price}>${order.price} {order.currency}</Text>
                  <Text style={styles.tracking}>Tracking: {order.trackingNumber || 'Pending Atelier Dispatch'}</Text>
                </View>
              </View>

              {/* 6-Stage Timeline */}
              <View style={styles.timelineSection}>
                <Text style={styles.timelineHeader}>PRODUCTION LIFECYCLE</Text>
                <View style={styles.timelineList}>
                  {ORDER_STAGES.map((stg, sIdx) => {
                    const isPassed = sIdx <= currentStageIdx;
                    const isCurrent = sIdx === currentStageIdx;

                    return (
                      <View key={stg.key} style={styles.timelineStep}>
                        <View style={[styles.stepDot, isPassed && styles.stepDotPassed, isCurrent && styles.stepDotCurrent]}>
                          {isPassed ? <Text style={styles.checkText}>✓</Text> : null}
                        </View>
                        <Text style={[styles.stepLabel, isPassed && styles.stepLabelPassed, isCurrent && styles.stepLabelCurrent]}>
                          {stg.label}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            </View>
          );
        })}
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
    gap: 20,
  },
  orderCard: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 20,
    gap: 16,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderNumber: {
    fontFamily: 'serif',
    fontSize: 16,
    color: Colors.goldLight,
    fontWeight: '600',
  },
  orderDate: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  statusBadge: {
    backgroundColor: Colors.goldGlow,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 0.8,
  },
  previewRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
    paddingVertical: 4,
  },
  previewThumb: {
    width: 70,
    height: 94,
    borderRadius: 8,
    backgroundColor: '#111',
  },
  details: {
    flex: 1,
    gap: 4,
  },
  designTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  tracking: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  timelineSection: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 14,
    gap: 10,
  },
  timelineHeader: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.textDim,
    letterSpacing: 1.5,
  },
  timelineList: {
    gap: 12,
    marginTop: 6,
  },
  timelineStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotPassed: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderColor: Colors.success,
  },
  stepDotCurrent: {
    borderColor: Colors.gold,
    backgroundColor: Colors.goldGlow,
  },
  checkText: {
    fontSize: 10,
    color: Colors.success,
    fontWeight: 'bold',
  },
  stepLabel: {
    fontSize: 12,
    color: Colors.textDim,
  },
  stepLabelPassed: {
    color: Colors.textSecondary,
  },
  stepLabelCurrent: {
    color: Colors.goldLight,
    fontWeight: '700',
  },
});
