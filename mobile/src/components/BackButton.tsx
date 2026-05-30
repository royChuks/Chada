/**
 * Chada — Reusable Back Button
 */

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, spacing, textStyles } from '../theme';

interface BackButtonProps {
  onPress: () => void;
  style?: ViewStyle;
}

export default function BackButton({ onPress, style }: BackButtonProps) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.backBtn, style]}>
      <Text style={styles.backText}>← Back</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    marginBottom: spacing.lg,
  },
  backText: {
    ...textStyles.body,
    fontWeight: '600',
    color: colors.secondary,
  },
});
