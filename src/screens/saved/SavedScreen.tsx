import React, { useCallback, useMemo } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { colors, GUTTER } from '../../constants';
import { CaseTile } from '../../components/cases';
import { EmptyState, LoadingState, PageHeader } from '../../components/ui';
import { BookmarkIcon } from '@components/Icons';
import { useBookmarksStore } from '../../store';
import { useCases } from '../../hooks/useCases';

export function SavedScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const bookmarkedCaseIds = useBookmarksStore(s => s.bookmarkedCaseIds);
  const { data: cases = [], isLoading } = useCases();

  // 최근에 저장한 순서대로
  const saved = useMemo(() => {
    const byId = new Map(cases.map(c => [c.caseId, c]));
    return [...bookmarkedCaseIds]
      .reverse()
      .map(id => byId.get(id))
      .filter((c): c is NonNullable<typeof c> => !!c);
  }, [cases, bookmarkedCaseIds]);

  const openCase = useCallback(
    (caseId: string) => {
      (navigation as any).navigate('HomeTab', {
        screen: 'CaseDetail',
        params: { caseId },
      });
    },
    [navigation],
  );

  const goExplore = useCallback(() => {
    (navigation as any).navigate('ExploreTab');
  }, [navigation]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <PageHeader
        title="북마크"
        subtitle={saved.length > 0 ? `저장한 사례 ${saved.length}개` : undefined}
      />
      {isLoading ? (
        <LoadingState />
      ) : saved.length === 0 ? (
        <EmptyState
          icon={<BookmarkIcon color={colors.text.tertiary} width={40} height={40} />}
          title="아직 저장한 사례가 없어요"
          message={'다시 보고 싶은 사례에서\n북마크 버튼을 눌러보세요'}
          actionLabel="사례 둘러보기"
          onAction={goExplore}
        />
      ) : (
        <FlatList
          data={saved}
          keyExtractor={item => item.id}
          numColumns={2}
          columnWrapperStyle={styles.column}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => (
            <View
              style={[
                styles.cell,
                // 홀수 개일 때 마지막 칸이 가로로 늘어나지 않게
                saved.length % 2 === 1 && index === saved.length - 1 && styles.half,
              ]}
            >
              <CaseTile caseData={item} onPress={openCase} />
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    paddingHorizontal: GUTTER,
    paddingBottom: 32,
    gap: 24,
  },
  column: {
    gap: 12,
  },
  cell: {
    flex: 1,
  },
  half: {
    maxWidth: '50%',
    paddingRight: 6,
  },
});
