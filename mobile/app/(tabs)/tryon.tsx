import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { LuxuryButton } from '../../src/components/LuxuryButton';
import { useTryOnStore } from '../../src/store/tryonStore';
import { useDesignStore } from '../../src/store/designStore';
import { assetUri } from '../../src/config';
import { notify, pickImage } from '../../src/services/ui';

export default function TryOnScreen() {
  const router = useRouter();
  const { userPhotoUrl, isUploadingPhoto, uploadPortrait, startVirtualTryOn, setSelectedDesign } = useTryOnStore();
  const { feedDesigns, fetchFeed, selectedDesign } = useDesignStore();
  const [selectedGarmentId, setSelectedGarmentId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    if (feedDesigns.length === 0) fetchFeed();
  }, []);

  // The look chosen on another screen (results, design detail) comes first.
  const garments = useMemo(() => {
    const list = feedDesigns.filter((d) => d.imageUrl);
    if (selectedDesign?.imageUrl && !list.some((d) => d.id === selectedDesign.id)) return [selectedDesign, ...list];
    return list;
  }, [feedDesigns, selectedDesign]);

  useEffect(() => {
    if (selectedDesign?.imageUrl) setSelectedGarmentId(selectedDesign.id);
  }, [selectedDesign?.id]);

  const activeGarment = garments.find((g) => g.id === selectedGarmentId) || garments[0];

  const handlePickPhoto = async (camera: boolean) => {
    const picked = await pickImage({ camera, aspect: [3, 4] });
    if (!picked) return;
    try {
      await uploadPortrait(picked.uri, picked.mimeType);
    } catch (err: any) {
      notify('Upload failed', err?.message);
    }
  };

  const handleStartTryOn = async () => {
    if (!userPhotoUrl) return notify('Add your photo', 'Take or upload a photo of yourself first.');
    if (!activeGarment?.imageUrl) return notify('Choose a look', 'Pick a design to try on.');
    setStarting(true);
    try {
      setSelectedDesign(activeGarment.id, activeGarment.imageUrl, activeGarment.title);
      await startVirtualTryOn();
      router.push('/tryon/processing');
    } catch (err: any) {
      notify('Could not start the try-on', err?.message);
    } finally {
      setStarting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>TRY IT ON</Text>
        <Text style={styles.subtitle}>See how your selected look could look on you.</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Step 1: Your Photo Upload & Pose Guidance */}
        <View style={styles.card}>
          <Text style={styles.stepTitle}>1. YOUR PHOTO</Text>
          <View style={styles.photoContainer}>
            {userPhotoUrl ? (
              <Image source={{ uri: assetUri(userPhotoUrl) }} style={styles.userPhoto} resizeMode="cover" />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Text style={styles.placeholderIcon}>◈</Text>
                <Text style={styles.placeholderText}>Add a front-facing photo of yourself</Text>
              </View>
            )}
            {isUploadingPhoto && (
              <View style={styles.uploading}>
                <ActivityIndicator color={Colors.gold} />
                <Text style={styles.placeholderText}>Uploading…</Text>
              </View>
            )}
            <View style={styles.photoOverlay}>
              <TouchableOpacity activeOpacity={0.8} style={styles.camBtn} disabled={isUploadingPhoto} onPress={() => handlePickPhoto(true)}>
                <Text style={styles.camBtnText}>📷 TAKE PHOTO</Text>
              </TouchableOpacity>
              <TouchableOpacity activeOpacity={0.8} style={styles.camBtn} disabled={isUploadingPhoto} onPress={() => handlePickPhoto(false)}>
                <Text style={styles.camBtnText}>{userPhotoUrl ? '⬆ CHANGE PHOTO' : '⬆ UPLOAD PHOTO'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Camera Guidance Box */}
          <View style={styles.guidanceBox}>
            <Text style={styles.guidanceTitle}>✦ OPTIMAL STUDIO POSE GUIDANCE</Text>
            <View style={styles.guidanceItem}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.guidanceText}>Front-facing pose with arms relaxed at sides</Text>
            </View>
            <View style={styles.guidanceItem}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.guidanceText}>Full or upper body framing with plain neutral background</Text>
            </View>
            <View style={styles.guidanceItem}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.guidanceText}>Even diffuse lighting without harsh shadows</Text>
            </View>
          </View>

          {/* Privacy Notice */}
          <Text style={styles.privacyNotice}>
            🔒 Your photo is stored privately in your account and used only for your try-ons. Delete it any time in Profile &gt; Settings.
          </Text>
        </View>

        {/* Step 2: Choose Outfit to Try On */}
        <View style={styles.card}>
          <Text style={styles.stepTitle}>2. CHOOSE COUTURE OUTFIT</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.garmentScroll}>
            {garments.map((item) => {
              const isSelected = activeGarment?.id === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.8}
                  style={[styles.garmentItem, isSelected && styles.garmentItemSelected]}
                  onPress={() => setSelectedGarmentId(item.id)}
                >
                  <Image source={{ uri: assetUri(item.imageUrl) }} style={styles.garmentThumb} resizeMode="cover" />
                  <Text style={[styles.garmentName, isSelected && styles.garmentNameSelected]} numberOfLines={1}>
                    {item.title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Action Button */}
        <View style={styles.submitArea}>
          <LuxuryButton
            title="TRY ON THIS LOOK"
            onPress={handleStartTryOn}
            loading={starting}
            disabled={!userPhotoUrl || isUploadingPhoto}
            variant="primary"
            size="lg"
          />
          <Text style={styles.creditText}>✦ Requires 3 Virtual Try-On Credits</Text>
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
  header: {
    paddingTop: 54,
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontFamily: 'serif',
    fontSize: 24,
    letterSpacing: 2,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 4,
    letterSpacing: 0.3,
  },
  content: {
    padding: 20,
    paddingBottom: 80,
    gap: 20,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 18,
    gap: 14,
  },
  stepTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: Colors.goldLight,
  },
  photoContainer: {
    width: '100%',
    height: 380,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#111',
  },
  userPhoto: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingBottom: 60,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.goldBorder,
    borderRadius: 12,
  },
  placeholderIcon: {
    fontSize: 34,
    color: Colors.gold,
  },
  placeholderText: {
    fontSize: 12,
    color: Colors.textMuted,
    letterSpacing: 0.5,
  },
  uploading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 10, 11, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  photoOverlay: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    gap: 10,
  },
  camBtn: {
    flex: 1,
    paddingVertical: 12,
    backgroundColor: 'rgba(10, 10, 11, 0.85)',
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  camBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 1,
  },
  guidanceBox: {
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 10,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  guidanceTitle: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1,
    marginBottom: 4,
  },
  guidanceItem: {
    flexDirection: 'row',
    gap: 8,
  },
  bullet: {
    color: Colors.gold,
    fontSize: 12,
  },
  guidanceText: {
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  privacyNotice: {
    fontSize: 10,
    color: Colors.textDim,
    lineHeight: 15,
    fontStyle: 'italic',
  },
  garmentScroll: {
    gap: 12,
    paddingVertical: 4,
  },
  garmentItem: {
    width: 140,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  garmentItemSelected: {
    borderColor: Colors.gold,
    backgroundColor: Colors.goldGlow,
  },
  garmentThumb: {
    width: '100%',
    height: 180,
  },
  garmentName: {
    padding: 8,
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  garmentNameSelected: {
    color: Colors.goldLight,
    fontWeight: '600',
  },
  submitArea: {
    marginTop: 8,
    alignItems: 'center',
    gap: 8,
  },
  creditText: {
    fontSize: 11,
    color: Colors.textDim,
  },
});
