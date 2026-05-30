/**
 * Chada — Member Profile Screen (Others)
 * Read-only profile with Send Message and Tag in Project
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppStore } from '../../store/useAppStore';
import { darkTheme, lightTheme, colors, spacing, borderRadius, shadows, textStyles } from '../../theme';
import { RootStackParamList } from '../../types';
import { LEVEL_LABELS } from '../../utils/mockData';
import { getInitials, getLevelColor, getStatusColor, getTrackDisplay } from '../../utils/formatting';
import Avatar from '../../components/Avatar';
import BackButton from '../../components/BackButton';

type Route = RouteProp<RootStackParamList, 'MemberProfile'>;
type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function MemberProfileScreen() {
  const { isDarkMode, members } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;
  const route = useRoute<Route>();
  const navigation = useNavigation<Nav>();

  const member = members.find((m) => m.id === route.params.memberId);

  if (!member) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
        <View style={styles.content}>
          <BackButton onPress={() => navigation.goBack()} />
          <Text style={[styles.title, { color: theme.text }]}>Member not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleMessage = () => {
    navigation.navigate('Chat', { memberId: member.id });
  };

  const handleTagInProject = () => {
    Alert.alert('Tag in Project', 'This feature will let you invite this member to collaborate on a project.', [
      { text: 'OK' },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <BackButton onPress={() => navigation.goBack()} />

        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <Avatar
            name={member.name}
            size={88}
            backgroundColor={getLevelColor(member.level)}
            status={member.status}
            style={styles.avatarWrap}
          />
          <Text style={[styles.name, { color: theme.text }]}>{member.name}</Text>
          <Text style={[styles.bio, { color: theme.textSecondary }]}>{member.bio}</Text>

          {/* Level Badge */}
          <View style={[styles.levelBadge, { backgroundColor: getLevelColor(member.level) + '20' }]}>
            <Text style={[styles.levelText, { color: getLevelColor(member.level) }]}>
              {LEVEL_LABELS[member.level]} · {member.xp.toLocaleString()} XP
            </Text>
          </View>

          {/* Track Tags */}
          <View style={styles.trackRow}>
            {member.tracks.map((trackId) => (
              <View key={trackId} style={[styles.trackTag, { backgroundColor: colors.secondary + '18' }]}>
                <Text style={[styles.trackTagText, { color: colors.secondary }]}>
                  {getTrackDisplay(trackId)}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: colors.secondary }]}
            onPress={handleMessage}
          >
            <Text style={styles.primaryBtnText}>💬 Send Message</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.secondaryBtn, { borderColor: theme.border }]}
            onPress={handleTagInProject}
          >
            <Text style={[styles.secondaryBtnText, { color: theme.textSecondary }]}>
              🏷️ Tag in Project
            </Text>
          </TouchableOpacity>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          {[
            { label: 'XP', value: member.xp.toLocaleString() },
            { label: 'Projects', value: member.portfolio.length.toString() },
            { label: 'Tracks', value: member.tracks.length.toString() },
          ].map((stat) => (
            <View key={stat.label} style={[styles.statCard, { backgroundColor: theme.card }, shadows.sm]}>
              <Text style={[styles.statValue, { color: colors.secondary }]}>{stat.value}</Text>
              <Text style={[styles.statLabel, { color: theme.textTertiary }]}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Portfolio */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Portfolio</Text>
        {member.portfolio.length === 0 ? (
          <View style={[styles.empty, { backgroundColor: theme.card }]}>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              No projects yet
            </Text>
          </View>
        ) : (
          member.portfolio.map((item) => (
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

        {/* Joined Date */}
        <Text style={[styles.joinedDate, { color: theme.textTertiary }]}>
          Joined {new Date(member.joinedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </Text>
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
  title: { ...textStyles.h1 },
  profileHeader: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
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
  actions: {
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  primaryBtn: {
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
  },
  primaryBtnText: {
    ...textStyles.button,
    color: colors.primaryDark,
  },
  secondaryBtn: {
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    borderWidth: 1,
  },
  secondaryBtnText: {
    ...textStyles.button,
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
  joinedDate: {
    ...textStyles.caption,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
