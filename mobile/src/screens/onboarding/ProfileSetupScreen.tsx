/**
 * Chada — Profile Setup Screen
 * Avatar placeholder, name input, bio textarea, Complete Setup button
 *
 * DESIGN SPEC:
 * - Dark gradient background
 * - Heading: 24px bold, white, centered, 16px below safe area
 * - Avatar section:
 *   - 96x96 circular placeholder, rgba(255,255,255,0.08) bg
 *   - Camera icon overlay: 28x28 circle, #5EBD8E, bottom-right positioned (offset -4px)
 *   - Camera icon: white, 14px
 *   - Subtle dashed border when empty: 1.5px rgba(255,255,255,0.2)
 * - Name input: same style as SignUp inputs
 *   - 56px height, 16px radius, semi-transparent bg
 *   - Label above: 13px medium, white 60%
 * - Bio textarea:
 *   - Label above: 13px medium, white 60%
 *   - Height: 120px
 *   - Same visual style as inputs but multiline
 *   - Top-aligned text
 *   - Character count: 12px, white 30%, right-aligned, below textarea
 *   - Max 200 characters
 * - "Complete Setup" button: 56px pill, #5EBD8E fill
 * - Generous spacing: 20px between sections
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, darkTheme, lightTheme, spacing, borderRadius } from '../../theme';
import { OnboardingStackParamList } from '../../types';
import { useAppStore } from '../../store/useAppStore';

type Nav = NativeStackNavigationProp<OnboardingStackParamList, 'ProfileSetup'>;

const MAX_BIO_LENGTH = 200;

export default function ProfileSetupScreen() {
  const navigation = useNavigation<Nav>();
  const { isDarkMode,
    onbName: storeName,
    onbBio: storeBio,
    onbSelectedTracks,
    setOnbBio,
    setOnbName,
    setOnbAvatar,
    setCurrentUser,
    updateProfile,
    setOnboardingComplete,
    clearOnboardingData,
  } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;
  const [name, setName] = useState(storeName);
  const [bio, setBio] = useState(storeBio);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleComplete = () => {
    // Persist to store state
    setOnbName(name.trim());
    setOnbBio(bio.trim());

    // Create/update the member profile
    const userId = 'user-1';
    setCurrentUser(userId);
    updateProfile(userId, {
      name: name.trim() || 'You',
      bio: bio.trim() || 'Learning with Chada.',
      tracks: onbSelectedTracks,
    });
    setOnboardingComplete();
    clearOnboardingData();
  };

  const handleSkip = () => {
    const userId = 'user-1';
    setCurrentUser(userId);
    updateProfile(userId, {
      name: storeName || 'You',
      bio: storeBio || 'Learning with Chada.',
      tracks: onbSelectedTracks,
    });
    setOnboardingComplete();
    clearOnboardingData();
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

          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Heading */}
              <Text style={[styles.heading, { color: theme.text }]}>Set Up Your Profile</Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                Tell the group a bit about yourself
              </Text>

              {/* Avatar Section */}
              <View style={styles.avatarSection}>
                <TouchableOpacity
                  style={[
                    styles.avatarPlaceholder,
                    {
                      backgroundColor: theme.surface,
                      borderColor: theme.border,
                    },
                  ]}
                  activeOpacity={0.7}
                >
                  <Text style={styles.avatarPlaceholderIcon}>👤</Text>
                  <View style={[styles.cameraIcon, { borderColor: theme.backgroundGradient[1] }]}>
                    <Text style={styles.cameraText}>📷</Text>
                  </View>
                </TouchableOpacity>
                <Text style={[styles.avatarHint, { color: theme.textTertiary }]}>Tap to add a photo</Text>
              </View>

              {/* Name Input */}
              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Your Name</Text>
                <View
                  style={[
                    styles.inputContainer,
                    {
                      backgroundColor: theme.surface,
                      borderColor: focusedField === 'name' ? colors.secondary : theme.border,
                    },
                  ]}
                >
                  <Text style={styles.inputIcon}>👤</Text>
                  <TextInput
                    style={[styles.input, { color: theme.text }]}
                    placeholder="Enter your name"
                    placeholderTextColor={theme.textTertiary}
                    value={name}
                    onChangeText={setName}
                    onFocus={() => setFocusedField('name')}
                    onBlur={() => setFocusedField(null)}
                    autoCapitalize="words"
                  />
                </View>
              </View>

              {/* Bio Textarea */}
              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Short Bio</Text>
                <View
                  style={[
                    styles.inputContainer,
                    styles.textareaContainer,
                    {
                      backgroundColor: theme.surface,
                      borderColor: focusedField === 'bio' ? colors.secondary : theme.border,
                    },
                  ]}
                >
                  <TextInput
                    style={[styles.textarea, { color: theme.text }]}
                    placeholder="What are you working on? What are you learning?"
                    placeholderTextColor={theme.textTertiary}
                    value={bio}
                    onChangeText={(text) => {
                      if (text.length <= MAX_BIO_LENGTH) {
                        setBio(text);
                      }
                    }}
                    onFocus={() => setFocusedField('bio')}
                    onBlur={() => setFocusedField(null)}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                  />
                </View>
                <Text style={[styles.charCount, { color: theme.textTertiary }]}>
                  {bio.length}/{MAX_BIO_LENGTH}
                </Text>
              </View>

              {/* Complete Setup Button */}
              <TouchableOpacity
                style={styles.completeButton}
                onPress={handleComplete}
                activeOpacity={0.85}
              >
                <Text style={styles.completeButtonText}>Complete Setup</Text>
              </TouchableOpacity>

              {/* Skip Link */}
              <TouchableOpacity style={styles.skipLink} onPress={handleSkip}>
                <Text style={[styles.skipText, { color: theme.textTertiary }]}>Skip for now</Text>
              </TouchableOpacity>
            </ScrollView>
          </KeyboardAvoidingView>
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
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.pageHorizontal,
    paddingTop: spacing.xxxl,
    paddingBottom: spacing.xxxxl,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '400',
    textAlign: 'center',
    marginBottom: spacing.xxxl,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: spacing.xxxl,
  },
  avatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  avatarPlaceholderIcon: {
    fontSize: 36,
    opacity: 0.4,
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  cameraText: {
    fontSize: 14,
  },
  avatarHint: {
    fontSize: 13,
    fontWeight: '400',
  },
  fieldGroup: {
    marginBottom: spacing.xl,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: spacing.sm,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
    paddingHorizontal: spacing.lg,
  },
  inputIcon: {
    fontSize: 18,
    marginRight: spacing.md,
    opacity: 0.5,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '400',
    padding: 0,
  },
  textareaContainer: {
    height: 120,
    alignItems: 'flex-start',
    paddingTop: spacing.lg,
  },
  textarea: {
    flex: 1,
    width: '100%',
    fontSize: 15,
    fontWeight: '400',
    padding: 0,
    lineHeight: 15 * 1.5,
  },
  charCount: {
    fontSize: 12,
    fontWeight: '400',
    textAlign: 'right',
    marginTop: spacing.xs,
  },
  completeButton: {
    height: 56,
    borderRadius: borderRadius.pill,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  completeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
    letterSpacing: 0.3,
  },
  skipLink: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '400',
  },
});
