import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors, GUTTER, typography } from '../../constants';
import { CaseRow } from '../../components/cases';
import {
  Chip,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  SearchField,
} from '../../components/ui';
import { useCases } from '../../hooks/useCases';
import type { Case } from '../../types';
import { failureLabel, industryLabel } from '../../types/Case';
import { lightHaptic } from '../../utils';

const ALL = 'all';
type Sort = 'recent' | 'funding';

function countBy(cases: Case[], pick: (c: Case) => string[]) {
  const counts = new Map<string, number>();
  cases.forEach(c => pick(c).forEach(k => counts.set(k, (counts.get(k) ?? 0) + 1)));
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}

export function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { data: cases = [], isLoading, isError, refetch } = useCases();

  const [query, setQuery] = useState('');
  const [industry, setIndustry] = useState(ALL);
  const [failureType, setFailureType] = useState(ALL);
  const [sort, setSort] = useState<Sort>('recent');

  const industries = useMemo(() => countBy(cases, c => [c.industry]), [cases]);
  const failureTypes = useMemo(() => countBy(cases, c => c.failureTypes), [cases]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = cases.filter(c => {
      if (q) {
        const haystack = [
          c.companyName,
          c.koreanCompanyName,
          c.industry,
          industryLabel(c.industry),
          c.shortDescription,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (industry !== ALL && c.industry !== industry) return false;
      if (failureType !== ALL && !c.failureTypes.includes(failureType)) return false;
      return true;
    });
    if (sort === 'funding') {
      return [...list].sort((a, b) => (b.totalFundingUsd ?? 0) - (a.totalFundingUsd ?? 0));
    }
    return list;
  }, [cases, query, industry, failureType, sort]);

  const filtersActive = !!query || industry !== ALL || failureType !== ALL;

  const resetFilters = useCallback(() => {
    setQuery('');
    setIndustry(ALL);
    setFailureType(ALL);
  }, []);

  const openCase = useCallback(
    (caseId: string) => {
      (navigation as any).navigate('HomeTab', {
        screen: 'CaseDetail',
        params: { caseId },
      });
    },
    [navigation],
  );

  const header = (
    <View>
      <View style={styles.search}>
        <SearchField value={query} onChangeText={setQuery} />
      </View>

      <FilterRow label="산업">
        <Chip label="전체" selected={industry === ALL} onPress={() => setIndustry(ALL)} />
        {industries.map(([key]) => (
          <Chip
            key={key}
            label={industryLabel(key)}
            selected={industry === key}
            onPress={() => setIndustry(industry === key ? ALL : key)}
          />
        ))}
      </FilterRow>

      <FilterRow label="실패 원인">
        <Chip label="전체" selected={failureType === ALL} onPress={() => setFailureType(ALL)} />
        {failureTypes.map(([key]) => (
          <Chip
            key={key}
            label={failureLabel(key)}
            selected={failureType === key}
            onPress={() => setFailureType(failureType === key ? ALL : key)}
          />
        ))}
      </FilterRow>

      <View style={styles.resultsBar}>
        <Text style={[typography.caption, { color: colors.text.secondary }]}>
          <Text style={{ color: colors.text.primary, fontFamily: 'Pretendard-SemiBold' }}>
            {results.length}
          </Text>
          개 사례
        </Text>
        <View style={styles.sortGroup}>
          <SortButton label="최신순" active={sort === 'recent'} onPress={() => setSort('recent')} />
          <View style={styles.sortDivider} />
          <SortButton label="투자금순" active={sort === 'funding'} onPress={() => setSort('funding')} />
        </View>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <PageHeader title="탐색" />
      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState message="사례를 불러오지 못했어요" onRetry={() => refetch()} />
      ) : (
        <FlatList
          data={results}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <CaseRow caseData={item} onPress={openCase} />}
          ListHeaderComponent={header}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 32 }}
          ListEmptyComponent={
            <EmptyState
              compact
              title="조건에 맞는 사례가 없어요"
              message="검색어나 필터를 바꿔보세요"
              actionLabel={filtersActive ? '필터 초기화' : undefined}
              onAction={resetFilters}
            />
          }
        />
      )}
    </View>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.filterRow}>
      <Text style={[typography.micro, styles.filterLabel]}>{label}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </View>
  );
}

function SortButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      hitSlop={6}
      onPress={() => {
        lightHaptic();
        onPress();
      }}
    >
      <Text
        style={[
          typography.caption,
          { color: active ? colors.text.primary : colors.text.tertiary },
          active && { fontFamily: 'Pretendard-SemiBold' },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  search: {
    paddingHorizontal: GUTTER,
    marginBottom: 16,
  },
  filterRow: {
    marginBottom: 14,
  },
  filterLabel: {
    color: colors.text.tertiary,
    paddingHorizontal: GUTTER,
    marginBottom: 8,
  },
  chips: {
    paddingHorizontal: GUTTER,
    gap: 8,
  },
  resultsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: GUTTER,
    marginTop: 6,
    marginBottom: 6,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderStrong,
  },
  sortGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sortDivider: {
    width: StyleSheet.hairlineWidth,
    height: 10,
    backgroundColor: colors.borderStrong,
  },
});
