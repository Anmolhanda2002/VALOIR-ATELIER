import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { Colors } from '../theme/colors';
import { FashionConfig } from '../store/designStore';

/**
 * Allowed values for every customization option. These mirror backend/src/services/ai/options.ts
 * exactly: the server rejects anything else. Labels are for display only; the value is what is sent.
 */
export type Option = { label: string; value: string };

export const GARMENT_OPTIONS: Option[] = [
  { label: 'Gown', value: 'gown' },
  { label: 'Dress', value: 'dress' },
  { label: 'Saree', value: 'saree' },
  { label: 'Lehenga', value: 'lehenga' },
  { label: 'Blouse', value: 'blouse' },
  { label: 'Shirt', value: 'shirt' },
  { label: 'Jacket', value: 'jacket' },
  { label: 'Trousers', value: 'trousers' },
  { label: 'Kurta', value: 'kurta' },
  { label: 'Custom', value: 'custom' },
];
export const OCCASION_OPTIONS: Option[] = [
  { label: 'Wedding', value: 'wedding' },
  { label: 'Party', value: 'party' },
  { label: 'Casual', value: 'casual' },
  { label: 'Office', value: 'office' },
  { label: 'Vacation', value: 'vacation' },
  { label: 'Festival', value: 'festival' },
];
export const STYLE_OPTIONS: Option[] = [
  { label: 'Minimal', value: 'minimal' },
  { label: 'Elegant', value: 'elegant' },
  { label: 'Traditional', value: 'traditional' },
  { label: 'Luxury', value: 'luxury' },
  { label: 'Modern', value: 'modern' },
  { label: 'Streetwear', value: 'streetwear' },
];
export const NECKLINE_OPTIONS: Option[] = [
  { label: 'V-Neck', value: 'v_neck' },
  { label: 'Round', value: 'round' },
  { label: 'Square', value: 'square' },
  { label: 'Sweetheart', value: 'sweetheart' },
  { label: 'Boat Neck', value: 'boat' },
  { label: 'High Neck', value: 'high_neck' },
];
export const SLEEVE_OPTIONS: Option[] = [
  { label: 'Sleeveless', value: 'sleeveless' },
  { label: 'Short', value: 'short' },
  { label: 'Half', value: 'half' },
  { label: 'Three Quarter', value: 'three_quarter' },
  { label: 'Full Length', value: 'full' },
  { label: 'Puff', value: 'puff' },
  { label: 'Bell', value: 'bell' },
];
export const LENGTH_OPTIONS: Option[] = [
  { label: 'Mini', value: 'mini' },
  { label: 'Midi', value: 'midi' },
  { label: 'Maxi', value: 'maxi' },
  { label: 'Floor Length', value: 'floor' },
];
export const FIT_OPTIONS: Option[] = [
  { label: 'Relaxed', value: 'relaxed' },
  { label: 'Regular', value: 'regular' },
  { label: 'Fitted', value: 'fitted' },
  { label: 'Bodycon', value: 'bodycon' },
];
export const FABRIC_OPTIONS: Option[] = [
  { label: 'Silk', value: 'silk' },
  { label: 'Satin', value: 'satin' },
  { label: 'Velvet', value: 'velvet' },
  { label: 'Linen', value: 'linen' },
  { label: 'Cotton', value: 'cotton' },
  { label: 'Chiffon', value: 'chiffon' },
  { label: 'Organza', value: 'organza' },
  { label: 'Denim', value: 'denim' },
];
export const PATTERN_OPTIONS: Option[] = [
  { label: 'Plain', value: 'plain' },
  { label: 'Floral', value: 'floral' },
  { label: 'Geometric', value: 'geometric' },
  { label: 'Embroidery', value: 'embroidery' },
  { label: 'Print', value: 'print' },
  { label: 'Custom', value: 'custom' },
];

/** Suggested free-text details (the server accepts up to 8 strings of at most 60 characters). */
export const DETAIL_SUGGESTIONS = [
  'Architectural lapel',
  'High side slit',
  'Matching silk sash',
  'Cape shoulder',
  'Micro-pleating',
  'Hand-beaded bodice',
  'Open back',
  'Structured shoulders',
];
export const MAX_DETAILS = 8;
export const MAX_DETAIL_LENGTH = 60;

const HEX_RE = /^#[0-9a-f]{6}$/i;
export const isHexColor = (v: string) => HEX_RE.test(v);

const ALL_OPTIONS: Option[] = [
  ...GARMENT_OPTIONS,
  ...OCCASION_OPTIONS,
  ...STYLE_OPTIONS,
  ...NECKLINE_OPTIONS,
  ...SLEEVE_OPTIONS,
  ...LENGTH_OPTIONS,
  ...FIT_OPTIONS,
  ...FABRIC_OPTIONS,
  ...PATTERN_OPTIONS,
];

/** Display label for an enum value ("v_neck" → "V-Neck"); unknown values are prettified. */
export function optionLabel(value?: string | null): string {
  if (!value) return '';
  const found = ALL_OPTIONS.find((o) => o.value === value.toLowerCase());
  if (found) return found.label;
  return value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Display name for a colour hex: palette name when known, otherwise the hex code. */
export function colorLabel(hex?: string | null): string {
  if (!hex) return '';
  const p = Colors.couturePalettes.find((s) => s.hex.toLowerCase() === hex.toLowerCase());
  return p ? p.name : hex.toUpperCase();
}

interface Props {
  config: FashionConfig;
  onChange: (updates: Partial<FashionConfig>) => void;
}

type TabKey = 'GARMENT' | 'NECK' | 'SLEEVES' | 'LENGTH' | 'FIT' | 'FABRIC' | 'COLOR' | 'PATTERN' | 'STYLE' | 'DETAILS';

const TABS: TabKey[] = ['GARMENT', 'NECK', 'SLEEVES', 'LENGTH', 'FIT', 'FABRIC', 'COLOR', 'PATTERN', 'STYLE', 'DETAILS'];

const TAB_FIELD: Record<Exclude<TabKey, 'COLOR' | 'DETAILS'>, { field: keyof FashionConfig; options: Option[] }> = {
  GARMENT: { field: 'garment', options: GARMENT_OPTIONS },
  NECK: { field: 'neckline', options: NECKLINE_OPTIONS },
  SLEEVES: { field: 'sleeves', options: SLEEVE_OPTIONS },
  LENGTH: { field: 'length', options: LENGTH_OPTIONS },
  FIT: { field: 'fit', options: FIT_OPTIONS },
  FABRIC: { field: 'fabric', options: FABRIC_OPTIONS },
  PATTERN: { field: 'pattern', options: PATTERN_OPTIONS },
  STYLE: { field: 'style', options: STYLE_OPTIONS },
};

export const CustomizationTabs: React.FC<Props> = ({ config, onChange }) => {
  const [activeTab, setActiveTab] = useState<TabKey>('GARMENT');
  const [hexInput, setHexInput] = useState('');
  const [detailInput, setDetailInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);

  const details = config.details || [];

  const toggleDetail = (d: string) => {
    setInputError(null);
    if (details.includes(d)) {
      onChange({ details: details.filter((x) => x !== d) });
    } else if (details.length >= MAX_DETAILS) {
      setInputError(`You can add up to ${MAX_DETAILS} details.`);
    } else {
      onChange({ details: [...details, d] });
    }
  };

  const addCustomDetail = () => {
    const d = detailInput.trim();
    if (!d) return;
    if (d.length > MAX_DETAIL_LENGTH) {
      setInputError(`Keep each detail under ${MAX_DETAIL_LENGTH} characters.`);
      return;
    }
    if (details.some((x) => x.toLowerCase() === d.toLowerCase())) {
      setDetailInput('');
      return;
    }
    if (details.length >= MAX_DETAILS) {
      setInputError(`You can add up to ${MAX_DETAILS} details.`);
      return;
    }
    onChange({ details: [...details, d] });
    setDetailInput('');
    setInputError(null);
  };

  const applyHex = () => {
    let v = hexInput.trim();
    if (v && !v.startsWith('#')) v = `#${v}`;
    if (!isHexColor(v)) {
      setInputError('Enter a colour as a 6-digit hex code, e.g. #7F1D1D.');
      return;
    }
    setInputError(null);
    onChange({ color: v.toUpperCase() });
    setHexInput('');
  };

  const renderContent = () => {
    if (activeTab === 'COLOR') {
      return (
        <View style={{ gap: 12 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.swatchRow}>
            {Colors.couturePalettes.map((swatch) => {
              const isSelected = config.color.toLowerCase() === swatch.hex.toLowerCase();
              return (
                <TouchableOpacity
                  key={swatch.hex}
                  activeOpacity={0.8}
                  onPress={() => onChange({ color: swatch.hex })}
                  style={[styles.swatchItem, isSelected && styles.swatchItemSelected]}
                  accessibilityRole="button"
                  accessibilityLabel={`Colour ${swatch.name}`}
                  accessibilityState={{ selected: isSelected }}
                >
                  <View style={[styles.swatchCircle, { backgroundColor: swatch.hex }, isSelected && styles.swatchCircleSelected]} />
                  <Text style={[styles.swatchLabel, isSelected && styles.swatchLabelSelected]}>{swatch.name}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <View style={styles.inputRow}>
            <View style={[styles.currentSwatch, { backgroundColor: isHexColor(config.color) ? config.color : 'transparent' }]} />
            <TextInput
              style={styles.input}
              value={hexInput}
              onChangeText={setHexInput}
              placeholder={`Custom hex (now ${config.color.toUpperCase()})`}
              placeholderTextColor={Colors.textDim}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={7}
              onSubmitEditing={applyHex}
              accessibilityLabel="Custom colour hex code"
            />
            <TouchableOpacity style={styles.inputBtn} onPress={applyHex} accessibilityRole="button" accessibilityLabel="Apply custom colour">
              <Text style={styles.inputBtnText}>SET</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    if (activeTab === 'DETAILS') {
      const custom = details.filter((d) => !DETAIL_SUGGESTIONS.includes(d));
      return (
        <View style={{ gap: 12 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
            {[...DETAIL_SUGGESTIONS, ...custom].map((d) => {
              const isSelected = details.includes(d);
              return (
                <TouchableOpacity
                  key={d}
                  activeOpacity={0.7}
                  onPress={() => toggleDetail(d)}
                  style={[styles.chip, isSelected && styles.chipSelected]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                >
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                    {isSelected ? '✓ ' : ''}
                    {d}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={detailInput}
              onChangeText={setDetailInput}
              placeholder={`Add your own detail (${details.length}/${MAX_DETAILS})`}
              placeholderTextColor={Colors.textDim}
              maxLength={MAX_DETAIL_LENGTH}
              onSubmitEditing={addCustomDetail}
              returnKeyType="done"
              accessibilityLabel="Custom design detail"
            />
            <TouchableOpacity style={styles.inputBtn} onPress={addCustomDetail} accessibilityRole="button" accessibilityLabel="Add detail">
              <Text style={styles.inputBtnText}>ADD</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    const { field, options } = TAB_FIELD[activeTab];
    const selected = config[field] as string | undefined;
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
        {options.map((opt) => {
          const isSelected = selected === opt.value;
          return (
            <TouchableOpacity
              key={opt.value}
              activeOpacity={0.7}
              onPress={() => onChange({ [field]: opt.value } as Partial<FashionConfig>)}
              style={[styles.chip, isSelected && styles.chipSelected]}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
            >
              <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>{opt.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabBar}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              activeOpacity={0.7}
              onPress={() => {
                setActiveTab(tab);
                setInputError(null);
              }}
              style={[styles.tabItem, isActive && styles.tabItemActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
            >
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{tab}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.contentContainer}>
        {renderContent()}
        {inputError ? <Text style={styles.error}>{inputError}</Text> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 12,
    paddingBottom: 8,
  },
  tabBar: { paddingHorizontal: 16, gap: 8 },
  tabItem: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  tabItemActive: { backgroundColor: Colors.goldGlow, borderColor: Colors.goldBorder },
  tabText: { fontSize: 11, fontWeight: '600', color: Colors.textMuted, letterSpacing: 1 },
  tabTextActive: { color: Colors.goldLight },
  contentContainer: { paddingVertical: 14 },
  chipsRow: { paddingHorizontal: 16, gap: 10 },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipSelected: { backgroundColor: Colors.goldGlow, borderColor: Colors.gold },
  chipText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  chipTextSelected: { color: Colors.goldLight, fontWeight: '600' },
  swatchRow: { paddingHorizontal: 16, gap: 16 },
  swatchItem: { alignItems: 'center', gap: 6 },
  swatchItemSelected: { transform: [{ scale: 1.05 }] },
  swatchCircle: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, borderColor: Colors.borderLight },
  swatchCircleSelected: { borderColor: Colors.gold },
  swatchLabel: { fontSize: 10, color: Colors.textMuted, textAlign: 'center' },
  swatchLabelSelected: { color: Colors.goldLight, fontWeight: '600' },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16 },
  currentSwatch: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: Colors.borderLight },
  input: {
    flex: 1,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: Colors.textPrimary,
    fontSize: 13,
  },
  inputBtn: {
    borderWidth: 1,
    borderColor: Colors.gold,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  inputBtnText: { color: Colors.gold, fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
  error: { color: Colors.error, fontSize: 12, marginTop: 8, paddingHorizontal: 16 },
});
