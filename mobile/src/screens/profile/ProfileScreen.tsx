/**
 * Chada — Profile Screen (Own)
 * Avatar, bio, portfolio, and settings
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppStore } from '../../store/useAppStore';
import { darkTheme, lightTheme, colors, spacing, borderRadius, shadows, textStyles } from '../../theme';
import { RootStackParamList } from '../../types';
import { LEVEL_LABELS } from '../../utils/mockData';
import { getInitials, getLevelColor, getStatusColor, getTrackDisplay, getSkillsFromTracks } from '../../utils/formatting';
import Avatar from '../../components/Avatar';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function ProfileScreen() {
  const { isDarkMode, currentUserId, members } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;
  const navigation = useNavigation<Nav>();

  const user = members.find((m) => m.id === (currentUserId || 'user-1'));

  if (!user) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
        <View style={styles.center}>
          <Text style={[styles.centerText, { color: theme.textSecondary }]}>Profile not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <Avatar
            name={user.name}
            size={88}
            backgroundColor={colors.secondary}
            status={user.status}
            style={styles.avatarWrap}
          />
          <Text style={[styles.name, { color: theme.text }]}>{user.name}</Text>
          <Text style={[styles.bio, { color: theme.textSecondary }]}>{user.bio}</Text>

          {/* Level Badge */}
          <View style={[styles.levelBadge, { backgroundColor: getLevelColor(user.level) + '20' }]}>
            <Text style={[styles.levelText, { color: getLevelColor(user.level) }]}>
              {LEVEL_LABELS[user.level]} · {user.xp.toLocaleString()} XP
            </Text>
          </View>

          {/* Track Tags */}
          <View style={styles.trackRow}>
            {user.tracks.map((trackId) => (
              <View key={trackId} style={[styles.trackTag, { backgroundColor: colors.secondary + '18' }]}>
                <Text style={[styles.trackTagText, { color: colors.secondary }]}>
                  {getTrackDisplay(trackId)}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          {[
            { label: 'XP', value: user.xp.toLocaleString() },
            { label: 'Projects', value: user.portfolio.length.toString() },
            { label: 'Tracks', value: user.tracks.length.toString() },
          ].map((stat) => (
            <View key={stat.label} style={[styles.statCard, { backgroundColor: theme.card }, shadows.sm]}>
              <Text style={[styles.statValue, { color: colors.secondary }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: theme.textTertiary }]}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Skills */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Skills</Text>
        <View style={styles.skillsRow}>
          {getSkillsFromTracks(user.tracks).map((skill) => (
            <View key={skill} style={[styles.skillTag, { backgroundColor: theme.card }]}>
              <Text style={[styles.skillTagText, { color: theme.textSecondary }]}>{skill}</Text>
            </View>
          ))}
        </View>

        {/* Portfolio */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Portfolio</Text>
        {user.portfolio.length === 0 ? (
          <View style={[styles.empty, { backgroundColor: theme.card }]}>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No projects yet. Start building!
            </Text>
          </View>
        ) : (
          user.portfolio.map((item) => (
            <View key={item.id} style={[styles.portfolioCard, { backgroundColor: theme.card }, shadows.sm]}>
              <Text style={[styles.portfolioTitle, { color: theme.text }]}>{item.title}</Text>
              <Text style={[styles.portfolioDesc, { color: theme.textSecondary }]} numberOfLines={2}>
                {item.description}
              </Text>
              <View style={styles.portfolioTags}>
                {item.tags.map((tag) => (
                  <View key={tag} style={[styles.portfolioTag, { backgroundColor: colors.secondary + '15' }]}>
                    <Text style={[styles.portfolioTagText, { color: colors.secondary }]}>{tag}</Text>
                  </View>
                ))}
              </View>
              {item.collaborators.length > 0 && (
                <Text style={[styles.collaborators, { color: theme.textTertiary }]}>
                  👥 {item.collaborators.length} collaborator{item.collaborators.length > 1 ? 's' : ''}
                </Text>
              )}
            </View>
          ))
        )}

        {/* Settings Button */}
        <TouchableOpacity
          style={[styles.settingsBtn, { borderColor: theme.border }]}
          onPress={() => navigation.navigate('Settings')}
        >
          <Text style={[styles.settingsText, { color: theme.textSecondary }]}>⚙️ Settings</Text>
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
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerText: {
    ...textStyles.body,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
    paddingTop: spacing.lg,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: spacing.md,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 32,
  },
  statusDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 16,
    height: 16,
    borderRadius: borderRadius.pill,
    borderWidth: 3,
  },
  name: {
    ...textStyles.h1,
    marginBottom: spacing.sm,
  },
  bio: {
    ...textStyles.body,
    textAlign: 'center',
    marginBottom: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  levelBadge: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.pill,
    marginBottom: spacing.md,
  },
  levelText: {
    ...textStyles.label,
  },
  trackRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  trackTag: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.pill,
  },
  trackTagText: {
    ...textStyles.label,
    fontSize: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
  },
  statValue: {
    ...textStyles.h2,
    marginBottom: spacing.xs,
  },
  statLabel: {
    ...textStyles.caption,
  },
  sectionTitle: {
    ...textStyles.h3,
    marginBottom: spacing.lg,
  },
  skillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.xxl,
  },
  skillTag: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.pill,
  },
  skillTagText: {
    ...textStyles.label,
    fontSize: 12,
  },
  empty: {
    padding: spacing.xxl,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  emptyText: {
    ...textStyles.body,
  },
  portfolioCard: {
    padding: spacing.cardPadding,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  portfolioTitle: {
    ...textStyles.h3,
    marginBottom: spacing.sm,
  },
  portfolioDesc: {
    ...textStyles.body,
    marginBottom: spacing.md,
  },
  portfolioTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  portfolioTag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.pill,
  },
  portfolioTagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  collaborators: {
    ...textStyles.caption,
  },
  settingsBtn: {
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  settingsText: {
    ...textStyles.body,
  },
});
