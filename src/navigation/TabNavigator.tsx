import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, Text } from 'react-native';
import { HomeStack } from './HomeStack';
import { ProfileStack } from './ProfileStack';
import { ConsultingStack } from './ConsultingStack';
import { ExploreScreen } from '../screens/explore';
import { SavedScreen } from '../screens/saved';
import { RootTabParamList } from './types';
import { colors, fonts } from '../constants';
import {
  BookmarkIcon,
  HomeIcon,
  MagnifierIcon,
  ProfileIcon,
  ConsultingIcon,
} from '@components/Icons';
import { useAuth } from '../hooks';
import GuestSignInScreen from '../screens/auth/GuestSignInScreen';

const Tab = createBottomTabNavigator<RootTabParamList>();

const ConsultingGate = () => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return (
      <GuestSignInScreen
        title={'내 아이디어,\n실패 패턴이 보일까?'}
        description={'로그인하면 아이디어를 실패 사례와 비교해\nAI가 리스크를 진단해드려요'}
      />
    );
  }
  return <ConsultingStack />;
};

const ProfileGate = () => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return (
      <GuestSignInScreen
        title={'로그인하고\n기록을 이어가세요'}
        description={'북마크 동기화와 AI 진단 기록을\n어느 기기에서든 볼 수 있어요'}
      />
    );
  }
  return <ProfileStack />;
};

type IconComponent = (props: { color?: string; width?: number; height?: number }) => React.ReactElement;

const tabIcon =
  (Icon: IconComponent) =>
  ({ color }: { color: string }) =>
    <Icon color={color} width={24} height={24} />;

const tabLabel =
  (label: string) =>
  ({ color }: { color: string }) =>
    <Text style={[styles.label, { color }]}>{label}</Text>;

// AI 진단 탭은 브랜드 포인트라 활성 상태를 라임으로 표시한다
const consultingIcon = ({ focused }: { focused: boolean }) => (
  <ConsultingIcon width={24} height={24} color={focused ? colors.accent : colors.text.tertiary} />
);

const consultingLabel = ({ focused }: { focused: boolean }) => (
  <Text style={[styles.label, { color: focused ? colors.accent : colors.text.tertiary }]}>
    AI 진단
  </Text>
);

export function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.text.primary,
        tabBarInactiveTintColor: colors.text.tertiary,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          paddingTop: 6,
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStack}
        options={{ tabBarIcon: tabIcon(HomeIcon), tabBarLabel: tabLabel('홈') }}
      />
      <Tab.Screen
        name="ExploreTab"
        component={ExploreScreen}
        options={{ tabBarIcon: tabIcon(MagnifierIcon), tabBarLabel: tabLabel('탐색') }}
      />
      <Tab.Screen
        name="ConsultingTab"
        component={ConsultingGate}
        options={{ tabBarIcon: consultingIcon, tabBarLabel: consultingLabel }}
      />
      <Tab.Screen
        name="SavedTab"
        component={SavedScreen}
        options={{ tabBarIcon: tabIcon(BookmarkIcon), tabBarLabel: tabLabel('북마크') }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileGate}
        options={{ tabBarIcon: tabIcon(ProfileIcon), tabBarLabel: tabLabel('프로필') }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 14,
    marginTop: 2,
  },
});
