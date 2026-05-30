/**
 * Chada — Settings Screen
 * Theme toggle, notification prefs, account info, logout
 */

import React from 'react';
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppStore } from '../../store/useAppStore';
import { darkTheme, lightTheme, colors, spacing, borderRadius, shadows, textStyles } from '../../theme';
import { RootStackParamList } from '../../types';
import { getInitials } from '../../utils/formatting';
import { SERVICE_CATEGORIES } from '../../utils/mockData';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function SettingsScreen() {
  const { isDarkMode, toggleTheme, notificationPrefs, toggleNotification, currentUserId, members, logout } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;
  const navigation = useNavigation<Nav>();

  const user = members.find((m) => m.id === (currentUserId || 'user-1'));

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          logout();
          // Navigation will reset via RootNavigator condition
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Back Button */}
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={[styles.backText, { color: colors.secondary }]}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>Settings</Text>

        {/* Account Info */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Account</Text>
        <View style={[styles.card, { backgroundColor: theme.card }, shadows.sm]}>
          <View style={styles.accountRow}>
            <View style={[styles.accountAvatar, { backgroundColor: colors.secondary }]}>
              <Text style={styles.accountAvatarText}>
                {user ? getInitials(user.name) : 'CM'}
              </Text>
            </View>
            <View style={styles.accountInfo}>
              <Text style={[styles.accountName, { color: theme.text }]}>{user?.name || 'Member'}</Text>
              <Text style={[styles.accountEmail, { color: theme.textSecondary }]}>
                {user?.bio || 'No bio set'}
              </Text>
            </View>
          </View>
        </View>

        {/* Theme Toggle */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Appearance</Text>
        <View style={[styles.settingRow, { backgroundColor: theme.card }, shadows.sm]}>
          <View style={styles.settingLeft}>
            <Text style={styles.settingIcon}>🌙</Text>
            <View>
              <Text style={[styles.settingLabel, { color: theme.text }]}>Dark Mode</Text>
              <Text style={[styles.settingDesc, { color: theme.textTertiary }]}>
                {isDarkMode ? 'Currently using dark theme' : 'Currently using light theme'}
              </Text>
            </View>
          </View>
          <Switch
            value={isDarkMode}
            onValueChange={toggleTheme}
            trackColor={{ false: theme.border, true: colors.secondary }}
            thumbColor={isDarkMode ? colors.white : colors.gray300}
          />
        </View>

        {/* Notification Preferences */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Notifications by Category</Text>
        {(['tech', 'money'] as const).map((category) => {
          const categoryInfo = SERVICE_CATEGORIES.find((c) => c.id === category);
          const enabled = notificationPrefs[category];
          return (
            <View key={category} style={[styles.settingRow, { backgroundColor: theme.card }, shadows.sm]}>
              <View style={styles.settingLeft}>
                <Text style={styles.settingIcon}>{category === 'tech' ? '🛠️' : '💰'}</Text>
                <View>
                  <Text style={[styles.settingLabel, { color: theme.text }]}>{categoryInfo?.name || category}</Text>
                  <Text style={[styles.settingDesc, { color: theme.textTertiary }]}>
                    {enabled ? 'Notifications enabled' : 'Notifications muted'}
                  </Text>
                </View>
              </View>
              <Switch
                value={enabled}
                onValueChange={() => toggleNotification(category)}
                trackColor={{ false: theme.border, true: colors.secondary }}
                thumbColor={enabled ? colors.white : colors.gray300}
              />
            </View>
          );
        })}

        {/* App Info */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>About</Text>
        <View style={[styles.card, { backgroundColor: theme.card }, shadows.sm]}>
          <View style={styles.brandRow}>
            <Image
              source={require('../../../assets/Chada-logo.png')}
              style={styles.brandLogo}
              resizeMode="cover"
            />
            <View style={styles.brandInfo}>
              <Text style={[styles.brandName, { color: theme.text }]}>Chada</Text>
              <Text style={[styles.brandTagline, { color: theme.textTertiary }]}>Learn. Build. Grow together.</Text>
            </View>
          </View>
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>App Version</Text>
            <Text style={[styles.infoValue, { color: theme.text }]}>1.0.0</Text>
          </View>
          <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
            <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>Build</Text>
            <Text style={[styles.infoValue, { color: theme.text }]}>Expo SDK 54</Text>
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>🚪 Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    padding: spacing.pageHorizontal,
    paddingBottom: spacing.xxxxl,
  },
  backBtn: { marginBottom: spacing.lg },
  backText: { ...textStyles.body, fontWeight: '600' },
  title: { ...textStyles.h1, marginBottom: spacing.xxl },
  sectionTitle: {
    ...textStyles.h3,
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  card: {
    padding: spacing.cardPadding,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  accountAvatar: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  accountAvatarText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 16,
  },
  accountInfo: {
    flex: 1,
  },
  accountName: {
    ...textStyles.label,
    marginBottom: 2,
  },
  accountEmail: {
    ...textStyles.caption,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    fontSize: 20,
    marginRight: spacing.md,
  },
  settingLabel: {
    ...textStyles.body,
    marginBottom: 2,
  },
  settingDesc: {
    ...textStyles.caption,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  brandLogo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: spacing.md,
  },
  brandInfo: {
    flex: 1,
  },
  brandName: {
    ...textStyles.h3,
    fontWeight: '700',
  },
  brandTagline: {
    ...textStyles.caption,
    marginTop: 2,
  },
  divider: {
    height: 0.5,
    marginBottom: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 0.5,
  },
  infoLabel: {
    ...textStyles.body,
  },
  infoValue: {
    ...textStyles.body,
    fontWeight: '600',
  },
  logoutBtn: {
    backgroundColor: 'rgba(231, 76, 60, 0.1)',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    marginTop: spacing.xxl,
  },
  logoutText: {
    ...textStyles.button,
    color: colors.error,
  },
});
