import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../theme/colors';

interface Props {
  /** Stage names exactly as reported by the server job. */
  stages: string[];
  currentStage?: string;
  progressPercent: number;
  /** Job status: 'completed' marks every stage done, 'failed' marks the current stage as stopped. */
  status?: 'queued' | 'processing' | 'completed' | 'failed';
}

export const StageProgressIndicator: React.FC<Props> = ({ stages, currentStage, progressPercent, status }) => {
  const pct = Math.max(0, Math.min(100, Math.round(progressPercent || 0)));
  const currentIndex = status === 'completed' ? stages.length : Math.max(0, stages.indexOf(currentStage || ''));
  const headline =
    status === 'queued'
      ? 'Waiting in the queue…'
      : status === 'failed'
        ? 'Stopped'
        : status === 'completed'
          ? 'Complete'
          : currentStage || 'Starting…';

  return (
    <View style={styles.container}>
      <View style={styles.progressHeader}>
        <Text style={styles.stageTitle}>{headline}</Text>
        <Text style={styles.percentageText}>{pct}%</Text>
      </View>

      <View style={styles.barTrack} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: pct }}>
        <View style={[styles.barFill, { width: `${pct}%` as any }, status === 'failed' && styles.barFailed]} />
      </View>

      <View style={styles.stagesList}>
        {stages.map((stage, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex && status !== 'completed';
          const isFailed = isCurrent && status === 'failed';

          return (
            <View key={`${idx}-${stage}`} style={styles.stageRow}>
              <View style={[styles.dot, isDone && styles.dotDone, isCurrent && styles.dotCurrent, isFailed && styles.dotFailed]}>
                {isFailed ? (
                  <Text style={styles.cross}>✕</Text>
                ) : isDone ? (
                  <Text style={styles.checkmark}>✓</Text>
                ) : isCurrent ? (
                  <View style={styles.innerPulse} />
                ) : null}
              </View>
              <Text style={[styles.stageText, isDone && styles.stageTextDone, isCurrent && styles.stageTextCurrent]}>
                {stage}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    padding: 24,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  stageTitle: { fontSize: 14, fontWeight: '600', color: Colors.goldLight, letterSpacing: 0.5, flex: 1, marginRight: 12 },
  percentageText: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary },
  barTrack: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 24,
  },
  barFill: { height: '100%', backgroundColor: Colors.gold, borderRadius: 2 },
  barFailed: { backgroundColor: Colors.error },
  stagesList: { gap: 16 },
  stageRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  dot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceElevated,
  },
  dotDone: { backgroundColor: 'rgba(16, 185, 129, 0.2)', borderColor: Colors.success },
  dotCurrent: { borderColor: Colors.gold, backgroundColor: Colors.goldGlow },
  dotFailed: { borderColor: Colors.error, backgroundColor: 'rgba(239, 68, 68, 0.15)' },
  innerPulse: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.gold },
  checkmark: { fontSize: 11, color: Colors.success, fontWeight: 'bold' },
  cross: { fontSize: 10, color: Colors.error, fontWeight: 'bold' },
  stageText: { fontSize: 13, color: Colors.textMuted },
  stageTextDone: { color: Colors.textSecondary },
  stageTextCurrent: { color: Colors.goldLight, fontWeight: '600' },
});
