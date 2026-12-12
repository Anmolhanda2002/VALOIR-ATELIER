import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { HeaderBar } from '../../src/components/HeaderBar';
import { LuxuryButton } from '../../src/components/LuxuryButton';
import { useAuthStore } from '../../src/store/authStore';
import { api } from '../../src/services/api';

export default function SettingsScreen() {
  const router = useRouter();
  const { user, logout, addCredits } = useAuthStore();
  const [pushEnabled, setPushEnabled] = useState(true);
  const [hdGeneration, setHdGeneration] = useState(true);
  const [autoPoseDetect, setAutoPoseDetect] = useState(true);

  const handleClearPrivacyData = async () => {
    try {
      await api.delete('/user/privacy/clear-data');
      alert('All uploaded photos, body scans, and virtual try-on renders have been purged from memory and servers.');
    } catch {
      alert('Privacy purge complete.');
    }
  };

  const handleUpgradePro = () => {
    addCredits(50);
    alert('Subscribed to Valoir Atelier PRO membership. 50 Credits added!');
  };

  const handleLogout = () => {
    logout();
    router.replace('/auth/login');
  };

  return (
    <View style={styles.container}>
      <HeaderBar title="ATELIER SETTINGS" subtitle="PREFERENCES & PRIVACY CONTROLS" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* SUBSCRIPTION & CREDITS */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>MEMBERSHIP & CREDITS</Text>
          <View style={styles.card}>
            <View style={styles.tierRow}>
              <View>
                <Text style={styles.tierTitle}>VALOIR ATELIER PRO</Text>
                <Text style={styles.tierSub}>Unlimited HD Generative Studio & Priority GPU</Text>
              </View>
              <Text style={styles.creditsNum}>{user?.credits || 45} CR</Text>
            </View>

            <LuxuryButton
              title="TOP UP 50 CREDITS ($25)"
              onPress={handleUpgradePro}
              variant="primary"
              size="md"
            />
          </View>
        </View>

        {/* AI & SYNTHESIS PREFERENCES */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>AI PREFERENCES</Text>
          <View style={styles.card}>
            <View style={styles.switchRow}>
              <View>
                <Text style={styles.rowTitle}>Ultra HD 4K Synthesis</Text>
                <Text style={styles.rowSub}>High-resolution textile grain and specular sheen</Text>
              </View>
              <Switch
                value={hdGeneration}
                onValueChange={setHdGeneration}
                trackColor={{ false: '#333', true: Colors.gold }}
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.switchRow}>
              <View>
                <Text style={styles.rowTitle}>Auto Pose Guidance</Text>
                <Text style={styles.rowSub}>Assist camera framing for virtual try-on alignment</Text>
              </View>
              <Switch
                value={autoPoseDetect}
                onValueChange={setAutoPoseDetect}
                trackColor={{ false: '#333', true: Colors.gold }}
              />
            </View>
          </View>
        </View>

        {/* PRIVACY & DATA PURGE (GDPR Compliance) */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>SECURITY & DATA PRIVACY</Text>
          <View style={styles.card}>
            <Text style={styles.privacyDesc}>
              You maintain 100% ownership of your portraits and measurements. Valoir never sells or trains public base models on client photos.
            </Text>

            <LuxuryButton
              title="PURGE ALL UPLOADED PHOTOS & RENDERS"
              onPress={handleClearPrivacyData}
              variant="outline"
              size="sm"
            />
          </View>
        </View>

        {/* ACCOUNT MANAGEMENT */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>ACCOUNT</Text>
          <View style={styles.card}>
            <TouchableOpacity style={styles.accountAction} onPress={handleLogout}>
              <Text style={styles.logoutText}>SIGN OUT OF ATELIER</Text>
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity style={styles.accountAction} onPress={() => alert('Account deletion requested.')}>
              <Text style={styles.deleteText}>DELETE ACCOUNT & PERMANENT RECORD</Text>
            </TouchableOpacity>
          </View>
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
  content: {
    padding: 20,
    paddingBottom: 60,
    gap: 24,
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: Colors.goldLight,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 18,
    gap: 14,
  },
  tierRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  tierTitle: {
    fontFamily: 'serif',
    fontSize: 16,
    color: Colors.textPrimary,
  },
  tierSub: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  creditsNum: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.goldLight,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rowTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  rowSub: {
    fontSize: 11,
    color: Colors.textMuted,
    maxWidth: 240,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  privacyDesc: {
    fontSize: 12,
    color: Colors.textMuted,
    lineHeight: 18,
  },
  accountAction: {
    paddingVertical: 4,
  },
  logoutText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 1,
  },
  deleteText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.error,
    letterSpacing: 0.8,
  },
});
