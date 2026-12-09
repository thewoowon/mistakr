import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, GUTTER, radius, typography } from '../../constants';
import { CaseHeroCard, CaseRow, CaseTile } from '../../components/cases';
import {
  Button,
  Chip,
  ErrorState,
  EmptyState,
  LoadingState,
  SectionHeader,
} from '../../components/ui';
import { LogoIcon, MagnifierIcon } from '@components/Icons';
import { useCases } from '../../hooks/useCases';
import { HomeStackParamList } from '../../navigation/types';
import { industryLabel } from '../../types/Case';
import { formatFunding, lightHaptic } from '../../utils';

type NavigationProp = NativeStackNavigationProp<HomeStackParamList, 'Home'>;

const ALL = 'all';

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const [refreshing, setRefreshing] = useState(false);
  const [industry, setIndustry] = useState(ALL);
  const { data: cases = [], isLoading, isError, refetch } = useCases();

  const featured = cases[0];
  const recent = cases.slice(1, 7);

  const totalFunding = useMemo(
    () => cases.reduce((sum, c) => sum + (c.totalFundingUsd ?? 0), 0),
    [cases],
  );

  // 데이터에 실제로 있는 산업만, 사례 수 많은 순
  const industries = useMemo(() => {
    const counts = new Map<string, number>();
    cases.forEach(c => counts.set(c.industry, (counts.get(c.industry) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [cases]);

  const filtered = useMemo(
    () => (industry === ALL ? cases : cases.filter(c => c.industry === industry)),
    [cases, industry],
  );

  const openCase = useCallback(
    (caseId: string) => navigation.navigate('CaseDetail', { caseId }),
    [navigation],
  );

  const openSearch = useCallback(() => {
    lightHaptic();
    navigation.getParent()?.navigate('ExploreTab');
  }, [navigation]);

  const openConsulting = useCallback(() => {
    navigation.getParent()?.navigate('ConsultingTab');
  }, [navigation]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

  const topBar = (
    <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
      <LogoIcon width={68} height={40} />
      <Pressable
        onPress={openSearch}
        hitSlop={8}
        style={({ pressed }) => [styles.iconButton, pressed && { backgroundColor: colors.surface3 }]}
        accessibilityLabel="검색"
      >
        <MagnifierIcon width={22} height={22} color={colors.text.primary} />
      </Pressable>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.container}>
        {topBar}
        <LoadingState />
      </View>
    );
  }

  if (isError || !featured) {
    return (
      <View style={styles.container}>
        {topBar}
        {isError ? (
          <ErrorState message="사례를 불러오지 못했어요" onRetry={() => refetch()} />
        ) : (
          <EmptyState title="아직 등록된 사례가 없어요" />
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {topBar}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.accent} />
        }
      >
        {/* 인트로 */}
        <View style={styles.intro}>
          <Text style={[typography.eyebrow, { color: colors.text.tertiary }]}>
            실패 아카이브 · {cases.length}개 기업
          </Text>
          <View style={styles.bigNumberRow}>
            <Text style={[typography.numberXL, { color: colors.accent }]}>
              {formatFunding(totalFunding)}
            </Text>
          </View>
          <Text style={[typography.title3, { color: colors.text.primary }]}>
            투자받고도 사라진 돈.{'\n'}
            <Text style={{ color: colors.text.secondary }}>같은 실수를 하지 않도록 기록해요.</Text>
          </Text>
        </View>

        {/* 대표 사례 */}
        <View style={styles.block}>
          <CaseHeroCard caseData={featured} onPress={openCase} />
        </View>

        {/* 최근 사례 */}
        {recent.length > 0 && (
          <View style={styles.section}>
            <SectionHeader title="최근 추가된 사례" />
            <FlatList
              data={recent}
              horizontal
              keyExtractor={item => item.id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: GUTTER, gap: 12 }}
              renderItem={({ item }) => (
                <CaseTile caseData={item} onPress={openCase} width={148} />
              )}
            />
          </View>
        )}

        {/* AI 진단 유도 */}
        <View style={styles.block}>
          <View style={styles.cta}>
            <Text style={[typography.eyebrow, { color: colors.accent }]}>AI 리스크 진단</Text>
            <Text style={[typography.title2, styles.ctaTitle]}>
              내 아이디어도{'\n'}이렇게 끝날까?
            </Text>
            <Text style={[typography.callout, { color: colors.text.secondary }]}>
              아이디어를 입력하면 비슷한 길을 걸었던 회사를 찾아{'\n'}무엇을 조심해야 하는지 알려드려요.
            </Text>
            <Button
              label="진단 시작하기"
              onPress={openConsulting}
              size="md"
              style={{ marginTop: 18 }}
            />
          </View>
        </View>

        {/* 전체 사례 */}
        <View style={styles.section}>
          <SectionHeader title="모든 사례" caption={`${filtered.length}개`} />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}
          >
            <Chip label="전체" selected={industry === ALL} onPress={() => setIndustry(ALL)} />
            {industries.map(([key, count]) => (
              <Chip
                key={key}
                label={industryLabel(key)}
                count={count}
                selected={industry === key}
                onPress={() => setIndustry(key)}
              />
            ))}
          </ScrollView>
          <View style={{ marginTop: 8 }}>
            {filtered.map(item => (
              <CaseRow key={item.id} caseData={item} onPress={openCase} />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: GUTTER,
    paddingBottom: 6,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface2,
  },
  intro: {
    paddingHorizontal: GUTTER,
    paddingTop: 20,
    paddingBottom: 24,
  },
  // 숫자 폰트의 큰 어센더만큼 위아래 여백을 당긴다
  bigNumberRow: {
    marginTop: -2,
    marginBottom: -6,
  },
  block: {
    paddingHorizontal: GUTTER,
    marginBottom: 36,
  },
  section: {
    marginBottom: 36,
  },
  cta: {
    padding: 22,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
  },
  ctaTitle: {
    color: colors.text.primary,
    marginTop: 8,
    marginBottom: 8,
  },
  chips: {
    paddingHorizontal: GUTTER,
    gap: 8,
  },
});
