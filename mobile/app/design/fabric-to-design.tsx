import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { HeaderBar } from '../../src/components/HeaderBar';
import { LuxuryButton } from '../../src/components/LuxuryButton';
import { useDesignStore } from '../../src/store/designStore';
import { uploadImage } from '../../src/services/api';
import { notify, pickImage } from '../../src/services/ui';

const GARMENT_OPTIONS = ['Dress', 'Gown', 'Blouse', 'Saree', 'Lehenga', 'Kurta', 'Shirt', 'Jacket', 'Custom'];
const READS = ['Colour', 'Pattern', 'Texture', 'Drape and sheen'];

export default function FabricToDesignScreen() {
  const router = useRouter();
  const { startFabricToDesign, setActiveConfig } = useDesignStore();
  const [preview, setPreview] = useState<string | null>(null);
  const [fabricUrl, setFabricUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [starting, setStarting] = useState(false);
  const [selectedGarment, setSelectedGarment] = useState('Gown');

  const handlePick = async (camera: boolean) => {
    const picked = await pickImage({ camera, aspect: [1, 1] });
    if (!picked) return;
    setPreview(picked.uri);
    setFabricUrl(null);
    setUploading(true);
    try {
      setFabricUrl(await uploadImage(picked.uri, 'fabric', picked.mimeType));
    } catch (err: any) {
      setPreview(null);
      notify('Upload failed', err?.message);
    } finally {
      setUploading(false);
    }
  };

  const handleGenerateLooks = async () => {
    if (!fabricUrl) return;
    const garment = selectedGarment.toLowerCase();
    setStarting(true);
    try {
      setActiveConfig({ garment });
      await startFabricToDesign(fabricUrl, garment);
      router.push('/design/generate');
    } catch (err: any) {
      notify('Could not start the design', err?.message);
    } finally {
      setStarting(false);
    }
  };

  return (
    <View style={styles.container}>
      <HeaderBar title="DESIGN WITH YOUR FABRIC" subtitle="TEXTILE TO ATELIER LOOK" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Fabric swatch upload */}
        <View style={styles.swatchCard}>
          {preview ? (
            <Image source={{ uri: preview }} style={styles.swatchImage} resizeMode="cover" />
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderIcon}>🧵</Text>
              <Text style={styles.placeholderTitle}>Add a fabric swatch</Text>
              <Text style={styles.placeholderText}>A close, well-lit photo of the cloth works best</Text>
            </View>
          )}
          {uploading && (
            <View style={styles.uploading}>
              <ActivityIndicator color={Colors.gold} />
              <Text style={styles.placeholderText}>Uploading…</Text>
            </View>
          )}
          <View style={styles.swatchOverlay}>
            <TouchableOpacity style={styles.uploadBtn} activeOpacity={0.8} disabled={uploading} onPress={() => handlePick(true)}>
              <Text style={styles.uploadBtnText}>📷 TAKE SWATCH PHOTO</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.uploadBtn} activeOpacity={0.8} disabled={uploading} onPress={() => handlePick(false)}>
              <Text style={styles.uploadBtnText}>{preview ? '⬆ CHANGE FABRIC' : '⬆ UPLOAD FABRIC'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* What the AI reads */}
        <View style={styles.analysisCard}>
          <Text style={styles.analysisHeader}>✦ WHAT THE AI READS</Text>
          <Text style={styles.readIntro}>
            When you generate, the AI studies your fabric and designs 4 original looks made from it.
          </Text>
          <View style={styles.readChips}>
            {READS.map((r) => (
              <Text key={r} style={styles.readChip}>{r}</Text>
            ))}
          </View>
        </View>

        {/* Choose What to Create */}
        <View style={styles.garmentSection}>
          <Text style={styles.sectionTitle}>CHOOSE WHAT TO CREATE</Text>
          <View style={styles.garmentGrid}>
            {GARMENT_OPTIONS.map((g) => {
              const isSelected = selectedGarment === g;
              return (
                <TouchableOpacity
                  key={g}
                  activeOpacity={0.7}
                  style={[styles.garmentBtn, isSelected && styles.garmentBtnSelected]}
                  onPress={() => setSelectedGarment(g)}
                >
                  <Text style={[styles.garmentText, isSelected && styles.garmentTextSelected]}>{g}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <LuxuryButton
          title="GENERATE LOOKS"
          onPress={handleGenerateLooks}
          loading={starting}
          disabled={!fabricUrl || uploading}
          variant="primary"
          size="lg"
        />
        <Text style={styles.placeholderText}>✦ Deducts 2 Atelier Generation Credits</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  readIntro: {
    fontSize: 12,
    color: Colors.textMuted,
    lineHeight: 18,
  },
  readChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  readChip: {
    fontSize: 12,
    color: Colors.textPrimary,
    fontWeight: '600',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceElevated,
    overflow: 'hidden',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingBottom: 60,
    paddingHorizontal: 20,
  },
  placeholderIcon: {
    fontSize: 34,
  },
  placeholderTitle: {
    fontSize: 15,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  placeholderText: {
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  uploading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 10, 11, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 20,
    paddingBottom: 60,
    gap: 24,
  },
  swatchCard: {
    width: '100%',
    height: 320,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  swatchImage: {
    width: '100%',
    height: '100%',
  },
  swatchOverlay: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    gap: 10,
  },
  uploadBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(10, 10, 11, 0.85)',
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  uploadBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 1,
  },
  analysisCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 20,
    gap: 12,
  },
  analysisHeader: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  specKey: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  specVal: {
    fontSize: 12,
    color: Colors.textPrimary,
    fontWeight: '500',
    maxWidth: '65%',
    textAlign: 'right',
  },
  garmentSection: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: Colors.textPrimary,
  },
  garmentGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  garmentBtn: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  garmentBtnSelected: {
    backgroundColor: Colors.goldGlow,
    borderColor: Colors.gold,
  },
  garmentText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  garmentTextSelected: {
    color: Colors.goldLight,
    fontWeight: '700',
  },
});
