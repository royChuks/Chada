/**
 * Chada — Track Detail Screen
 * Tabs: Resources, Courses, Members
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppStore } from '../../store/useAppStore';
import { darkTheme, lightTheme, colors, spacing, borderRadius, shadows, textStyles } from '../../theme';
import { RootStackParamList, TrackId } from '../../types';
import { TRACK_INFO, LEVEL_LABELS } from '../../utils/mockData';
import { getTypeColor, getLevelColor, getStatusColor } from '../../utils/formatting';
import BackButton from '../../components/BackButton';

type Route = RouteProp<RootStackParamList, 'TrackDetail'>;
type Nav = NativeStackNavigationProp<RootStackParamList>;

type Tab = 'resources' | 'courses' | 'members';

export default function TrackDetailScreen() {
  const { isDarkMode, members, resources, courses } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;
  const route = useRoute<Route>();
  const navigation = useNavigation<Nav>();
  const [activeTab, setActiveTab] = useState<Tab>('resources');

  const trackId = route.params.trackId;
  const trackInfo = TRACK_INFO[trackId];

  const trackResources = resources.filter((r) => r.trackId === trackId);
  const trackCourses = courses.filter((c) => c.trackId === trackId);
  const trackMembers = members.filter((m) => m.tracks.includes(trackId));

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'resources', label: 'Resources', count: trackResources.length },
    { key: 'courses', label: 'Courses', count: trackCourses.length },
    { key: 'members', label: 'Members', count: trackMembers.length },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <BackButton onPress={() => navigation.goBack()} />

        {/* Header */}
        <View style={styles.header}>
          <View style={[styles.iconWrap, { backgroundColor: trackInfo.color + '20' }]}>
            <Text style={styles.trackIcon}>{trackInfo.icon}</Text>
          </View>
          <Text style={[styles.title, { color: theme.text }]}>{trackInfo.name}</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>{trackInfo.description}</Text>
          <View style={styles.statsRow}>
            <View style={[styles.stat, { backgroundColor: theme.card }]}>
              <Text style={[styles.statValue, { color: colors.secondary }]}>{trackInfo.memberCount}</Text>
              <Text style={[styles.statLabel, { color: theme.textTertiary }]}>Members</Text>
            </View>
            <View style={[styles.stat, { backgroundColor: theme.card }]}>
              <Text style={[styles.statValue, { color: colors.secondary }]}>{trackResources.length}</Text>
              <Text style={[styles.statLabel, { color: theme.textTertiary }]}>Resources</Text>
            </View>
            <View style={[styles.stat, { backgroundColor: theme.card }]}>
              <Text style={[styles.statValue, { color: colors.secondary }]}>{trackCourses.length}</Text>
              <Text style={[styles.statLabel, { color: theme.textTertiary }]}>Courses</Text>
            </View>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, activeTab === tab.key && { backgroundColor: colors.secondary + '20' }]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: activeTab === tab.key ? colors.secondary : theme.textSecondary },
                ]}
              >
                {tab.label} ({tab.count})
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab Content */}
        {activeTab === 'resources' && (
          <View>
            {trackResources.length === 0 ? (
              <View style={[styles.empty, { backgroundColor: theme.card }]}>
                <Text style={[styles.emptyIcon, { color: theme.textTertiary }]}>📄</Text>
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  No resources shared yet
                </Text>
              </View>
            ) : (
              trackResources.map((resource) => (
                <TouchableOpacity
                  key={resource.id}
                  style={[styles.resourceCard, { backgroundColor: theme.card }, shadows.sm]}
                  onPress={() => Linking.openURL(resource.url)}
                >
                  <View style={styles.resourceHeader}>
                    <View style={[styles.resourceTypeBadge, { backgroundColor: getTypeColor(resource.type) + '20' }]}>
                      <Text style={[styles.resourceTypeText, { color: getTypeColor(resource.type) }]}>
                        {resource.type.toUpperCase()}
                      </Text>
                    </View>
                    <Text style={[styles.resourceArrow, { color: theme.textTertiary }]}>↗</Text>
                  </View>
                  <Text style={[styles.resourceTitle, { color: theme.text }]}>{resource.title}</Text>
                  <Text style={[styles.resourceDesc, { color: theme.textSecondary }]} numberOfLines={2}>
                    {resource.description}
                  </Text>
                </TouchableOpacity>
              ))
            )}
          </View>
        )}

        {activeTab === 'courses' && (
          <View>
            {trackCourses.length === 0 ? (
              <View style={[styles.empty, { backgroundColor: theme.card }]}>
                <Text style={[styles.emptyIcon, { color: theme.textTertiary }]}>📚</Text>
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  No courses available yet
                </Text>
              </View>
            ) : (
              trackCourses.map((course) => (
                <TouchableOpacity
                  key={course.id}
                  style={[styles.courseCard, { backgroundColor: theme.card }, shadows.sm]}
                  onPress={() => Linking.openURL(course.channelLink)}
                >
                  <Text style={[styles.courseTitle, { color: theme.text }]}>{course.title}</Text>
                  <Text style={[styles.courseDesc, { color: theme.textSecondary }]} numberOfLines={2}>
                    {course.description}
                  </Text>
                  <View style={styles.courseMeta}>
                    <Text style={[styles.courseModules, { color: theme.textTertiary }]}>
                      {course.modules.length} modules
                    </Text>
                    <View style={[styles.joinBadge, { backgroundColor: colors.secondary + '20' }]}>
                      <Text style={[styles.joinText, { color: colors.secondary }]}>Join Channel →</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </View>
        )}

        {activeTab === 'members' && (
          <View>
            {trackMembers.map((member) => (
              <TouchableOpacity
                key={member.id}
                style={[styles.memberCard, { backgroundColor: theme.card }, shadows.sm]}
                onPress={() => navigation.navigate('MemberProfile', { memberId: member.id })}
              >
                <View style={[styles.memberAvatar, { backgroundColor: getLevelColor(member.level) }]}>
                  <Text style={styles.memberAvatarText}>{member.name[0]}</Text>
                </View>
                <View style={styles.memberInfo}>
                  <Text style={[styles.memberName, { color: theme.text }]}>{member.name}</Text>
                  <Text style={[styles.memberLevel, { color: theme.textSecondary }]}>
                    {LEVEL_LABELS[member.level]} · {member.xp} XP
                  </Text>
                </View>
                <View style={[styles.statusDot, { backgroundColor: getStatusColor(member.status) }]} />
              </TouchableOpacity>
            ))}
          </View>
        )}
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
  backBtn: {
    marginBottom: spacing.lg,
  },
  backText: {
    ...textStyles.body,
    fontWeight: '600',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  trackIcon: {
    fontSize: 36,
  },
  title: {
    ...textStyles.h1,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...textStyles.body,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  statValue: {
    ...textStyles.h3,
    marginBottom: spacing.xs,
  },
  statLabel: {
    ...textStyles.caption,
  },
  tabs: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xxl,
  },
  tab: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
  },
  tabText: {
    ...textStyles.label,
    fontSize: 13,
  },
  // Resources
  resourceCard: {
    padding: spacing.cardPadding,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  resourceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  resourceTypeBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.pill,
  },
  resourceTypeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  resourceArrow: {
    fontSize: 16,
  },
  resourceTitle: {
    ...textStyles.label,
    marginBottom: spacing.xs,
  },
  resourceDesc: {
    ...textStyles.bodySmall,
  },
  // Courses
  courseCard: {
    padding: spacing.cardPadding,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  courseTitle: {
    ...textStyles.h3,
    marginBottom: spacing.sm,
  },
  courseDesc: {
    ...textStyles.body,
    marginBottom: spacing.md,
  },
  courseMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  courseModules: {
    ...textStyles.caption,
  },
  joinBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.pill,
  },
  joinText: {
    ...textStyles.label,
    fontSize: 12,
  },
  // Members
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.cardPadding,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  memberAvatar: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  memberAvatarText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 16,
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    ...textStyles.label,
    marginBottom: spacing.xs,
  },
  memberLevel: {
    ...textStyles.caption,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: borderRadius.pill,
  },
  // Empty state
  empty: {
    padding: spacing.xxxxl,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: spacing.md,
  },
  emptyText: {
    ...textStyles.body,
  },
});
