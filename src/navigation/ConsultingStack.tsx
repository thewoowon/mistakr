import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  ConsultingHomeScreen,
  IdeaInputScreen,
  ConsultingResultScreen,
  ConsultingHistoryScreen,
  ChecklistProgressScreen,
} from '../screens/consulting';
import { ConsultingStackParamList } from './types';
import { stackScreenOptions } from './stackOptions';

const Stack = createNativeStackNavigator<ConsultingStackParamList>();

export function ConsultingStack() {
  return (
    <Stack.Navigator screenOptions={stackScreenOptions}>
      <Stack.Screen
        name="ConsultingHome"
        component={ConsultingHomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="IdeaInput" component={IdeaInputScreen} options={{ title: '아이디어 입력' }} />
      <Stack.Screen
        name="ConsultingResult"
        component={ConsultingResultScreen}
        options={{ title: '진단 결과' }}
      />
      <Stack.Screen
        name="ConsultingHistory"
        component={ConsultingHistoryScreen}
        options={{ title: '진단 기록' }}
      />
      <Stack.Screen
        name="ChecklistProgress"
        component={ChecklistProgressScreen}
        options={{ title: '실행 체크리스트' }}
      />
    </Stack.Navigator>
  );
}
