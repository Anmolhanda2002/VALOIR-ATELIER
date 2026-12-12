import React from 'react';
import { Tabs } from 'expo-router';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Colors } from '../../src/theme/colors';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: true,
        tabBarActiveTintColor: Colors.goldLight,
        tabBarInactiveTintColor: Colors.textDim,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'HOME',
          tabBarAccessibilityLabel: 'Home',
          tabBarIcon: ({ color }) => (
            <Text style={[styles.tabIcon, { color }]}>⌂</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'EXPLORE',
          tabBarAccessibilityLabel: 'Explore',
          tabBarIcon: ({ color }) => (
            <Text style={[styles.tabIcon, { color }]}>☵</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'CREATE',
          tabBarAccessibilityLabel: 'Create a design',
          tabBarIcon: () => (
            <View style={styles.createButton}>
              <Text style={styles.createIcon}>✦</Text>
            </View>
          ),
          tabBarLabel: ({ focused }) => (
            <Text style={[styles.tabLabel, styles.createLabel, focused && { color: Colors.goldLight }]}>
              CREATE
            </Text>
          ),
        }}
      />
      <Tabs.Screen
        name="tryon"
        options={{
          title: 'TRY-ON',
          tabBarAccessibilityLabel: 'Virtual try-on',
          tabBarIcon: ({ color }) => (
            <Text style={[styles.tabIcon, { color }]}>◈</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'PROFILE',
          tabBarAccessibilityLabel: 'Profile',
          tabBarIcon: ({ color }) => (
            <Text style={[styles.tabIcon, { color }]}>◎</Text>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#070708',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    height: Platform.OS === 'ios' ? 88 : 68,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 28 : 10,
    elevation: 0,
  },
  tabLabel: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 1.2,
    marginTop: 2,
  },
  tabIcon: {
    fontSize: 20,
    textAlign: 'center',
  },
  createButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -16,
    borderWidth: 3,
    borderColor: '#0A0A0B',
    shadowColor: Colors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  createIcon: {
    fontSize: 20,
    color: '#0A0A0B',
    fontWeight: 'bold',
  },
  createLabel: {
    color: Colors.goldLight,
    fontWeight: '700',
  },
});
