import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { HeaderBar } from '../../src/components/HeaderBar';
import { LuxuryButton } from '../../src/components/LuxuryButton';
import { useDesignStore } from '../../src/store/designStore';
import { assetUri } from '../../src/config';
import { uploadImage } from '../../src/services/api';
import { notify, pickImage } from '../../src/services/ui';

const READS = ['Garment type', 'Silhouette', 'Colour', 'Fabric', 'Pattern', 'Occasion'];

export default function ImageToDesignScreen() {
  const router = useRouter();
  const { startImageToDesign } = useDesignStore();
  const [preview, setPreview] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [starting, setStarting] = useState(false);

  const handlePick = async (camera: boolean) => {
    const picked = await pickImage({ camera });
    if (!picked) return;
    setPreview(picked.uri);
    setImageUrl(null);
    setUploading(true);
    try {
      setImageUrl(await uploadImage(picked.uri, 'inspiration', picked.mimeType));
    } catch (err: any) {
      setPreview(null);
      notify('Upload failed', err?.message);
    } finally {
      setUploading(false);
    }
  };

  const handleGenerateSimilar = async () => {
    if (!imageUrl) return;
    setStarting(true);
    try {
      await startImageToDesign(imageUrl);
      router.push('/design/generate');
    } catch (err: any) {
      notify('Could not start the design', err?.message);
    } finally {
      setStarting(false);
    }
  };

  return (
    <View style={styles.container}>
      <HeaderBar title="INSPIRATION TO DESIGN" subtitle="FROM A PHOTO TO AN ORIGINAL LOOK" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Upload / preview */}
        <View style={styles.previewCard}>
          {preview ? (
            <Image source={{ uri: preview.startsWith('/') ? assetUri(preview) : preview }} style={styles.previewImage} resizeMode="cover" />
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderIcon}>📷</Text>
              <Text style={styles.placeholderTitle}>Add an inspiration photo</Text>
              <Text style={styles.placeholderText}>A runway look, a street photo or a sketch</Text>
            </View>
          )}
          {uploading && (
            <View style={styles.uploading}>
              <ActivityIndicator color={Colors.gold} />
              <Text style={styles.placeholderText}>Uploading…</Text>
            </View>
          )}
          <View style={styles.uploadOverlay}>
            <TouchableOpacity style={styles.uploadBtn} activeOpacity={0.8} disabled={uploading} onPress={() => handlePick(true)}>
              <Text style={styles.uploadBtnText}>📷 TAKE PHOTO</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.uploadBtn} activeOpacity={0.8} disabled={uploading} onPress={() => handlePick(false)}>
              <Text style={styles.uploadBtnText}>{preview ? '⬆ CHANGE PHOTO' : '⬆ UPLOAD INSPIRATION'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* What happens next */}
        <View style={styles.analysisSection}>
          <View style={styles.analysisHeader}>
            <Text style={styles.analysisTag}>✦ WHAT THE AI READS</Text>
          </View>
          <Text style={styles.disclaimerText}>
            When you generate, the AI studies your photo and designs 4 original looks inspired by it.
          </Text>
          <View style={styles.analysisGrid}>
            {READS.map((r) => (
              <View key={r} style={styles.attributeItem}>
                <Text style={styles.attrVal}>{r}</Text>
              </View>
            ))}
          </View>

          <View style={styles.disclaimerBox}>
            <Text style={styles.disclaimerTitle}>✦ ORIGINALITY NOTICE</Text>
            <Text style={styles.disclaimerText}>
              The output will be an original AI-generated haute couture design inspired by this silhouette and aesthetic. It is not an exact reproduction or counterfeit copy of any proprietary garment.
            </Text>
          </View>

          <LuxuryButton
            title="GENERATE SIMILAR STYLE"
            onPress={handleGenerateSimilar}
            loading={starting}
            disabled={!imageUrl || uploading}
            variant="primary"
            size="lg"
          />
          <Text style={styles.creditsNote}>✦ Deducts 2 Atelier Generation Credits</Text>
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
  content: {
    padding: 20,
    paddingBottom: 60,
    gap: 24,
  },
  previewCard: {
    width: '100%',
    height: 380,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingBottom: 60,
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
  },
  uploading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 10, 11, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  creditsNote: {
    fontSize: 11,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  uploadOverlay: {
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
  analysisSection: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 20,
    gap: 16,
  },
  analysisHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  analysisTag: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1,
  },
  confidenceText: {
    fontSize: 11,
    color: Colors.success,
    fontWeight: '600',
  },
  analysisGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  attributeItem: {
    width: '48%',
    backgroundColor: Colors.surfaceElevated,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  attrLabel: {
    fontSize: 9,
    color: Colors.textDim,
    letterSpacing: 1,
    fontWeight: '700',
    marginBottom: 4,
  },
  attrVal: {
    fontSize: 12,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  disclaimerBox: {
    backgroundColor: 'rgba(212, 175, 55, 0.08)',
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    borderRadius: 8,
    padding: 12,
    gap: 4,
  },
  disclaimerTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1,
  },
  disclaimerText: {
    fontSize: 11,
    color: Colors.textMuted,
    lineHeight: 16,
  },
});
