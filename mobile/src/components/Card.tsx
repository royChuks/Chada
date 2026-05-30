/**
 * Chada — Reusable Card Component
 * Theme-aware card with shadow support
 */

import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { darkTheme, lightTheme, spacing, borderRadius, shadows as shadowTokens } from '../theme';

interface CardProps {
  children: React.ReactNode;
  shadow?: 'sm' | 'md' | 'lg';
  padding?: number;
  style?: ViewStyle;
}

export default function Card({
  children,
  shadow = 'sm',
  padding = spacing.cardPadding,
  style,
}: CardProps) {
  const { isDarkMode } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.card,
          padding,
          borderRadius: borderRadius.lg,
        },
        shadowTokens[shadow],
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.md,
  },
});
