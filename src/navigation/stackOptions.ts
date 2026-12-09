import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { colors, fonts } from '../constants';

// 모든 스택 화면이 공유하는 헤더 스타일
export const stackScreenOptions: NativeStackNavigationOptions = {
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.text.primary,
  headerTitleStyle: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    color: colors.text.primary,
  },
  headerShadowVisible: false,
  headerBackButtonDisplayMode: 'minimal',
  contentStyle: { backgroundColor: colors.background },
};
