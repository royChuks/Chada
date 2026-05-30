/**
 * Chada — Sign Up Screen
 * Name, email, password, category selection with validation
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppStore } from '../../store/useAppStore';
import { darkTheme, lightTheme, colors, spacing, borderRadius, textStyles } from '../../theme';
import { OnboardingStackParamList, ServiceCategory } from '../../types';
import { SERVICE_CATEGORIES } from '../../utils/mockData';

type Nav = NativeStackNavigationProp<OnboardingStackParamList, 'SignUp'>;

const CATEGORY_INFO: Record<ServiceCategory, { icon: string; description: string }> = {
  tech: {
    icon: '🛠️',
    description: 'Web dev, app dev, design, AI, and more',
  },
  money: {
    icon: '💰',
    description: 'Freelancing, digital products, e-commerce, and more',
  },
};

export default function SignUpScreen() {
  const navigation = useNavigation<Nav>();
  const { setOnbName, setOnbEmail, setOnbPassword, setOnbSelectedCategories, isDarkMode } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<ServiceCategory[]>([]);
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; categories?: string }>({});

  const validate = () => {
    const newErrors: typeof errors = {};
    if (!name.trim()) newErrors.name = 'Name is required';
    if (!email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Enter a valid email';
    if (!password.trim()) newErrors.password = 'Password is required';
    else if (password.length < 6) newErrors.password = 'At least 6 characters';
    if (selectedCategories.length === 0) newErrors.categories = 'Select at least one category';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const toggleCategory = (cat: ServiceCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
    if (errors.categories) setErrors((prev) => ({ ...prev, categories: undefined }));
  };

  const handleSignUp = () => {
    if (!validate()) return;

    // Persist onboarding data to Zustand store
    setOnbName(name.trim());
    setOnbEmail(email.trim());
    setOnbPassword(password.trim());
    setOnbSelectedCategories(selectedCategories);

    // Navigate to TrackSelection
    navigation.navigate('TrackSelection');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <Image
            source={require('../../../assets/Chada-logo.png')}
            style={styles.logo}
            resizeMode="cover"
          />
          <Text style={[styles.title, { color: theme.text }]}>Join Chada</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Create your account to get started
          </Text>

          {/* Name */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.text }]}>Full Name</Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text },
                errors.name && styles.inputError,
              ]}
              placeholder="Enter your name"
              placeholderTextColor={theme.textTertiary}
              value={name}
              onChangeText={(t) => {
                setName(t);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              autoCapitalize="words"
            />
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
          </View>

          {/* Email */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.text }]}>Email</Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text },
                errors.email && styles.inputError,
              ]}
              placeholder="you@example.com"
              placeholderTextColor={theme.textTertiary}
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
          </View>

          {/* Password */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.text }]}>Password</Text>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: theme.surface, borderColor: theme.border, color: theme.text },
                errors.password && styles.inputError,
              ]}
              placeholder="At least 6 characters"
              placeholderTextColor={theme.textTertiary}
              value={password}
              onChangeText={(t) => {
                setPassword(t);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              secureTextEntry
            />
            {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
          </View>

          {/* Category Selection */}
          <View style={styles.field}>
            <Text style={[styles.label, { color: theme.text }]}>What do you want to learn?</Text>
            <Text style={[styles.hint, { color: theme.textSecondary }]}>
              Choose one or more categories
            </Text>
            {errors.categories && <Text style={styles.errorText}>{errors.categories}</Text>}

            {SERVICE_CATEGORIES.map((cat) => {
              const isCatSelected = selectedCategories.includes(cat.id);
              const info = CATEGORY_INFO[cat.id];
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryCard,
                    {
                      backgroundColor: isCatSelected ? colors.secondary + '18' : theme.surface,
                      borderColor: isCatSelected ? colors.secondary : theme.border,
                    },
                  ]}
                  onPress={() => toggleCategory(cat.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.categoryCardLeft}>
                    <Text style={styles.categoryIcon}>{info.icon}</Text>
                    <View style={styles.categoryInfo}>
                      <Text style={[styles.categoryName, { color: theme.text }]}>
                        {cat.name}
                      </Text>
                      <Text style={[styles.categoryDesc, { color: theme.textSecondary }]}>
                        {info.description}
                      </Text>
                    </View>
                  </View>
                  {isCatSelected && <Text style={styles.checkmark}>✓</Text>}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Sign Up Button */}
          <TouchableOpacity style={styles.signUpBtn} onPress={handleSignUp} activeOpacity={0.8}>
            <Text style={styles.signUpBtnText}>Create Account</Text>
          </TouchableOpacity>

          {/* Login Link */}
          <TouchableOpacity style={styles.loginLink}>
            <Text style={[styles.loginText, { color: theme.textTertiary }]}>
              Already have an account? <Text style={styles.loginBold}>Sign In</Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: spacing.pageHorizontal,
    paddingBottom: spacing.xxxxl,
    paddingTop: spacing.lg,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignSelf: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    ...textStyles.h1,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    ...textStyles.body,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
  field: {
    marginBottom: spacing.lg,
  },
  label: {
    ...textStyles.label,
    marginBottom: spacing.sm,
  },
  hint: {
    ...textStyles.caption,
    marginBottom: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: 15,
  },
  inputError: {
    borderColor: colors.error,
  },
  errorText: {
    ...textStyles.caption,
    color: colors.error,
    marginTop: spacing.xs,
  },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.xl,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
    marginBottom: spacing.md,
  },
  categoryCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    fontSize: 32,
    marginRight: spacing.lg,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: spacing.xxs,
  },
  categoryDesc: {
    fontSize: 13,
    fontWeight: '400',
  },
  checkmark: {
    color: colors.secondary,
    fontSize: 20,
    fontWeight: '700',
    marginLeft: spacing.md,
  },
  signUpBtn: {
    backgroundColor: colors.secondary,
    paddingVertical: spacing.lg,
    borderRadius: borderRadius.pill,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  signUpBtnText: {
    ...textStyles.button,
    color: colors.primaryDark,
  },
  loginLink: {
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  loginText: {
    ...textStyles.body,
  },
  loginBold: {
    color: colors.secondary,
    fontWeight: '600',
  },
});
