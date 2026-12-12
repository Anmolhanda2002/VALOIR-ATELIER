import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity } from 'react-native';
import { Colors } from '../../src/theme/colors';
import { HeaderBar } from '../../src/components/HeaderBar';
import { LuxuryButton } from '../../src/components/LuxuryButton';
import { useAuthStore } from '../../src/store/authStore';
import { assetUri } from '../../src/config';

const ROTATION_VIEWS = ['FRONT', 'SIDE (45°)', 'PROFILE (90°)', 'BACK'];
const SKIN_TONES = ['#F8D9C0', '#ECC09B', '#D09B6C', '#A16A44', '#603B23'];
const HAIR_STYLES = ['Sleek Bob', 'High Chignon', 'Natural Curls', 'Long Waves'];

export default function AvatarVisualizerScreen() {
  const { user } = useAuthStore();
  const [activeRotation, setActiveRotation] = useState('FRONT');
  const [skinTone, setSkinTone] = useState('#ECC09B');
  const [hairStyle, setHairStyle] = useState('High Chignon');
  const [zoomLevel, setZoomLevel] = useState(1);

  return (
    <View style={styles.container}>
      <HeaderBar title="3D BODY AVATAR" subtitle="DIGITAL TWIN VISUALIZATION" />

      {/* 3D Visualizer Canvas Preview */}
      <View style={styles.canvasArea}>
        <Image
          source={{ uri: assetUri('/assets/tryon_before.jpg') }}
          style={[styles.avatarImage, { transform: [{ scale: zoomLevel }] }]}
          resizeMode="contain"
        />

        {/* View Angle Pill */}
        <View style={styles.anglePill}>
          <Text style={styles.angleText}>{activeRotation} VIEW</Text>
        </View>

        {/* Zoom Controls */}
        <View style={styles.zoomControls}>
          <TouchableOpacity
            style={styles.zoomBtn}
            onPress={() => setZoomLevel((z) => Math.min(1.4, z + 0.1))}
          >
            <Text style={styles.zoomBtnText}>+</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.zoomBtn}
            onPress={() => setZoomLevel((z) => Math.max(0.8, z - 0.1))}
          >
            <Text style={styles.zoomBtnText}>-</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 360 Rotation Bar */}
      <View style={styles.rotationBar}>
        {ROTATION_VIEWS.map((r) => {
          const isSelected = activeRotation === r;
          return (
            <TouchableOpacity
              key={r}
              activeOpacity={0.7}
              style={[styles.rotBtn, isSelected && styles.rotBtnActive]}
              onPress={() => setActiveRotation(r)}
            >
              <Text style={[styles.rotText, isSelected && styles.rotTextActive]}>{r}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Controls Form */}
      <ScrollView contentContainerStyle={styles.controlsContent} showsVerticalScrollIndicator={false}>
        {/* Skin Tone Selector */}
        <View style={styles.controlGroup}>
          <Text style={styles.controlLabel}>SKIN TONE</Text>
          <View style={styles.toneRow}>
            {SKIN_TONES.map((tone) => {
              const isSelected = skinTone === tone;
              return (
                <TouchableOpacity
                  key={tone}
                  activeOpacity={0.8}
                  style={[styles.toneCircle, isSelected && styles.toneCircleSelected, { backgroundColor: tone }]}
                  onPress={() => setSkinTone(tone)}
                />
              );
            })}
          </View>
        </View>

        {/* Hair Styling */}
        <View style={styles.controlGroup}>
          <Text style={styles.controlLabel}>HAIR ARCHITECTURE</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hairRow}>
            {HAIR_STYLES.map((style) => {
              const isSelected = hairStyle === style;
              return (
                <TouchableOpacity
                  key={style}
                  activeOpacity={0.7}
                  style={[styles.hairChip, isSelected && styles.hairChipSelected]}
                  onPress={() => setHairStyle(style)}
                >
                  <Text style={[styles.hairText, isSelected && styles.hairTextSelected]}>{style}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Proportions Readout */}
        <View style={styles.proportionsBox}>
          <Text style={styles.propTitle}>SYNCED BODY METRICS</Text>
          <View style={styles.propGrid}>
            <Text style={styles.propItem}>HEIGHT: {user?.measurements.height || 176} cm</Text>
            <Text style={styles.propItem}>BUST: {user?.measurements.bust || 86} cm</Text>
            <Text style={styles.propItem}>WAIST: {user?.measurements.waist || 66} cm</Text>
            <Text style={styles.propItem}>HIP: {user?.measurements.hip || 92} cm</Text>
          </View>
        </View>

        {/* Mandatory Fit Disclaimer */}
        <Text style={styles.disclaimerText}>
          ✦ The 3D avatar is designed for aesthetic visualization of silhouette and proportions. It does not represent exact physical tailored fit.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  canvasArea: {
    height: 380,
    backgroundColor: '#0F0F12',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  anglePill: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(10, 10, 11, 0.75)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  angleText: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1,
  },
  zoomControls: {
    position: 'absolute',
    right: 16,
    top: 16,
    gap: 8,
  },
  zoomBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(10, 10, 11, 0.75)',
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomBtnText: {
    fontSize: 16,
    color: Colors.textPrimary,
    fontWeight: 'bold',
  },
  rotationBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 6,
  },
  rotBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  rotBtnActive: {
    backgroundColor: Colors.goldGlow,
    borderColor: Colors.gold,
  },
  rotText: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.textMuted,
  },
  rotTextActive: {
    color: Colors.goldLight,
  },
  controlsContent: {
    padding: 20,
    gap: 20,
    paddingBottom: 40,
  },
  controlGroup: {
    gap: 10,
  },
  controlLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: Colors.textMuted,
  },
  toneRow: {
    flexDirection: 'row',
    gap: 16,
  },
  toneCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  toneCircleSelected: {
    borderColor: Colors.gold,
    transform: [{ scale: 1.1 }],
  },
  hairRow: {
    gap: 10,
  },
  hairChip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  hairChipSelected: {
    backgroundColor: Colors.goldGlow,
    borderColor: Colors.gold,
  },
  hairText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  hairTextSelected: {
    color: Colors.goldLight,
    fontWeight: '600',
  },
  proportionsBox: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 8,
  },
  propTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1,
  },
  propGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  propItem: {
    fontSize: 11,
    color: Colors.textPrimary,
    fontWeight: '500',
    width: '45%',
  },
  disclaimerText: {
    fontSize: 11,
    color: Colors.textDim,
    lineHeight: 16,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});
