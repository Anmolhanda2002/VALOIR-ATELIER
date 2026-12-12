import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { HeaderBar } from '../../src/components/HeaderBar';
import { LuxuryButton } from '../../src/components/LuxuryButton';
import { useWardrobeStore, WardrobeCategory } from '../../src/store/wardrobeStore';
import { notify, pickImage, PickedImage } from '../../src/services/ui';
import { assetUri } from '../../src/config';

const CATEGORIES = ['ALL', 'TOPS', 'BOTTOMS', 'DRESSES', 'OUTERWEAR', 'SHOES', 'ACCESSORIES'];
const ITEM_CATEGORIES: WardrobeCategory[] = ['tops', 'bottoms', 'dresses', 'outerwear', 'shoes', 'accessories'];

export default function WardrobeScreen() {
  const router = useRouter();
  const { items, fetchWardrobe, addItem, createOutfitFromWardrobe, generatedOutfits, isLoading } = useWardrobeStore();
  const [activeCat, setActiveCat] = useState('ALL');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  // New piece being added: photo picked, waiting for a name and category.
  const [draft, setDraft] = useState<PickedImage | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftCategory, setDraftCategory] = useState<WardrobeCategory>('tops');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchWardrobe();
  }, []);

  const handleAddPhoto = async (camera: boolean) => {
    const picked = await pickImage({ camera, aspect: [3, 4] });
    if (!picked) return;
    setDraft(picked);
    setDraftName('');
  };

  const handleSaveItem = async () => {
    if (!draft) return;
    if (!draftName.trim()) return notify('Name this piece', 'For example "Ivory silk blouse".');
    setSaving(true);
    try {
      await addItem({ name: draftName.trim(), category: draftCategory, localUri: draft.uri, mimeType: draft.mimeType });
      setDraft(null);
    } catch (err: any) {
      notify('Could not add this piece', err?.message);
    } finally {
      setSaving(false);
    }
  };

  const filteredItems = activeCat === 'ALL'
    ? items
    : items.filter((i) => i.category.toLowerCase() === activeCat.toLowerCase());

  const handleGenerateOutfit = async () => {
    try {
      await createOutfitFromWardrobe(selectedItemId || undefined);
    } catch (err: any) {
      notify('Could not compose outfits', err?.message);
    }
  };

  return (
    <View style={styles.container}>
      <HeaderBar
        title="MY WARDROBE"
        subtitle="DIGITAL ATELIER CLOSET"
        rightAction={
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => handleAddPhoto(false)}
          >
            <Text style={styles.addBtnText}>+ ADD</Text>
          </TouchableOpacity>
        }
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Add a piece */}
        {draft ? (
          <View style={styles.addCard}>
            <Image source={{ uri: draft.uri }} style={styles.addImg} resizeMode="cover" />
            <View style={styles.addForm}>
              <Text style={styles.addLabel}>NAME</Text>
              <TextInput
                style={styles.addInput}
                value={draftName}
                onChangeText={setDraftName}
                placeholder="e.g. Ivory silk blouse"
                placeholderTextColor={Colors.textDim}
                maxLength={80}
              />
              <Text style={styles.addLabel}>CATEGORY</Text>
              <View style={styles.addCats}>
                {ITEM_CATEGORIES.map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.catChip, draftCategory === c && styles.catChipActive]}
                    onPress={() => setDraftCategory(c)}
                  >
                    <Text style={[styles.catText, draftCategory === c && styles.catTextActive]}>{c.toUpperCase()}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.addActions}>
                <LuxuryButton title="SAVE PIECE" onPress={handleSaveItem} loading={saving} variant="primary" size="sm" style={{ flex: 1 }} />
                <LuxuryButton title="CANCEL" onPress={() => setDraft(null)} variant="outline" size="sm" style={{ flex: 1 }} />
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.addRow}>
            <TouchableOpacity style={styles.addPhotoBtn} onPress={() => handleAddPhoto(true)}>
              <Text style={styles.addPhotoText}>📷 PHOTOGRAPH A PIECE</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.addPhotoBtn} onPress={() => handleAddPhoto(false)}>
              <Text style={styles.addPhotoText}>⬆ UPLOAD A PHOTO</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Category Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
          {CATEGORIES.map((cat) => {
            const isSelected = activeCat === cat;
            return (
              <TouchableOpacity
                key={cat}
                activeOpacity={0.7}
                style={[styles.catChip, isSelected && styles.catChipActive]}
                onPress={() => setActiveCat(cat)}
              >
                <Text style={[styles.catText, isSelected && styles.catTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* AI Action Banner */}
        <View style={styles.aiBanner}>
          <View>
            <Text style={styles.aiBannerTag}>✦ AI OUTFIT CURATOR</Text>
            <Text style={styles.aiBannerTitle}>CREATE OUTFIT FROM MY WARDROBE</Text>
            <Text style={styles.aiBannerDesc}>
              {selectedItemId
                ? 'Synthesizing looks tailored around your selected piece.'
                : 'Select any item or tap below to synthesize 3 coordinated luxury ensembles.'}
            </Text>
          </View>
          <LuxuryButton
            title="COMPOSE 3 LOOKS"
            onPress={handleGenerateOutfit}
            loading={isLoading}
            variant="primary"
            size="md"
          />
        </View>

        {/* Generated Outfits Section */}
        {generatedOutfits.length > 0 && (
          <View style={styles.outfitsSection}>
            <Text style={styles.sectionTitle}>CURATED ENSEMBLES</Text>
            <View style={styles.outfitGrid}>
              {generatedOutfits.map((outfit) => (
                <View key={outfit.id} style={styles.outfitCard}>
                  <Image source={{ uri: assetUri(outfit.imageUrl) }} style={styles.outfitImg} resizeMode="cover" />
                  <View style={styles.outfitInfo}>
                    <Text style={styles.outfitTitle}>{outfit.title}</Text>
                    <Text style={styles.outfitDesc}>{outfit.description}</Text>
                    <TouchableOpacity
                      style={styles.tryonLink}
                      onPress={() => router.push('/(tabs)/tryon')}
                    >
                      <Text style={styles.tryonLinkText}>TRY ON ENSEMBLE →</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Wardrobe Items Grid */}
        <Text style={styles.sectionTitle}>MY PIECES ({filteredItems.length})</Text>
        <View style={styles.itemsGrid}>
          {filteredItems.map((item) => {
            const isSelected = selectedItemId === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.8}
                style={[styles.itemCard, isSelected && styles.itemCardSelected]}
                onPress={() => setSelectedItemId(isSelected ? null : item.id)}
              >
                <Image source={{ uri: assetUri(item.imageUrl) }} style={styles.itemImg} resizeMode="cover" />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.itemMeta}>{item.category.toUpperCase()}{item.fabric ? ` · ${item.fabric.toUpperCase()}` : ''}</Text>
                </View>
                {isSelected && (
                  <View style={styles.selectedBadge}>
                    <Text style={styles.selectedCheck}>✓ SELECTED</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  addRow: {
    flexDirection: 'row',
    gap: 10,
  },
  addPhotoBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.goldBorder,
    alignItems: 'center',
  },
  addPhotoText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    color: Colors.goldLight,
  },
  addCard: {
    flexDirection: 'row',
    gap: 14,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    backgroundColor: Colors.surface,
  },
  addImg: {
    width: 96,
    height: 128,
    borderRadius: 8,
  },
  addForm: {
    flex: 1,
    gap: 8,
  },
  addLabel: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    color: Colors.textDim,
  },
  addInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: Colors.textPrimary,
    backgroundColor: Colors.surfaceElevated,
    fontSize: 13,
  },
  addCats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  addActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  addBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: Colors.gold,
  },
  addBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#000',
    letterSpacing: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 60,
    gap: 20,
  },
  catScroll: {
    gap: 8,
  },
  catChip: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catChipActive: {
    backgroundColor: Colors.goldGlow,
    borderColor: Colors.gold,
  },
  catText: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '600',
  },
  catTextActive: {
    color: Colors.goldLight,
  },
  aiBanner: {
    backgroundColor: '#151518',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    padding: 20,
    gap: 16,
  },
  aiBannerTag: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  aiBannerTitle: {
    fontFamily: 'serif',
    fontSize: 18,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  aiBannerDesc: {
    fontSize: 12,
    color: Colors.textMuted,
    lineHeight: 18,
  },
  sectionTitle: {
    fontFamily: 'serif',
    fontSize: 16,
    letterSpacing: 1.5,
    color: Colors.textPrimary,
  },
  outfitsSection: {
    gap: 14,
  },
  outfitGrid: {
    gap: 14,
  },
  outfitCard: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  outfitImg: {
    width: '100%',
    height: 220,
  },
  outfitInfo: {
    padding: 16,
  },
  outfitTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  outfitDesc: {
    fontSize: 12,
    color: Colors.textMuted,
    lineHeight: 18,
    marginBottom: 10,
  },
  tryonLink: {
    alignSelf: 'flex-start',
  },
  tryonLinkText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1,
  },
  itemsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  itemCard: {
    width: '48%',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    position: 'relative',
  },
  itemCardSelected: {
    borderColor: Colors.gold,
  },
  itemImg: {
    width: '100%',
    height: 180,
  },
  itemInfo: {
    padding: 10,
  },
  itemName: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  itemMeta: {
    fontSize: 10,
    color: Colors.textMuted,
  },
  selectedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: Colors.gold,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  selectedCheck: {
    fontSize: 8,
    fontWeight: 'bold',
    color: '#000',
  },
});
