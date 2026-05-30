/**
 * Chada — Reusable Screen Header
 * Consistent header layout with optional back button and title
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppStore } from '../store/useAppStore';
import { darkTheme, lightTheme, colors, spacing, textStyles } from '../theme';

interface ScreenHeaderProps {
  title: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
  onBackPress?: () => void;
  style?: ViewStyle;
}

export default function ScreenHeader({
  title,
  showBack = true,
  rightAction,
  onBackPress,
  style,
}: ScreenHeaderProps) {
  const navigation = useNavigation();
  const { isDarkMode } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;

  const handleBack = onBackPress || (() => navigation.goBack());

  return (
    <View style={[styles.header, { borderBottomColor: theme.border }, style]}>
      {showBack ? (
        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
          <Text style={[styles.backText, { color: colors.secondary }]}>← Back</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.placeholder} />
      )}
      <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
        {title}
      </Text>
      {rightAction ? (
        <View style={styles.rightAction}>{rightAction}</View>
      ) : (
        <View style={styles.placeholder} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.pageHorizontal,
    paddingVertical: spacing.md,
    borderBottomWidth: 0.5,
  },
  backBtn: {
    paddingVertical: spacing.xs,
    paddingRight: spacing.md,
  },
  backText: {
    ...textStyles.body,
    fontWeight: '600',
  },
  title: {
    ...textStyles.h3,
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 50,
  },
  rightAction: {
    minWidth: 50,
    alignItems: 'flex-end',
  },
});
