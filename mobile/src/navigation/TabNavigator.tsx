/**
 * Chada — Bottom Tab Navigator
 * 5 tabs: Home, Tracks, Feed, Messages, Profile
 */

import React from 'react';
import { Platform, StyleSheet, View, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { RootTabParamList } from '../types';
import { useAppStore } from '../store/useAppStore';
import { darkTheme, lightTheme, colors, spacing, borderRadius } from '../theme';

// Screens
import HomeScreen from '../screens/home/HomeScreen';
import TracksScreen from '../screens/tracks/TracksScreen';
import FeedScreen from '../screens/feed/FeedScreen';
import MessagesScreen from '../screens/messages/MessagesScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';

// Simple icon component (avoids vector-icons dependency for MVP)
function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const icons: Record<string, string> = {
    Home: focused ? '🏠' : '🏡',
    Tracks: focused ? '📚' : '📖',
    Feed: focused ? '📰' : '📄',
    Messages: focused ? '💬' : '💭',
    Profile: focused ? '👤' : '👥',
  };

  return (
    <View style={styles.iconContainer}>
      <Text style={[styles.icon, focused && styles.iconFocused]}>{icons[name] || '•'}</Text>
    </View>
  );
}

const Tab = createBottomTabNavigator<RootTabParamList>();

export default function TabNavigator() {
  const { isDarkMode, conversations } = useAppStore();
  const theme = isDarkMode ? darkTheme : lightTheme;

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused }) => (
          <TabIcon name={route.name} focused={focused} />
        ),
        tabBarActiveTintColor: theme.tabBarActive,
        tabBarInactiveTintColor: theme.tabBarInactive,
        tabBarStyle: {
          backgroundColor: theme.tabBar,
          borderTopColor: theme.border,
          borderTopWidth: 0.5,
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingBottom: Platform.OS === 'ios' ? 24 : 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
        tabBarBadge: route.name === 'Messages' && totalUnread > 0 ? totalUnread : undefined,
        tabBarBadgeStyle: {
          backgroundColor: colors.secondary,
          fontSize: 10,
          fontWeight: '700',
          minWidth: 16,
          height: 16,
          lineHeight: 16,
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Tracks" component={TracksScreen} />
      <Tab.Screen name="Feed" component={FeedScreen} />
      <Tab.Screen name="Messages" component={MessagesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 20,
  },
  iconFocused: {
    transform: [{ scale: 1.1 }],
  },
});
