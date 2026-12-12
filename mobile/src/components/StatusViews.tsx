import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Colors } from '../theme/colors';

/** Small badge shown on images that are lookbook samples (server AI in preview mode). */
export const PreviewBadge: React.FC<{ style?: any }> = ({ style }) => (
  <View style={[styles.badge, style]} accessibilityLabel="Sample image, not an AI render">
    <Text style={styles.badgeText}>SAMPLE PREVIEW</Text>
  </View>
);

/** Banner explaining that results are samples because the server's AI is not connected. */
export const PreviewNotice: React.FC<{ feature?: string }> = ({ feature = 'AI results' }) => (
  <View style={styles.notice}>
    <Text style={styles.noticeTitle}>Preview mode</Text>
    <Text style={styles.noticeText}>
      {feature} are sample pictures from the lookbook because the server's AI service isn't connected yet.
    </Text>
  </View>
);

export const LoadingView: React.FC<{ label?: string }> = ({ label }) => (
  <View style={styles.center}>
    <ActivityIndicator color={Colors.gold} />
    {label ? <Text style={styles.muted}>{label}</Text> : null}
  </View>
);

export const ErrorView: React.FC<{ message: string; onRetry?: () => void }> = ({ message, onRetry }) => (
  <View style={styles.center}>
    <Text style={styles.errorText}>{message}</Text>
    {onRetry ? (
      <TouchableOpacity onPress={onRetry} style={styles.retry} accessibilityRole="button">
        <Text style={styles.retryText}>TRY AGAIN</Text>
      </TouchableOpacity>
    ) : null}
  </View>
);

export const EmptyView: React.FC<{ title: string; message?: string; action?: React.ReactNode }> = ({ title, message, action }) => (
  <View style={styles.center}>
    <Text style={styles.emptyTitle}>{title}</Text>
    {message ? <Text style={styles.muted}>{message}</Text> : null}
    {action ? <View style={{ marginTop: 18, alignSelf: 'stretch' }}>{action}</View> : null}
  </View>
);

/** Inline form error. */
export const FieldError: React.FC<{ message?: string | null }> = ({ message }) =>
  message ? <Text style={styles.fieldError}>{message}</Text> : null;

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(10,10,11,0.8)',
    borderColor: Colors.goldBorder,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeText: { color: Colors.goldLight, fontSize: 9, letterSpacing: 1.5, fontWeight: '700' },
  notice: {
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    backgroundColor: Colors.goldGlow,
    padding: 12,
    borderRadius: 8,
    marginVertical: 10,
  },
  noticeTitle: { color: Colors.goldLight, fontSize: 12, fontWeight: '700', letterSpacing: 1, marginBottom: 4 },
  noticeText: { color: Colors.textSecondary, fontSize: 12, lineHeight: 17 },
  center: { alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10 },
  muted: { color: Colors.textMuted, fontSize: 13, textAlign: 'center', lineHeight: 19 },
  errorText: { color: Colors.textSecondary, fontSize: 14, textAlign: 'center', lineHeight: 20 },
  retry: { borderWidth: 1, borderColor: Colors.gold, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 4, marginTop: 6 },
  retryText: { color: Colors.gold, fontSize: 12, letterSpacing: 2, fontWeight: '700' },
  emptyTitle: { color: Colors.textPrimary, fontSize: 18, fontFamily: 'serif', textAlign: 'center' },
  fieldError: { color: Colors.error, fontSize: 12, marginTop: 6 },
});
