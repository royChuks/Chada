/**
 * Chada — Root Navigator
 * Stack navigator with conditional onboarding flow
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppStore } from '../store/useAppStore';
import { RootStackParamList } from '../types';
import TabNavigator from './TabNavigator';
import OnboardingNavigator from './OnboardingNavigator';
import PostDetailScreen from '../screens/feed/PostDetailScreen';
import TrackDetailScreen from '../screens/tracks/TrackDetailScreen';
import MemberProfileScreen from '../screens/profile/MemberProfileScreen';
import ChatScreen from '../screens/messages/ChatScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';
import CourseManagementScreen from '../screens/courses/CourseManagementScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { hasCompletedOnboarding } = useAppStore();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      {!hasCompletedOnboarding ? (
        // Onboarding flow
        <Stack.Screen
          name="Onboarding"
          component={OnboardingNavigator}
          options={{ animation: 'fade' }}
        />
      ) : (
        // Main app
        <>
          <Stack.Screen name="Main" component={TabNavigator} />
          <Stack.Screen name="PostDetail" component={PostDetailScreen} />
          <Stack.Screen name="TrackDetail" component={TrackDetailScreen} />
          <Stack.Screen name="MemberProfile" component={MemberProfileScreen} />
          <Stack.Screen name="Chat" component={ChatScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="CourseManagement" component={CourseManagementScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}
