import React from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text } from 'react-native';
import customAxios from '@axios/customAxios';
import { API_PREFIX } from '@env';
import useAuth from '@hooks/useAuth';
import { logout } from '@screens/auth/auth';
import { colors, GUTTER, typography } from '../../constants';
import { ListGroup, ListRow } from '../../components/ui';
import { useUser } from '@contexts/UserContext';
import { confirm } from '../../utils';

const PRIVACY_URL = 'https://mistakr.com/privacy';

export function SettingsScreen() {
  const { setIsAuthenticated } = useAuth();
  const { user } = useUser();

  const handleLogout = async () => {
    const ok = await confirm('로그아웃', '로그아웃할까요?');
    if (!ok) return;
    await logout();
    setIsAuthenticated(false);
  };

  const handleDeleteAccount = async () => {
    const ok = await confirm(
      '회원탈퇴',
      '탈퇴하면 AI 진단 기록이 모두 삭제되고 되돌릴 수 없어요. 정말 탈퇴할까요?',
    );
    if (!ok) return;
    try {
      await customAxios.delete(`${API_PREFIX}/users/me`);
    } catch {
      Alert.alert(
        '회원탈퇴 실패',
        '잠시 후 다시 시도해주세요. 문제가 계속되면 고객지원으로 문의해주세요.',
      );
      return;
    }
    await logout();
    setIsAuthenticated(false);
    Alert.alert('회원탈퇴가 완료되었어요.');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ListGroup title="계정">
        <ListRow label="로그인 계정" value={user?.email} showChevron={false} last />
      </ListGroup>

      <ListGroup title="약관 및 정책">
        <ListRow label="개인정보 처리방침" onPress={() => Linking.openURL(PRIVACY_URL)} last />
      </ListGroup>

      <ListGroup>
        <ListRow label="로그아웃" onPress={handleLogout} showChevron={false} />
        <ListRow label="회원탈퇴" destructive onPress={handleDeleteAccount} showChevron={false} last />
      </ListGroup>

      <Text style={[typography.caption, styles.note]}>
        AI 진단을 위해 입력한 아이디어는 Anthropic(Claude)으로 전송돼 분석에만 쓰여요.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: GUTTER,
    paddingBottom: 40,
  },
  note: {
    color: colors.text.tertiary,
    paddingHorizontal: 4,
  },
});
