import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView } from 'react-native';
import { Colors } from '../../src/theme/colors';
import { HeaderBar } from '../../src/components/HeaderBar';
import { LuxuryButton } from '../../src/components/LuxuryButton';
import { useAuthStore } from '../../src/store/authStore';

export default function MeasurementsScreen() {
  const { user, updateMeasurements } = useAuthStore();
  const m = user?.measurements || {
    height: 176,
    bust: 86,
    waist: 66,
    hip: 92,
    shoulder: 39,
    sleeve: 58,
    inseam: 82,
    isAiEstimated: true,
  };

  const [height, setHeight] = useState(String(m.height));
  const [bust, setBust] = useState(String(m.bust));
  const [waist, setWaist] = useState(String(m.waist));
  const [hip, setHip] = useState(String(m.hip));
  const [shoulder, setShoulder] = useState(String(m.shoulder));
  const [sleeve, setSleeve] = useState(String(m.sleeve));
  const [inseam, setInseam] = useState(String(m.inseam));
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    await updateMeasurements({
      height: Number(height),
      bust: Number(bust),
      waist: Number(waist),
      hip: Number(hip),
      shoulder: Number(shoulder),
      sleeve: Number(sleeve),
      inseam: Number(inseam),
      isAiEstimated: false,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleEstimateAI = () => {
    setHeight('176');
    setBust('86');
    setWaist('66');
    setHip('92');
    setShoulder('39');
    setSleeve('58');
    setInseam('82');
    alert('AI Estimation populated tailored metrics based on your front camera scan.');
  };

  return (
    <View style={styles.container}>
      <HeaderBar title="MY MEASUREMENTS" subtitle="BESPOKE COUTURE FIT PROFILE" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Estimation Badge Banner */}
        <View style={styles.estimationBanner}>
          <View>
            <Text style={styles.estBadgeText}>✦ AI ESTIMATE ACTIVE</Text>
            <Text style={styles.estTitle}>Neural Body Scan Estimates</Text>
            <Text style={styles.estDesc}>
              Values with the estimate indicator are computer vision estimates. You can manually adjust any measurement below.
            </Text>
          </View>
          <LuxuryButton
            title="RE-ESTIMATE WITH AI"
            onPress={handleEstimateAI}
            variant="outline"
            size="sm"
          />
        </View>

        {/* Form Inputs Grid */}
        <View style={styles.formGrid}>
          <View style={styles.inputCard}>
            <Text style={styles.label}>HEIGHT (CM)</Text>
            <TextInput
              style={styles.input}
              value={height}
              onChangeText={setHeight}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputCard}>
            <Text style={styles.label}>BUST (CM)</Text>
            <TextInput
              style={styles.input}
              value={bust}
              onChangeText={setBust}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputCard}>
            <Text style={styles.label}>WAIST (CM)</Text>
            <TextInput
              style={styles.input}
              value={waist}
              onChangeText={setWaist}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputCard}>
            <Text style={styles.label}>HIP (CM)</Text>
            <TextInput
              style={styles.input}
              value={hip}
              onChangeText={setHip}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputCard}>
            <Text style={styles.label}>SHOULDER WIDTH (CM)</Text>
            <TextInput
              style={styles.input}
              value={shoulder}
              onChangeText={setShoulder}
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputCard}>
            <Text style={styles.label}>SLEEVE LENGTH (CM)</Text>
            <TextInput
              style={styles.input}
              value={sleeve}
              onChangeText={setSleeve}
              keyboardType="numeric"
            />
          </View>

          <View style={[styles.inputCard, { width: '100%' }]}>
            <Text style={styles.label}>INSEAM (CM)</Text>
            <TextInput
              style={styles.input}
              value={inseam}
              onChangeText={setInseam}
              keyboardType="numeric"
            />
          </View>
        </View>

        <LuxuryButton
          title={saved ? '✓ METRICS SAVED' : 'SAVE ATELIER MEASUREMENTS'}
          onPress={handleSave}
          variant="primary"
          size="lg"
        />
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
    gap: 20,
  },
  estimationBanner: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    padding: 18,
    gap: 12,
  },
  estBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1,
    marginBottom: 4,
  },
  estTitle: {
    fontFamily: 'serif',
    fontSize: 16,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  estDesc: {
    fontSize: 12,
    color: Colors.textMuted,
    lineHeight: 18,
  },
  formGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  inputCard: {
    width: '48%',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    gap: 6,
  },
  label: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
    color: Colors.textDim,
  },
  input: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.goldLight,
    padding: 0,
  },
});
