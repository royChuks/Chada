/**
 * Chada Design System — Color Tokens
 * Deep teal/green primary with soft mint accents
 */

export const colors = {
  // Core palette
  primary: '#0A3D3D',
  primaryLight: '#0D4F4F',
  primaryDark: '#082E2E',
  secondary: '#5EBD8E',
  secondaryLight: '#7ECFA6',
  secondaryDark: '#4AA07A',

  // Semantic
  success: '#5EBD8E',
  warning: '#F5A623',
  error: '#E74C3C',
  info: '#5EBD8E',

  // Neutral
  white: '#FFFFFF',
  black: '#000000',
  gray50: '#F8FAFA',
  gray100: '#F0F4F4',
  gray200: '#E0E8E8',
  gray300: '#C4D0D0',
  gray400: '#94A8A8',
  gray500: '#6B8080',
  gray600: '#4A6060',
  gray700: '#354848',
  gray800: '#243535',
  gray900: '#1A2828',

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.25)',
} as const;

export const darkTheme = {
  background: '#0A2A2A',
  backgroundGradient: ['#0A2A2A', '#0D3B3B'] as const,
  surface: 'rgba(255, 255, 255, 0.08)',
  surfaceElevated: 'rgba(255, 255, 255, 0.12)',
  surfaceBorder: 'rgba(255, 255, 255, 0.1)',
  text: '#FFFFFF',
  textSecondary: 'rgba(255, 255, 255, 0.7)',
  textTertiary: 'rgba(255, 255, 255, 0.45)',
  textInverse: '#1A2828',
  icon: 'rgba(255, 255, 255, 0.7)',
  iconActive: '#5EBD8E',
  border: 'rgba(255, 255, 255, 0.1)',
  card: 'rgba(255, 255, 255, 0.08)',
  tabBar: '#0A2A2A',
  tabBarInactive: 'rgba(255, 255, 255, 0.4)',
  tabBarActive: '#5EBD8E',
  statusBar: 'light',
} as const;

export const lightTheme = {
  background: '#FFFFFF',
  backgroundGradient: ['#F8FAFA', '#FFFFFF'] as const,
  surface: 'rgba(10, 61, 61, 0.04)',
  surfaceElevated: '#FFFFFF',
  surfaceBorder: 'rgba(10, 61, 61, 0.08)',
  text: '#1A2828',
  textSecondary: '#4A6060',
  textTertiary: '#94A8A8',
  textInverse: '#FFFFFF',
  icon: '#4A6060',
  iconActive: '#0A3D3D',
  border: 'rgba(10, 61, 61, 0.1)',
  card: '#FFFFFF',
  tabBar: '#FFFFFF',
  tabBarInactive: '#94A8A8',
  tabBarActive: '#0A3D3D',
  statusBar: 'dark',
} as const;

export type ThemeColors = typeof darkTheme;
