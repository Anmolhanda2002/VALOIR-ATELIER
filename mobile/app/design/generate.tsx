import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { useDesignStore } from '../../src/store/designStore';
import { StageProgressIndicator } from '../../src/components/StageProgressIndicator';

export default function GenerationScreen() {
  const router = useRouter();
  const { currentJobId, currentJob, pollJobStatus } = useDesignStore();
  const [stages] = useState([
    'Understanding your idea',
    'Choosing silhouette',
    'Designing garment',
    'Applying materials',
    'Rendering fashion look',
  ]);

  useEffect(() => {
    let interval: any;
    if (currentJobId) {
      interval = setInterval(async () => {
        const job = await pollJobStatus(currentJobId);
        if (job && job.status === 'completed') {
          clearInterval(interval);
          setTimeout(() => {
            router.replace('/design/results');
          }, 600);
        }
      }, 500);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [currentJobId]);

  return (
    <View style={styles.container}>
      {/* Background Ambience */}
      <View style={styles.header}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoText}>V</Text>
        </View>
        <Text style={styles.title}>CREATING YOUR DESIGN...</Text>
        <Text style={styles.subtitle}>Valoir Neural Haute Engine synthesizing bespoke silhouette</Text>
      </View>

      {/* Center Dynamic Visualizer */}
      <View style={styles.visualizerContainer}>
        <View style={styles.orbOuter}>
          <View style={styles.orbInner}>
            <ActivityIndicator size="large" color={Colors.gold} />
          </View>
        </View>
      </View>

      {/* Real Stage Progress Card */}
      <View style={styles.progressWrapper}>
        <StageProgressIndicator
          stages={currentJob?.stages || stages}
          currentStage={currentJob?.currentStage || 'Understanding your idea'}
          progressPercent={currentJob?.progressPercent || 15}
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
  logoBadge: {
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
  logoText: {
    fontFamily: 'serif',
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.gold,
  },
  title: {
    fontFamily: 'serif',
    fontSize: 22,
    letterSpacing: 3,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
    maxWidth: 280,
    lineHeight: 18,
  },
  visualizerContainer: {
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
  progressWrapper: {
    width: '100%',
  },
});
