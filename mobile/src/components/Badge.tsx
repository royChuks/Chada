/**
 * Chada — Reusable Badge Component
 * Status/level/track pill badges
 */

import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, spacing, borderRadius } from '../theme';

interface BadgeProps {
  text: string;
  color?: string;
  backgroundColor?: string;
  icon?: string;
  style?: ViewStyle;
}

export default function Badge({
  text,
  color = colors.secondary,
  backgroundColor = colors.secondary + '18',
  icon,
  style,
}: BadgeProps) {
  return (
    <View style={[styles.badge, { backgroundColor }, style]}>
      {icon && <Text style={styles.icon}>{icon}</Text>}
      <Text style={[styles.text, { color }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.pill,
  },
  icon: {
    fontSize: 12,
    marginRight: spacing.xs,
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
  },
});
