import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { LuxuryButton } from '../../src/components/LuxuryButton';
import { useDesignStore } from '../../src/store/designStore';

const OCCASIONS = ['Wedding', 'Party', 'Casual', 'Office', 'Vacation', 'Festival'];
const STYLES = ['Minimal', 'Elegant', 'Traditional', 'Luxury', 'Modern', 'Streetwear'];
const GARMENTS = ['Gown', 'Dress', 'Saree', 'Lehenga', 'Blouse', 'Jacket', 'Trousers'];
const FABRICS = ['Silk', 'Satin', 'Velvet', 'Linen', 'Cotton', 'Chiffon', 'Organza'];

export default function CreateScreen() {
  const router = useRouter();
  const { activeConfig, setActiveConfig, startTextGeneration } = useDesignStore();
  const [prompt, setPrompt] = useState(activeConfig.prompt || '');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setActiveConfig({ prompt });
    setLoading(true);
    await startTextGeneration(prompt);
    setLoading(false);
    router.push('/design/generate');
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>CREATE WITH AI</Text>
        <Text style={styles.subtitle}>Haute Couture Generative Studio</Text>
      </View>

      {/* Alternative Creation Modes Bar */}
      <View style={styles.modesBar}>
        <TouchableOpacity
          style={[styles.modeBtn, styles.modeBtnActive]}
          activeOpacity={0.8}
        >
          <Text style={[styles.modeBtnText, styles.modeBtnTextActive]}>✦ TEXT PROMPT</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.modeBtn}
          activeOpacity={0.8}
          onPress={() => router.push('/design/image-to-design')}
        >
          <Text style={styles.modeBtnText}>📷 INSPIRATION PHOTO</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.modeBtn}
          activeOpacity={0.8}
          onPress={() => router.push('/design/fabric-to-design')}
        >
          <Text style={styles.modeBtnText}>🧵 YOUR FABRIC</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Prompt Input Box */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>WHAT DO YOU WANT TO WEAR?</Text>
          <TextInput
            style={styles.promptInput}
            value={prompt}
            onChangeText={setPrompt}
            multiline
            numberOfLines={4}
            placeholder="Describe your dream outfit... e.g. Architectural midnight velvet gown with asymmetric structured shoulder and subtle gold embroidery"
            placeholderTextColor={Colors.textDim}
          />
        </View>

        {/* OCCASION SELECTOR */}
        <View style={styles.selectorSection}>
          <Text style={styles.selectorLabel}>OCCASION</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {OCCASIONS.map((occ) => {
              const isSelected = (activeConfig.occasion || '').toLowerCase() === occ.toLowerCase();
              return (
                <TouchableOpacity
                  key={occ}
                  activeOpacity={0.7}
                  style={[styles.chip, isSelected && styles.chipActive]}
                  onPress={() => setActiveConfig({ occasion: occ.toLowerCase() })}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>{occ}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* STYLE SELECTOR */}
        <View style={styles.selectorSection}>
          <Text style={styles.selectorLabel}>STYLE AESTHETIC</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {STYLES.map((st) => {
              const isSelected = (activeConfig.style || '').toLowerCase() === st.toLowerCase();
              return (
                <TouchableOpacity
                  key={st}
                  activeOpacity={0.7}
                  style={[styles.chip, isSelected && styles.chipActive]}
                  onPress={() => setActiveConfig({ style: st.toLowerCase() })}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>{st}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* GARMENT SELECTOR */}
        <View style={styles.selectorSection}>
          <Text style={styles.selectorLabel}>GARMENT TYPE</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {GARMENTS.map((g) => {
              const isSelected = (activeConfig.garment || '').toLowerCase() === g.toLowerCase();
              return (
                <TouchableOpacity
                  key={g}
                  activeOpacity={0.7}
                  style={[styles.chip, isSelected && styles.chipActive]}
                  onPress={() => setActiveConfig({ garment: g.toLowerCase() })}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>{g}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* FABRIC SELECTOR */}
        <View style={styles.selectorSection}>
          <Text style={styles.selectorLabel}>PREFERRED MATERIAL</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {FABRICS.map((f) => {
              const isSelected = (activeConfig.fabric || '').toLowerCase() === f.toLowerCase();
              return (
                <TouchableOpacity
                  key={f}
                  activeOpacity={0.7}
                  style={[styles.chip, isSelected && styles.chipActive]}
                  onPress={() => setActiveConfig({ fabric: f.toLowerCase() })}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>{f}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* COLOR PALETTE */}
        <View style={styles.selectorSection}>
          <Text style={styles.selectorLabel}>COLOR TONE</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {Colors.couturePalettes.map((swatch) => {
              const isSelected = activeConfig.color.toLowerCase() === swatch.hex.toLowerCase();
              return (
                <TouchableOpacity
                  key={swatch.hex}
                  activeOpacity={0.8}
                  style={[styles.swatchBtn, isSelected && styles.swatchBtnActive]}
                  onPress={() => setActiveConfig({ color: swatch.hex })}
                >
                  <View style={[styles.swatchColor, { backgroundColor: swatch.hex }]} />
                  <Text style={[styles.swatchText, isSelected && styles.swatchTextActive]}>
                    {swatch.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* GENERATE DESIGN BUTTON */}
        <View style={styles.submitArea}>
          <LuxuryButton
            title="GENERATE DESIGN"
            onPress={handleGenerate}
            loading={loading}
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
  header: {
    paddingTop: 54,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  title: {
    fontFamily: 'serif',
    fontSize: 24,
    letterSpacing: 2,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 11,
    color: Colors.goldLight,
    letterSpacing: 1,
    marginTop: 2,
  },
  modesBar: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 8,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modeBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  modeBtnActive: {
    backgroundColor: Colors.goldGlow,
    borderColor: Colors.gold,
  },
  modeBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 0.8,
  },
  modeBtnTextActive: {
    color: Colors.goldLight,
  },
  content: {
    padding: 20,
    paddingBottom: 80,
    gap: 24,
  },
  inputSection: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: Colors.textPrimary,
  },
  promptInput: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    color: Colors.textPrimary,
    fontSize: 14,
    lineHeight: 22,
    textAlignVertical: 'top',
    minHeight: 110,
  },
  selectorSection: {
    gap: 10,
  },
  selectorLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: Colors.textMuted,
  },
  chipRow: {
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
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  chipTextActive: {
    color: Colors.goldLight,
    fontWeight: '600',
  },
  swatchBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  swatchBtnActive: {
    borderColor: Colors.gold,
    backgroundColor: Colors.goldGlow,
  },
  swatchColor: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  swatchText: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  swatchTextActive: {
    color: Colors.goldLight,
    fontWeight: '600',
  },
  submitArea: {
    marginTop: 12,
    alignItems: 'center',
    gap: 10,
  },
  creditsNote: {
    fontSize: 11,
    color: Colors.textDim,
    letterSpacing: 0.5,
  },
});
