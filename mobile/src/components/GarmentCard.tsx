import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../theme/colors';
import { assetUri } from '../config';
import { PreviewBadge } from './StatusViews';
import { LuxuryButton } from './LuxuryButton';
import { optionLabel } from './CustomizationTabs';
import { DesignItem, useDesignStore } from '../store/designStore';
import { useTryOnStore } from '../store/tryonStore';
import { useAuthStore } from '../store/authStore';
import { notify, confirmAction } from '../services/ui';

interface Props {
  id: string;
  title: string;
  imageUrl: string;
  garment: string;
  fabric: string;
  /** Quote from the server (pricingEstimate); shown as "from $X". */
  price?: number;
  isFavorite?: boolean;
  /** True when the image is a lookbook sample (server AI in preview mode). */
  isPreview?: boolean;
  /** Optional status label, e.g. DRAFT or ORDERED. */
  statusLabel?: string;
  onPress: () => void;
  onToggleFavorite?: () => void;
  /** Optional small action (e.g. delete) rendered in the footer. */
  footerAction?: React.ReactNode;
  style?: ViewStyle;
}

export const formatQuote = (price?: number) =>
  typeof price === 'number' && price > 0 ? `from $${Math.round(price).toLocaleString('en-US')}` : null;

export const GarmentCard: React.FC<Props> = ({
  title,
  imageUrl,
  garment,
  fabric,
  price,
  isFavorite = false,
  isPreview = false,
  statusLabel,
  onPress,
  onToggleFavorite,
  footerAction,
  style,
}) => {
  const quote = formatQuote(price);
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={[styles.card, style]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}${isPreview ? ', sample preview image' : ''}`}
    >
      <View style={styles.imageWrapper}>
        {imageUrl ? (
          <Image source={{ uri: assetUri(imageUrl) }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={[styles.image, styles.noImage]}>
            <Text style={styles.noImageText}>No image</Text>
          </View>
        )}

        {isPreview ? <PreviewBadge /> : null}

        {statusLabel ? (
          <View style={[styles.statusBadge, isPreview && { top: 40 }]}>
            <Text style={styles.statusText}>{statusLabel}</Text>
          </View>
        ) : null}

        {onToggleFavorite && (
          <TouchableOpacity
            activeOpacity={0.7}
            style={[styles.favBtn, isFavorite && styles.favBtnActive]}
            onPress={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
            accessibilityRole="button"
            accessibilityLabel={isFavorite ? `Remove ${title} from favourites` : `Add ${title} to favourites`}
            hitSlop={8}
          >
            <Text style={[styles.favHeart, isFavorite && styles.favHeartActive]}>{isFavorite ? '♥' : '♡'}</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.metaText} numberOfLines={1}>
            {[optionLabel(garment), optionLabel(fabric)].filter(Boolean).join(' · ').toUpperCase()}
          </Text>
          {quote && <Text style={styles.priceText}>{quote}</Text>}
        </View>
        {footerAction ? <View style={styles.footer}>{footerAction}</View> : null}
      </View>
    </TouchableOpacity>
  );
};

/* ------------------------------------------------------------------ Shared design actions */

export const isOwnDesign = (design: DesignItem, userId?: string | null) =>
  Boolean(userId && design.userId && String(design.userId) === String(userId));

interface ActionsProps {
  design: DesignItem;
  /** Show the Delete action for the user's own, non-ordered designs. */
  allowDelete?: boolean;
  onDeleted?: () => void;
}

/**
 * Save / favourite / customize / try on / order / delete for one design.
 * Used by the results screen and the design detail screen.
 */
export const DesignActions: React.FC<ActionsProps> = ({ design, allowDelete = false, onDeleted }) => {
  const router = useRouter();
  const userId = useAuthStore((s) => s.user?.id);
  const { saveDesign, toggleFavorite, deleteDesign, setSelectedDesign, setActiveConfig } = useDesignStore();
  const [busy, setBusy] = useState<null | 'save' | 'fav' | 'delete'>(null);

  const own = isOwnDesign(design, userId);
  const canSave = own && design.status === 'draft';
  const canDelete = allowDelete && own && design.status !== 'ordered';

  const handleSave = async () => {
    setBusy('save');
    try {
      await saveDesign(design.id);
      notify('Saved to your atelier', 'You can find this design under My Designs.');
    } catch (err: any) {
      notify('Could not save', err?.message);
    } finally {
      setBusy(null);
    }
  };

  const handleFavorite = async () => {
    setBusy('fav');
    try {
      await toggleFavorite(design.id);
    } catch (err: any) {
      notify('Could not update favourites', err?.message);
    } finally {
      setBusy(null);
    }
  };

  const handleCustomize = () => {
    setSelectedDesign(design);
    setActiveConfig({ details: [], prompt: '', ...design.configuration });
    router.push('/design/customize');
  };

  const handleTryOn = () => {
    if (!design.imageUrl) {
      notify('Not available', 'This design has no image to try on.');
      return;
    }
    useTryOnStore.getState().setSelectedDesign(design.id, design.imageUrl, design.title);
    router.push('/(tabs)/tryon');
  };

  const handleOrder = () => {
    router.push({ pathname: '/commerce/checkout', params: { designId: design.id } });
  };

  const handleDelete = async () => {
    const ok = await confirmAction(
      'Delete design?',
      `"${design.title}" will be permanently removed from your atelier. This cannot be undone.`,
      'Delete',
      true
    );
    if (!ok) return;
    setBusy('delete');
    try {
      await deleteDesign(design.id);
      onDeleted?.();
    } catch (err: any) {
      notify('Could not delete', err?.message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <View style={styles.actions}>
      <View style={styles.actionRow}>
        <LuxuryButton title="Try on" onPress={handleTryOn} variant="primary" style={styles.flex} />
        <LuxuryButton title="Order" onPress={handleOrder} variant="secondary" style={styles.flex} />
      </View>
      <View style={styles.actionRow}>
        <LuxuryButton title="Customize" onPress={handleCustomize} variant="outline" size="sm" style={styles.flex} />
        <LuxuryButton
          title={design.isFavorite ? '♥ Favourite' : '♡ Favourite'}
          onPress={handleFavorite}
          loading={busy === 'fav'}
          disabled={busy !== null}
          variant="outline"
          size="sm"
          style={styles.flex}
        />
        {canSave ? (
          <LuxuryButton
            title="Save"
            onPress={handleSave}
            loading={busy === 'save'}
            disabled={busy !== null}
            variant="outline"
            size="sm"
            style={styles.flex}
          />
        ) : null}
      </View>
      {own && design.status === 'saved' ? <Text style={styles.savedNote}>✓ Saved in My Designs</Text> : null}
      {canDelete ? (
        <LuxuryButton
          title="Delete design"
          onPress={handleDelete}
          loading={busy === 'delete'}
          disabled={busy !== null}
          variant="ghost"
          size="sm"
          textStyle={{ color: Colors.error }}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginBottom: 16,
  },
  imageWrapper: { width: '100%', height: 320, position: 'relative', backgroundColor: '#161618' },
  image: { width: '100%', height: '100%' },
  noImage: { alignItems: 'center', justifyContent: 'center' },
  noImageText: { color: Colors.textDim, fontSize: 12 },
  statusBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(10, 10, 11, 0.75)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statusText: { fontSize: 9, color: Colors.textSecondary, fontWeight: '700', letterSpacing: 1.2 },
  favBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(10, 10, 11, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  favBtnActive: { backgroundColor: 'rgba(127, 29, 29, 0.75)', borderColor: 'rgba(239, 68, 68, 0.4)' },
  favHeart: { fontSize: 16, color: Colors.textPrimary },
  favHeartActive: { color: '#F87171' },
  content: { padding: 14 },
  title: { fontSize: 15, fontWeight: '500', color: Colors.textPrimary, letterSpacing: 0.5, marginBottom: 4 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  metaText: { fontSize: 11, color: Colors.textMuted, letterSpacing: 0.5, flexShrink: 1 },
  priceText: { fontSize: 13, fontWeight: '600', color: Colors.goldLight, letterSpacing: 0.5 },
  footer: { marginTop: 10, flexDirection: 'row', justifyContent: 'flex-end' },
  actions: { gap: 10 },
  actionRow: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
  savedNote: { color: Colors.success, fontSize: 12, textAlign: 'center' },
});
