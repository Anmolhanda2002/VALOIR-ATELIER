import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { useTryOnStore } from '../../src/store/tryonStore';
import { StageProgressIndicator } from '../../src/components/StageProgressIndicator';

export default function TryOnProcessingScreen() {
  const router = useRouter();
  const { activeJob, pollTryOnJob } = useTryOnStore();
  const [stages] = useState([
    'Preparing your photo',
    'Understanding pose',
    'Preparing garment',
    'Generating virtual try-on',
    'Refining image',
  ]);

  useEffect(() => {
    let interval: any;
    if (activeJob?.id) {
      interval = setInterval(async () => {
        const job = await pollTryOnJob(activeJob.id);
        if (job && job.status === 'completed') {
          clearInterval(interval);
          setTimeout(() => {
            router.replace('/tryon/result');
          }, 600);
        }
      }, 500);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeJob?.id]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.badgeCircle}>
          <Text style={styles.badgeText}>◈</Text>
        </View>
        <Text style={styles.title}>GENERATING VIRTUAL TRY-ON</Text>
        <Text style={styles.subtitle}>
          Neural body parsing, pose alignment, and physical garment warping
        </Text>
      </View>

      <View style={styles.visualizer}>
        <View style={styles.orbOuter}>
          <View style={styles.orbInner}>
            <ActivityIndicator size="large" color={Colors.gold} />
          </View>
        </View>
      </View>

      <View style={styles.progressArea}>
        <StageProgressIndicator
          stages={activeJob?.stages || stages}
          currentStage={activeJob?.currentStage || 'Preparing your photo'}
          progressPercent={activeJob?.progressPercent || 20}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 24,
    justifyContent: 'space-between',
    paddingTop: 80,
    paddingBottom: 50,
  },
  header: {
    alignItems: 'center',
    gap: 8,
  },
  badgeCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#000',
    borderWidth: 1.5,
    borderColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 22,
    color: Colors.gold,
  },
  title: {
    fontFamily: 'serif',
    fontSize: 22,
    letterSpacing: 2.5,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 18,
  },
  visualizer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 40,
  },
  orbOuter: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(212, 175, 55, 0.05)',
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbInner: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressArea: {
    width: '100%',
  },
});
