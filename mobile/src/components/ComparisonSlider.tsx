import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  PanResponder,
  ActivityIndicator,
  LayoutChangeEvent,
  AccessibilityActionEvent,
} from 'react-native';
import { Colors } from '../theme/colors';
import { assetUri } from '../config';
import { PreviewBadge } from './StatusViews';

interface Props {
  beforeImageUrl: string;
  afterImageUrl: string;
  /** Fixed height. When omitted the height follows the after-image's aspect ratio (capped by maxHeight). */
  height?: number;
  maxHeight?: number;
  beforeLabel?: string;
  afterLabel?: string;
  /** Shows a "sample preview" badge on the after image. */
  isPreview?: boolean;
  /** Disclaimer text to show under the slider (e.g. the one returned by the server). */
  disclaimer?: string;
}

const clamp = (v: number) => Math.max(0, Math.min(1, v));

export const ComparisonSlider: React.FC<Props> = ({
  beforeImageUrl,
  afterImageUrl,
  height,
  maxHeight = 560,
  beforeLabel = 'ORIGINAL',
  afterLabel = 'AI TRY-ON',
  isPreview = false,
  disclaimer,
}) => {
  const [sliderPos, setSliderPos] = useState(0.5);
  const [width, setWidth] = useState(0);
  const [aspect, setAspect] = useState<number | null>(null); // width / height of the after image
  const [loaded, setLoaded] = useState({ before: false, after: false });
  const [failed, setFailed] = useState<string | null>(null);

  const containerRef = useRef<View>(null);
  const originX = useRef(0);
  const widthRef = useRef(0);

  const beforeUri = assetUri(beforeImageUrl);
  const afterUri = assetUri(afterImageUrl);

  // Work out the natural aspect ratio of the result so tall and wide pictures both fit.
  useEffect(() => {
    let cancelled = false;
    setLoaded({ before: false, after: false });
    setFailed(null);
    setAspect(null);
    if (!afterUri) return;
    Image.getSize(
      afterUri,
      (w, h) => {
        if (!cancelled && w > 0 && h > 0) setAspect(w / h);
      },
      () => {
        /* onError of the <Image> reports failures */
      }
    );
    return () => {
      cancelled = true;
    };
  }, [afterUri, beforeUri]);

  const measureOrigin = () => {
    containerRef.current?.measureInWindow((x) => {
      if (typeof x === 'number' && !Number.isNaN(x)) originX.current = x;
    });
  };

  const moveTo = (pageX: number) => {
    const w = widthRef.current;
    if (w > 0) setSliderPos(clamp((pageX - originX.current) / w));
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_e, g) => Math.abs(g.dx) > Math.abs(g.dy),
      // Let a parent ScrollView take over when the gesture is mostly vertical.
      onPanResponderTerminationRequest: (_e, g) => Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderGrant: (e) => {
        const pageX = e.nativeEvent.pageX;
        containerRef.current?.measureInWindow((x) => {
          if (typeof x === 'number' && !Number.isNaN(x)) originX.current = x;
          moveTo(pageX);
        });
      },
      onPanResponderMove: (e) => moveTo(e.nativeEvent.pageX),
      onPanResponderRelease: (e) => moveTo(e.nativeEvent.pageX),
    })
  ).current;

  const onLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    widthRef.current = w;
    setWidth(w);
    measureOrigin();
  };

  const computedHeight = height ?? (width > 0 && aspect ? Math.min(maxHeight, width / aspect) : Math.min(maxHeight, 480));
  const isLoading = !failed && (!loaded.before || !loaded.after);

  const onAccessibilityAction = (e: AccessibilityActionEvent) => {
    if (e.nativeEvent.actionName === 'increment') setSliderPos((p) => clamp(p + 0.1));
    if (e.nativeEvent.actionName === 'decrement') setSliderPos((p) => clamp(p - 0.1));
  };

  return (
    <View style={styles.outerContainer}>
      <View
        ref={containerRef}
        style={[styles.container, { height: computedHeight }]}
        onLayout={onLayout}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Before and after comparison. Swipe up or down to reveal more of either picture."
        accessibilityValue={{ min: 0, max: 100, now: Math.round(sliderPos * 100) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={onAccessibilityAction}
        {...panResponder.panHandlers}
      >
        {/* AFTER image fills the frame */}
        <Image
          source={{ uri: afterUri }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          onLoad={() => setLoaded((l) => ({ ...l, after: true }))}
          onError={() => setFailed('The try-on image could not be loaded.')}
        />

        {/* BEFORE image, clipped to the slider position. The inner image keeps the full frame width so it doesn't squash. */}
        <View pointerEvents="none" style={[styles.clippedContainer, { width: width * sliderPos }]}>
          <Image
            source={{ uri: beforeUri }}
            style={{ width: width || 1, height: computedHeight }}
            resizeMode="cover"
            onLoad={() => setLoaded((l) => ({ ...l, before: true }))}
            onError={() => setFailed('Your original photo could not be loaded.')}
          />
        </View>

        {/* Divider and handle */}
        {width > 0 ? (
          <View pointerEvents="none" style={[styles.dividerLine, { left: width * sliderPos }]}>
            <View style={styles.handleCircle}>
              <Text style={styles.handleArrows}>◀ ▶</Text>
            </View>
          </View>
        ) : null}

        <View pointerEvents="none" style={styles.badgeLeft}>
          <Text style={styles.badgeText}>{beforeLabel}</Text>
        </View>
        <View pointerEvents="none" style={styles.badgeRight}>
          <Text style={styles.badgeText}>{afterLabel}</Text>
        </View>
        {isPreview ? <PreviewBadge style={styles.previewBadge} /> : null}

        {isLoading ? (
          <View pointerEvents="none" style={styles.overlay}>
            <ActivityIndicator color={Colors.gold} />
            <Text style={styles.overlayText}>Loading images…</Text>
          </View>
        ) : null}
        {failed ? (
          <View pointerEvents="none" style={styles.overlay}>
            <Text style={styles.overlayText}>{failed}</Text>
          </View>
        ) : null}
      </View>

      {disclaimer ? (
        <View style={styles.disclaimerContainer}>
          <Text style={styles.disclaimerText}>✦ {disclaimer}</Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    width: '100%',
    alignItems: 'center',
    marginVertical: 12,
  },
  container: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#111',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  clippedContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  dividerLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: Colors.goldLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  handleCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.gold,
    borderWidth: 2,
    borderColor: '#0A0A0B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  handleArrows: {
    fontSize: 10,
    color: '#000',
    fontWeight: 'bold',
  },
  badgeLeft: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    backgroundColor: 'rgba(10, 10, 11, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  badgeRight: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: 'rgba(10, 10, 11, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
  },
  badgeText: {
    color: Colors.textPrimary,
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1,
  },
  previewBadge: {
    left: undefined,
    right: 12,
    top: 12,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 24,
    backgroundColor: 'rgba(10, 10, 11, 0.6)',
  },
  overlayText: {
    color: Colors.textSecondary,
    fontSize: 12,
    textAlign: 'center',
  },
  disclaimerContainer: {
    marginTop: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    width: '100%',
  },
  disclaimerText: {
    color: Colors.textMuted,
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
    letterSpacing: 0.3,
  },
});
