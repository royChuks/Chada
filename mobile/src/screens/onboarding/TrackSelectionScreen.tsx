/**
 * Chada — Track Selection Screen
 * "Choose Your Track" heading, 3 selectable track cards, Continue button
 *
 * DESIGN SPEC:
 * - Dark gradient background
 * - Heading: 28px bold, white, left-aligned, 24px top margin
 * - Subtitle: 15px, white 70%, 8px below heading
 * - Track cards: 3 cards stacked vertically
 *   - Height: auto, min 100px
 *   - Default: rgba(255,255,255,0.06) bg, 1px rgba(255,255,255,0.08) border
 *   - Selected: rgba(94,189,142,0.15) bg, 2px #5EBD8E border
 *   - Corner radius: 16px
 *   - Padding: 20px
 *   - Layout: icon (48x48 in colored circle) left, title + description right
 *   - Icon circle: 56x56, track color at 15% opacity
 *   - Title: 17px semibold, white
 *   - Description: 14px regular, white 60%
 *   - Check indicator: top-right corner, 24x24 circle
 *     - Default: hidden or rgba(255,255,255,0.1) border only
 *     - Selected: #5EBD8E fill with white checkmark
 * - Gap between cards: 12px
 * - Continue button: 56px pill, #5EBD8E fill, full width
 *   - Disabled state: opacity 0.5, no shadow
 *   - Enabled: full opacity + shadow
 * - Button sits 24px above bottom safe area
 * - Multi-select: user can choose 1+ tracks
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, darkTheme, lightTheme, spacing, borderRadius } from '../../theme';
import { OnboardingStackParamList, TrackId } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { TRACK_INFO, SERVICE_CATEGORIES } from '../../utils/mockData';

type Nav = NativeStackNavigationProp<OnboardingStackParamList, 'TrackSelection'>;

export default function TrackSelectionScreen() {
  const navigation = useNavigation<Nav>();
  const { onbSelectedTracks, setOnbSelectedTracks, onbSelectedCategories, isDarkMode } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;
  const [selectedTracks, setSelectedTracks] = useState<Set<TrackId>>(new Set(onbSelectedTracks));

  // Only show categories the user selected on SignUp
  const filteredCategories = SERVICE_CATEGORIES.filter(
    (cat) => onbSelectedCategories.length === 0 || onbSelectedCategories.includes(cat.id)
  );

  const toggleTrack = (id: TrackId) => {
    setSelectedTracks((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleContinue = () => {
    if (selectedTracks.size > 0) {
      setOnbSelectedTracks(Array.from(selectedTracks));
      navigation.navigate('ProfileSetup');
    }
  };

  const isSelected = (id: TrackId) => selectedTracks.has(id);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[theme.backgroundGradient[0], theme.backgroundGradient[1]]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} translucent backgroundColor="transparent" />

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <Text style={[styles.heading, { color: theme.text }]}>Choose Your Track</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Select one or more areas you want to focus on
            </Text>

            {/* Track Cards by Category */}
            {filteredCategories.map((category) => (
              <View key={category.id} style={styles.categorySection}>
                <Text style={styles.categoryTitle}>
                  {category.id === 'tech' ? '🛠️' : '💰'} {category.name}
                </Text>

                <View style={styles.cardsContainer}>
                  {category.services.map((trackId: TrackId) => {
                    const selected = isSelected(trackId);
                    const info = TRACK_INFO[trackId];

                    return (
                      <TouchableOpacity
                        key={trackId}
                        style={[
                          styles.trackCard,
                          {
                            backgroundColor: selected
                              ? 'rgba(94,189,142,0.12)'
                              : theme.surface,
                            borderColor: selected
                              ? colors.secondary
                              : theme.border,
                          },
                        ]}
                        onPress={() => toggleTrack(trackId)}
                        activeOpacity={0.7}
                      >
                        {/* Icon */}
                        <View
                          style={[
                            styles.iconCircle,
                            { backgroundColor: info.color + '18' },
                          ]}
                        >
                          <Text style={styles.trackIcon}>{info.icon}</Text>
                        </View>

                        {/* Info */}
                        <View style={styles.trackInfo}>
                          <Text style={[styles.trackName, { color: theme.text }]}>{info.name}</Text>
                          <Text style={[styles.trackDesc, { color: theme.textSecondary }]}>{info.description}</Text>
                        </View>

                        {/* Check Indicator */}
                        <View
                          style={[
                            styles.checkCircle,
                            {
                              borderColor: selected
                                ? colors.secondary
                                : theme.textTertiary,
                              backgroundColor: selected
                                ? colors.secondary
                                : 'transparent',
                            },
                          ]}
                        >
                          {selected && <Text style={styles.checkmark}>✓</Text>}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            ))}
          </ScrollView>

          {/* Continue Button — Fixed Bottom */}
          <View style={styles.bottomBar}>
            <TouchableOpacity
              style={[
                styles.continueButton,
                selectedTracks.size === 0 && styles.continueButtonDisabled,
              ]}
              onPress={handleContinue}
              activeOpacity={0.85}
              disabled={selectedTracks.size === 0}
            >
              <Text style={styles.continueButtonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageHorizontal,
    paddingTop: spacing.xxxl,
    paddingBottom: 120,
  },
  heading: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '400',
    marginBottom: spacing.xxxl,
  },
  categorySection: {
    marginBottom: spacing.xxl,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.secondary,
    marginBottom: spacing.lg,
  },
  cardsContainer: {
    gap: spacing.cardGap,
  },
  trackCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.lg,
  },
  trackIcon: {
    fontSize: 26,
  },
  trackInfo: {
    flex: 1,
  },
  trackName: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: spacing.xxs,
  },
  trackDesc: {
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 14 * 1.4,
  },
  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.md,
  },
  checkmark: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.white,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.pageHorizontal,
    paddingBottom: spacing.xxxxl,
    paddingTop: spacing.lg,
  },
  continueButton: {
    height: 56,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  continueButtonDisabled: {
    opacity: 0.4,
    shadowOpacity: 0,
    elevation: 0,
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
    letterSpacing: 0.3,
  },
});
