import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../../src/theme/colors';
import { useAuthStore } from '../../src/store/authStore';
import { assetUri } from '../../src/config';

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = useAuthStore();

  const menuSections = [
    { title: 'My Style Profile', subtitle: 'Curated preferences & colors', route: '/(tabs)/profile' },
    { title: 'My Designs & History', subtitle: 'Bespoke generations & drafts', route: '/my-designs' },
    { title: 'My Digital Wardrobe', subtitle: 'Personal clothes & AI ensembles', route: '/wardrobe' },
    { title: '3D Body Avatar', subtitle: 'Digital twin & body proportions', route: '/avatar' },
    { title: 'My Measurements', subtitle: 'Bespoke couture tailored metrics', route: '/measurements' },
    { title: 'Commissions & Orders', subtitle: 'Atelier production tracking', route: '/commerce/orders' },
    { title: 'AI Concierge Stylist', subtitle: 'Personal fashion dialogue', route: '/stylist' },
    { title: 'Settings & AI Engine', subtitle: 'Preferences, credits & models', route: '/settings' },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.screenTitle}>PRIVATE CLIENT PROFILE</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* User Card */}
        <View style={styles.userCard}>
          <View style={styles.avatarBorder}>
            <Image
              source={{ uri: assetUri('/assets/logo.jpg') }}
              style={styles.avatar}
            />
          </View>
          <View style={styles.userInfo}>
            <View style={styles.tierRow}>
              <Text style={styles.tierBadge}>✦ {user?.tier.toUpperCase()} MEMBER</Text>
            </View>
            <Text style={styles.userName}>{user?.name || 'Aria Vance'}</Text>
            <Text style={styles.userEmail}>{user?.email || 'aria@valoir.com'}</Text>
          </View>
        </View>

        {/* Credits Status Card */}
        <View style={styles.creditsCard}>
          <View>
            <Text style={styles.creditsLabel}>ATELIER CREDITS BALANCE</Text>
            <Text style={styles.creditsVal}>{user?.credits || 45} Credits</Text>
          </View>
          <TouchableOpacity
            style={styles.topupBtn}
            onPress={() => router.push('/settings')}
          >
            <Text style={styles.topupText}>MANAGE →</Text>
          </TouchableOpacity>
        </View>

        {/* Navigation Menu List */}
        <View style={styles.menuList}>
          {menuSections.map((item) => (
            <TouchableOpacity
              key={item.title}
              activeOpacity={0.7}
              style={styles.menuItem}
              onPress={() => router.push(item.route as any)}
            >
              <View style={styles.itemTextContainer}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
              </View>
              <Text style={styles.itemChevron}>›</Text>
            </TouchableOpacity>
          ))}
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
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  screenTitle: {
    fontFamily: 'serif',
    fontSize: 22,
    letterSpacing: 2,
    color: Colors.textPrimary,
  },
  content: {
    padding: 20,
    paddingBottom: 80,
    gap: 20,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: Colors.surface,
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  avatarBorder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1.5,
    borderColor: Colors.goldBorder,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  userInfo: {
    flex: 1,
  },
  tierRow: {
    marginBottom: 4,
  },
  tierBadge: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1,
  },
  userName: {
    fontFamily: 'serif',
    fontSize: 20,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  creditsCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#16161A',
    borderWidth: 1,
    borderColor: Colors.goldBorder,
    padding: 20,
    borderRadius: 16,
  },
  creditsLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: Colors.goldLight,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  creditsVal: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  topupBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: Colors.gold,
    borderRadius: 8,
  },
  topupText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#000',
    letterSpacing: 1,
  },
  menuList: {
    backgroundColor: Colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  itemTextContainer: {
    gap: 3,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.textPrimary,
    letterSpacing: 0.5,
  },
  itemSubtitle: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  itemChevron: {
    fontSize: 20,
    color: Colors.textDim,
  },
});
