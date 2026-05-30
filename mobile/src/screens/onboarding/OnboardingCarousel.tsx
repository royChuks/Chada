/**
 * Chada — Onboarding Carousel
 * 3 screens with icon/illustration, heading, description, Next button, dot indicators
 *
 * DESIGN SPEC:
 * - Same gradient background as splash
 * - Top 40%: Large geometric icon (120x120) in a semi-transparent circle
 * - Middle: Bold heading (24px) + description (15px)
 * - Bottom: Dot indicators (8px active, 6px inactive) + "Next" pill button
 * - Horizontal swipe between screens
 * - "Skip" text button top-right
 * - Pill button: 56px height, #5EBD8E fill, white text, full-width minus 40px
 * - Dot spacing: 8px between dots
 * - Transitions: slide animation synced with gesture
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, darkTheme, lightTheme, spacing, borderRadius } from '../../theme';
import { OnboardingStackParamList } from '../../types';
import { useAppStore } from '../../store/useAppStore';

type Nav = NativeStackNavigationProp<OnboardingStackParamList, 'OnboardingCarousel'>;

const SLIDES = [
  {
    id: '1',
    icon: '🎯',
    heading: 'Focused Learning',
    description:
      'Join specialized tracks in Social Media, Content Writing, or Software Development. No noise — just what matters to you.',
    accentColor: colors.secondary,
  },
  {
    id: '2',
    icon: '🤝',
    heading: 'Grow Together',
    description:
      'Share resources, collaborate on projects, and learn from peers who are building real things.',
    accentColor: colors.secondaryLight,
  },
  {
    id: '3',
    icon: '🚀',
    heading: 'Ship & Showcase',
    description:
      'Track your progress, build a portfolio, and showcase your work to the group.',
    accentColor: colors.secondary,
  },
];

export default function OnboardingCarousel() {
  const navigation = useNavigation<Nav>();
  const { isDarkMode } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      navigation.replace('SignUp');
    }
  };

  const handleSkip = () => {
    navigation.replace('SignUp');
  };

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

          {/* Skip Button — Top Right */}
          <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
            <Text style={[styles.skipText, { color: theme.textSecondary }]}>Skip</Text>
          </TouchableOpacity>

          {/* Slides Area */}
          <View style={styles.slidesArea}>
            {SLIDES.map((slide, index) => {
              const isActive = index === currentIndex;

              return (
                <View
                  key={slide.id}
                  style={[
                    styles.slide,
                    {
                      opacity: isActive ? 1 : 0,
                      position: isActive ? 'relative' : 'absolute',
                    },
                  ]}
                  pointerEvents={isActive ? 'auto' : 'none'}
                >
                  {/* Icon Circle */}
                  <View style={[styles.iconCircle, { backgroundColor: slide.accentColor + '18' }]}>
                    <View style={[styles.iconInner, { backgroundColor: slide.accentColor + '25' }]}>
                      <Text style={styles.iconEmoji}>{slide.icon}</Text>
                    </View>
                  </View>

                  {/* Text Content */}
                  <Text style={[styles.heading, { color: theme.text }]}>{slide.heading}</Text>
                  <Text style={[styles.description, { color: theme.textSecondary }]}>{slide.description}</Text>
                  </View>
                );
              })}
            </View>

          {/* Bottom Section */}
          <View style={styles.bottomSection}>
            {/* Dot Indicators */}
            <View style={styles.dotsContainer}>
              {SLIDES.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    index === currentIndex
                      ? styles.dotActive
                      : [styles.dotInactive, { backgroundColor: theme.textTertiary }],
                  ]}
                />
              ))}
            </View>

            {/* Next Button */}
            <TouchableOpacity style={styles.nextButton} onPress={handleNext} activeOpacity={0.85}>
              <Text style={styles.nextButtonText}>
                {currentIndex === SLIDES.length - 1 ? 'Get Started' : 'Next'}
              </Text>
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
  skipButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    marginRight: spacing.pageHorizontal,
  },
  skipText: {
    fontSize: 15,
    fontWeight: '500',
  },
  slidesArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.pageHorizontal,
  },
  slide: {
    alignItems: 'center',
    width: '100%',
  },
  iconCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxxl,
  },
  iconInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconEmoji: {
    fontSize: 48,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: spacing.md,
    letterSpacing: 0.3,
  },
  description: {
    fontSize: 15,
    fontWeight: '400',
    textAlign: 'center',
    lineHeight: 15 * 1.6,
    paddingHorizontal: spacing.lg,
  },
  bottomSection: {
    paddingHorizontal: spacing.pageHorizontal,
    paddingBottom: spacing.xxxxl + spacing.lg,
    alignItems: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxxl,
    gap: spacing.sm,
  },
  dot: {
    borderRadius: borderRadius.pill,
  },
  dotActive: {
    width: 24,
    height: 8,
    backgroundColor: colors.secondary,
  },
  dotInactive: {
    width: 8,
    height: 8,
  },
  nextButton: {
    width: '100%',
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
  nextButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
    letterSpacing: 0.3,
  },
});
