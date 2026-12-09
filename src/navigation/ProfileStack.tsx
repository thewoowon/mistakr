import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  ProfileScreen,
  SettingsScreen,
  SupportScreen,
  VersionScreen,
} from '../screens/profile';
import { ProfileStackParamList } from './types';
import { stackScreenOptions } from './stackOptions';

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen name="Profile" component={ProfileScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: '설정' }} />
      <Stack.Screen name="Support" component={SupportScreen} options={{ title: '고객지원' }} />
      <Stack.Screen name="Version" component={VersionScreen} options={{ title: '버전 정보' }} />
    </Stack.Navigator>
  );
}
