/**
 * Chada — Splash / Welcome Screen
 * Logo centered, app name, gradient background, tagline
 *
 * DESIGN SPEC:
 * - Full-screen gradient: #0A2A2A → #0D3B3B (top to bottom)
 * - Logo: 80x80 centered, white/secondary accent
 * - App name "Chada": 32px bold, white, 16px below logo
 * - Tagline: 15px regular, white 70% opacity, 8px below name
 * - Auto-advance after 2.5s or tap to continue
 * - Fade-in animation on mount (logo + text staggered)
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Image,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, darkTheme, lightTheme, spacing } from '../../theme';
import { OnboardingStackParamList } from '../../types';
import { useAppStore } from '../../store/useAppStore';

type Nav = NativeStackNavigationProp<OnboardingStackParamList, 'Splash'>;

export default function SplashScreen() {
  const navigation = useNavigation<Nav>();
  const { isDarkMode } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;
  const fadeLogo = useRef(new Animated.Value(0)).current;
  const fadeName = useRef(new Animated.Value(0)).current;
  const fadeTagline = useRef(new Animated.Value(0)).current;
  const scaleLogo = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    // Staggered fade-in animation
    Animated.sequence([
      Animated.parallel([
        Animated.spring(scaleLogo, {
          toValue: 1,
          tension: 40,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(fadeLogo, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(fadeName, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(fadeTagline, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto-advance after delay
    const timer = setTimeout(() => {
      navigation.replace('OnboardingCarousel');
    }, 2800);

    return () => clearTimeout(timer);
  }, []);

  const handlePress = () => {
    navigation.replace('OnboardingCarousel');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[darkTheme.backgroundGradient[0], darkTheme.backgroundGradient[1]]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        <TouchableOpacity
          style={styles.content}
          activeOpacity={0.9}
          onPress={handlePress}
        >
          {/* Logo Mark */}
          <Animated.View
            style={[
              styles.logoContainer,
              {
                opacity: fadeLogo,
                transform: [{ scale: scaleLogo }],
              },
            ]}
          >
            <Image
              source={require('../../../assets/Chada-logo.png')}
              style={styles.logo}
              resizeMode="cover"
            />
          </Animated.View>

          {/* App Name */}
          <Animated.Text
            style={[styles.appName, { opacity: fadeName, color: theme.text }]}
          >
            Chada
          </Animated.Text>

          {/* Tagline */}
          <Animated.Text
            style={[styles.tagline, { opacity: fadeTagline, color: theme.textSecondary }]}
          >
            Learn. Build. Grow together.
          </Animated.Text>
        </TouchableOpacity>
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
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.pageHorizontal,
  },
  logoContainer: {
    marginBottom: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  appName: {
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  tagline: {
    fontSize: 15,
    fontWeight: '400',
    letterSpacing: 0.3,
  },
});
