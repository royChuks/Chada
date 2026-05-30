/**
 * Chada — Reusable Avatar Component
 * Circular avatar with initials fallback and status indicator
 */

import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, borderRadius } from '../theme';
import { getInitials, getStatusColor } from '../utils/formatting';

interface AvatarProps {
  name: string;
  size?: number;
  backgroundColor?: string;
  status?: 'online' | 'offline' | 'away';
  style?: ViewStyle;
}

export default function Avatar({
  name,
  size = 48,
  backgroundColor,
  status,
  style,
}: AvatarProps) {
  const bgColor = backgroundColor || colors.secondary;
  const initials = getInitials(name);
  const fontSize = size * 0.4;

  return (
    <View style={[styles.wrapper, style]}>
      <View
        style={[
          styles.avatar,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: bgColor,
          },
        ]}
      >
        <Text style={[styles.text, { fontSize }]}>{initials}</Text>
      </View>
      {status && (
        <View
          style={[
            styles.statusDot,
            {
              width: size * 0.25,
              height: size * 0.25,
              borderRadius: size * 0.125,
              backgroundColor: getStatusColor(status),
              borderWidth: size * 0.04,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: colors.white,
    fontWeight: '700',
  },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderColor: colors.white,
  },
});
