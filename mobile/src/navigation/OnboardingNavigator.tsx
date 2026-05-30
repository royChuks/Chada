/**
 * Chada — Onboarding Navigator
 * Stack navigator for the onboarding flow: Splash → Carousel → SignUp → TrackSelection → ProfileSetup
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OnboardingStackParamList } from '../types';
import SplashScreen from '../screens/onboarding/SplashScreen';
import OnboardingCarousel from '../screens/onboarding/OnboardingCarousel';
import SignUpScreen from '../screens/onboarding/SignUpScreen';
import TrackSelectionScreen from '../screens/onboarding/TrackSelectionScreen';
import ProfileSetupScreen from '../screens/onboarding/ProfileSetupScreen';

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

export default function OnboardingNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        contentStyle: { backgroundColor: 'transparent' },
      }}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen
        name="OnboardingCarousel"
        component={OnboardingCarousel}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="SignUp"
        component={SignUpScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="TrackSelection"
        component={TrackSelectionScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="ProfileSetup"
        component={ProfileSetupScreen}
        options={{ animation: 'slide_from_right' }}
      />
    </Stack.Navigator>
  );
}
