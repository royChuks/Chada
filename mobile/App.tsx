/**
 * Chada — App Entry Point
 * AI Learning Group Internal Hub
 */

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { useAppStore } from './src/store/useAppStore';
import RootNavigator from './src/navigation/RootNavigator';
import ErrorBoundary from './src/components/ErrorBoundary';
import { colors, darkTheme, lightTheme } from './src/theme';

const navDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: darkTheme.background,
    card: darkTheme.tabBar,
    text: darkTheme.text,
    border: darkTheme.border,
    primary: colors.secondary,
  },
};

const navLightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: lightTheme.background,
    card: lightTheme.tabBar,
    text: lightTheme.text,
    border: lightTheme.border,
    primary: colors.primary,
  },
};

export default function App() {
  const { isDarkMode } = useAppStore();

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <NavigationContainer theme={isDarkMode ? navDarkTheme : navLightTheme}>
          <RootNavigator />
          <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        </NavigationContainer>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
