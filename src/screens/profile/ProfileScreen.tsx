import React from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { APP_VERSION, colors, GUTTER, radius, typography } from '../../constants';
import { ListGroup, ListRow, PageHeader } from '../../components/ui';
import { HelpIcon, InfoIcon, SettingsIcon, TrashIcon } from '@components/Icons';
import { useBookmarksStore } from '../../store';
import { useConsultingStore } from '../../store/consultingStore';
import { useUser } from '../../contexts/UserContext';
import { ProfileStackParamList } from '../../navigation/types';
import { lightHaptic } from '../../utils';

type NavigationProp = NativeStackNavigationProp<ProfileStackParamList, 'Profile'>;

export function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const bookmarkedCaseIds = useBookmarksStore(s => s.bookmarkedCaseIds);
  const clearBookmarks = useBookmarksStore(s => s.clearBookmarks);
  const sessionCount = useConsultingStore(s => s.sessions.length);
  const { user } = useUser();

  const initial = (user?.name || user?.email || '?').trim().charAt(0).toUpperCase();

  const handleClearBookmarks = () => {
    lightHaptic();
    Alert.alert('북마크 초기화', `저장한 사례 ${bookmarkedCaseIds.length}개를 모두 지울까요?`, [
      { text: '취소', style: 'cancel' },
      { text: '지우기', style: 'destructive', onPress: clearBookmarks },
    ]);
  };

  const iconColor = colors.text.secondary;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 40 }}
      showsVerticalScrollIndicator={false}
    >
      <PageHeader title="프로필" />

      <View style={styles.body}>
        {/* 사용자 */}
        <View style={styles.userCard}>
          {user?.photoUrl ? (
            <Image source={{ uri: user.photoUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={[typography.title2, { color: colors.onAccent }]}>{initial}</Text>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={[typography.title3, { color: colors.text.primary }]} numberOfLines={1}>
              {user?.name || '이름 없음'}
            </Text>
            <Text style={[typography.caption, { color: colors.text.tertiary }]} numberOfLines={1}>
              {user?.email}
            </Text>
          </View>
        </View>

        {/* 숫자 */}
        <View style={styles.stats}>
          <Stat
            label="저장한 사례"
            value={bookmarkedCaseIds.length}
            onPress={() => navigation.getParent()?.navigate('SavedTab')}
          />
          <View style={styles.statDivider} />
          <Stat
            label="AI 진단"
            value={sessionCount}
            onPress={() => navigation.getParent()?.navigate('ConsultingTab')}
          />
        </View>

        <ListGroup title="앱">
          <ListRow
            icon={<SettingsIcon color={iconColor} width={20} height={20} />}
            label="설정"
            onPress={() => navigation.navigate('Settings')}
          />
          <ListRow
            icon={<HelpIcon color={iconColor} width={20} height={20} />}
            label="고객지원"
            onPress={() => navigation.navigate('Support')}
          />
          <ListRow
            icon={<InfoIcon color={iconColor} width={20} height={20} />}
            label="버전 정보"
            value={APP_VERSION}
            onPress={() => navigation.navigate('Version')}
            last
          />
        </ListGroup>

        {bookmarkedCaseIds.length > 0 && (
          <ListGroup title="데이터">
            <ListRow
              icon={<TrashIcon color={colors.danger} width={20} height={20} />}
              label="북마크 초기화"
              value={`${bookmarkedCaseIds.length}개`}
              destructive
              onPress={handleClearBookmarks}
              showChevron={false}
              last
            />
          </ListGroup>
        )}
      </View>
    </ScrollView>
  );
}

function Stat({ label, value, onPress }: { label: string; value: number; onPress: () => void }) {
  return (
    <Text
      onPress={() => {
        lightHaptic();
        onPress();
      }}
      style={styles.stat}
    >
      <Text style={[typography.numberL, { color: colors.text.primary }]}>{value}</Text>
      {'\n'}
      <Text style={[typography.caption, { color: colors.text.tertiary }]}>{label}</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  body: {
    paddingHorizontal: GUTTER,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  avatarFallback: {
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    marginBottom: 28,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  stat: {
    flex: 1,
    textAlign: 'center',
  },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    height: 40,
    backgroundColor: colors.borderStrong,
  },
});
