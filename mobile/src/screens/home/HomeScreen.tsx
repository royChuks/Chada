/**
 * Chada — Home Screen
 * Dashboard with greeting, announcements, quick actions, and progress
 */

import React, { useCallback } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppStore } from '../../store/useAppStore';
import { darkTheme, lightTheme, colors, spacing, borderRadius, shadows, textStyles } from '../../theme';
import { RootStackParamList, RootTabParamList } from '../../types';
import { LEVEL_LABELS } from '../../utils/mockData';
import { formatTime, getInitials } from '../../utils/formatting';
import { getTrackShortDisplay } from '../../utils/formatting';
import Avatar from '../../components/Avatar';

type StackNav = NativeStackNavigationProp<RootStackParamList>;
type TabNav = NativeStackNavigationProp<RootTabParamList>;

export default function HomeScreen() {
  const { isDarkMode, currentUserId, members, posts } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;
  const stackNav = useNavigation<StackNav>();
  const tabNav = useNavigation<TabNav>();

  const user = members.find((m) => m.id === (currentUserId || 'user-1'));
  const pinnedPosts = posts.filter((p) => p.pinned);
  const recentPosts = posts.slice(0, 3);

  const getGreeting = useCallback(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.brandRow}>
              <Image
                source={require('../../../assets/Chada-logo.png')}
                style={styles.brandLogo}
                resizeMode="cover"
              />
              <Text style={[styles.brandName, { color: colors.secondary }]}>Chada</Text>
            </View>
            <Text style={[styles.greeting, { color: theme.textSecondary }]}>{getGreeting()}</Text>
            <Text style={[styles.name, { color: theme.text }]}>{user?.name || 'Member'}</Text>
          </View>
          <TouchableOpacity
            style={[styles.avatar, { backgroundColor: colors.secondary }]}
            onPress={() => tabNav.navigate('Profile', {})}
          >
            <Text style={styles.avatarText}>{user ? getInitials(user.name) : 'CM'}</Text>
          </TouchableOpacity>
        </View>

        {/* Level Badge */}
        {user && (
          <View style={[styles.levelRow, { backgroundColor: colors.secondary + '15' }]}>
            <Text style={styles.levelIcon}>⭐</Text>
            <Text style={[styles.levelText, { color: colors.secondary }]}>
              {LEVEL_LABELS[user.level]} · {user.xp.toLocaleString()} XP
            </Text>
          </View>
        )}

        {/* Pinned Announcement */}
        {pinnedPosts.length > 0 && (
          <View style={[styles.card, { backgroundColor: theme.card }, shadows.md]}>
            <View style={[styles.badge, { backgroundColor: colors.secondary }]}>
              <Text style={styles.badgeText}>📌 Pinned</Text>
            </View>
            <Text style={[styles.cardTitle, { color: theme.text }]}>{pinnedPosts[0].title}</Text>
            <Text style={[styles.cardBody, { color: theme.textSecondary }]} numberOfLines={2}>
              {pinnedPosts[0].body}
            </Text>
          </View>
        )}

        {/* Quick Actions */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {[
            { icon: '📚', label: 'My Tracks', onPress: () => tabNav.navigate('Tracks') },
            { icon: '📖', label: 'Courses', onPress: () => stackNav.navigate('CourseManagement', {}) },
            { icon: '💬', label: 'Messages', onPress: () => tabNav.navigate('Messages') },
            { icon: '👤', label: 'Profile', onPress: () => tabNav.navigate('Profile', {}) },
          ].map((action) => (
            <TouchableOpacity
              key={action.label}
              style={[styles.actionCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={action.onPress}
            >
              <Text style={styles.actionIcon}>{action.icon}</Text>
              <Text style={[styles.actionLabel, { color: theme.text }]}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Recent Activity */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Recent Activity</Text>
        {recentPosts.map((post) => {
          const author = members.find((m) => m.id === post.authorId);
          return (
            <TouchableOpacity
              key={post.id}
              style={[styles.activityCard, { backgroundColor: theme.card }, shadows.sm]}
              onPress={() => stackNav.navigate('PostDetail', { postId: post.id })}
            >
              <View style={styles.activityHeader}>
                <View style={[styles.activityAvatar, { backgroundColor: colors.primaryLight }]}>
                  <Text style={styles.activityAvatarText}>
                    {author ? author.name[0] : '?'}
                  </Text>
                </View>
                <View style={styles.activityInfo}>
                  <Text style={[styles.activityAuthor, { color: theme.text }]}>
                    {author?.name || 'Unknown'}
                  </Text>
                  <Text style={[styles.activityTime, { color: theme.textTertiary }]}>
                    {formatTime(post.createdAt)}
                  </Text>
                </View>
                {post.type === 'announcement' && (
                  <View style={[styles.typeBadge, { backgroundColor: colors.secondary + '20' }]}>
                    <Text style={[styles.typeBadgeText, { color: colors.secondary }]}>📢</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.activityTitle, { color: theme.text }]} numberOfLines={1}>
                {post.title}
              </Text>
              <Text style={[styles.activityBody, { color: theme.textSecondary }]} numberOfLines={2}>
                {post.body}
              </Text>
            </TouchableOpacity>
          );
        })}

        {/* Your Tracks */}
        {user && user.tracks.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Your Tracks</Text>
            <View style={styles.tracksRow}>
              {user.tracks.map((trackId) => (
                <TouchableOpacity
                  key={trackId}
                  style={[styles.trackPill, { backgroundColor: colors.secondary + '18' }]}
                  onPress={() => stackNav.navigate('TrackDetail', { trackId })}
                >
                  <Text style={[styles.trackPillText, { color: colors.secondary }]}>
                    {getTrackShortDisplay(trackId)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: spacing.pageHorizontal,
    paddingBottom: spacing.xxxxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  headerLeft: {
    flex: 1,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  brandLogo: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: spacing.sm,
  },
  brandName: {
    ...textStyles.h3,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  greeting: {
    ...textStyles.caption,
    marginBottom: spacing.xs,
  },
  name: {
    ...textStyles.h2,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 16,
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.xxl,
  },
  levelIcon: {
    fontSize: 16,
    marginRight: spacing.sm,
  },
  levelText: {
    ...textStyles.label,
  },
  card: {
    padding: spacing.cardPadding,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.xxl,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.pill,
    marginBottom: spacing.md,
  },
  badgeText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  cardTitle: {
    ...textStyles.h3,
    marginBottom: spacing.sm,
  },
  cardBody: {
    ...textStyles.body,
  },
  sectionTitle: {
    ...textStyles.h3,
    marginBottom: spacing.lg,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  actionCard: {
    width: '47%',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  actionIcon: {
    fontSize: 28,
    marginBottom: spacing.sm,
  },
  actionLabel: {
    ...textStyles.label,
  },
  activityCard: {
    padding: spacing.cardPadding,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  activityAvatar: {
    width: 36,
    height: 36,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  activityAvatarText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  activityInfo: {
    flex: 1,
  },
  activityAuthor: {
    ...textStyles.label,
  },
  activityTime: {
    ...textStyles.caption,
  },
  typeBadge: {
    width: 28,
    height: 28,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeBadgeText: {
    fontSize: 14,
  },
  activityTitle: {
    ...textStyles.label,
    marginBottom: spacing.xs,
  },
  activityBody: {
    ...textStyles.bodySmall,
  },
  tracksRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  trackPill: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.pill,
  },
  trackPillText: {
    ...textStyles.label,
  },
});
