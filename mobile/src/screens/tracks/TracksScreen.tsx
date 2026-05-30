/**
 * Chada — Tracks Screen
 * Browse services organized by category
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppStore } from '../../store/useAppStore';
import { darkTheme, lightTheme, colors, spacing, borderRadius, shadows, textStyles } from '../../theme';
import { RootStackParamList, TrackId } from '../../types';
import { TRACK_INFO, SERVICE_CATEGORIES } from '../../utils/mockData';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export default function TracksScreen() {
  const { isDarkMode, members, resources, courses } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;
  const navigation = useNavigation<Nav>();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.text }]}>All Services</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Explore services to find resources, courses, and members
        </Text>

        {SERVICE_CATEGORIES.map((category) => (
          <View key={category.id} style={styles.categorySection}>
            {/* Category Header */}
            <View style={styles.categoryHeader}>
              <Text style={[styles.categoryTitle, { color: theme.text }]}>
                {category.id === 'tech' ? '🛠️' : '💰'} {category.name}
              </Text>
              <Text style={[styles.categoryCount, { color: theme.textTertiary }]}>
                {category.services.length} services
              </Text>
            </View>

            {/* Service Cards */}
            {category.services.map((trackId: TrackId) => {
              const info = TRACK_INFO[trackId];
              const trackMembers = members.filter((m) => m.tracks.includes(trackId));
              const trackResources = resources.filter((r) => r.trackId === trackId);
              const trackCourses = courses.filter((c) => c.trackId === trackId);

              return (
                <TouchableOpacity
                  key={trackId}
                  style={[styles.trackCard, { backgroundColor: theme.card }, shadows.md]}
                  onPress={() => navigation.navigate('TrackDetail', { trackId })}
                >
                  <View style={[styles.iconWrap, { backgroundColor: info.color + '20' }]}>
                    <Text style={styles.trackIcon}>{info.icon}</Text>
                  </View>
                  <View style={styles.trackInfo}>
                    <Text style={[styles.trackName, { color: theme.text }]}>{info.name}</Text>
                    <Text style={[styles.trackDesc, { color: theme.textSecondary }]} numberOfLines={1}>
                      {info.description}
                    </Text>
                    <View style={styles.trackStats}>
                      <Text style={[styles.trackStat, { color: theme.textTertiary }]}>
                        {trackMembers.length} members
                      </Text>
                      <Text style={[styles.trackDot, { color: theme.textTertiary }]}>·</Text>
                      <Text style={[styles.trackStat, { color: theme.textTertiary }]}>
                        {trackResources.length} resources
                      </Text>
                      <Text style={[styles.trackDot, { color: theme.textTertiary }]}>·</Text>
                      <Text style={[styles.trackStat, { color: theme.textTertiary }]}>
                        {trackCourses.length} courses
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.arrow, { color: theme.textTertiary }]}>→</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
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
  title: {
    ...textStyles.h1,
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...textStyles.body,
    marginBottom: spacing.xxl,
  },
  categorySection: {
    marginBottom: spacing.xxl,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  categoryTitle: {
    ...textStyles.h3,
  },
  categoryCount: {
    ...textStyles.caption,
  },
  trackCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    marginBottom: spacing.md,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.lg,
  },
  trackIcon: {
    fontSize: 28,
  },
  trackInfo: {
    flex: 1,
  },
  trackName: {
    ...textStyles.h3,
    marginBottom: spacing.xs,
  },
  trackDesc: {
    ...textStyles.bodySmall,
    marginBottom: spacing.xs,
  },
  trackStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trackStat: {
    ...textStyles.caption,
  },
  trackDot: {
    ...textStyles.caption,
    marginHorizontal: spacing.xs,
  },
  arrow: {
    fontSize: 20,
    marginLeft: spacing.sm,
  },
});
