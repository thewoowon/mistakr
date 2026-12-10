import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { colors, GUTTER, radius, typography } from '../../constants';
import { HomeStackParamList } from '../../navigation/types';
import {
  BookmarkButton,
  NodeDetailModal,
  NodeGraph,
  TimelineSlider,
} from '../../components';
import { Button, ErrorState, Figure, LoadingState, Tag } from '../../components/ui';
import { LeftChevronIcon } from '@components/Icons';
import { useCaseDetail } from '../../hooks/useCases';
import type { LayoutNode, NodeType } from '../../types';
import type { CaseWithDetails } from '../../types/Case';
import { failureLabel, industryLabel, lessonCategoryMap } from '../../types/Case';
import {
  formatFunding,
  lifespanYears,
  formatYear,
  getTimeRange,
} from '../../utils';

type Props = NativeStackScreenProps<HomeStackParamList, 'CaseDetail'>;

const HERO_HEIGHT = 420;

const NODE_TYPE_LABEL: Record<NodeType, string> = {
  start: '시작',
  funding: '투자',
  crisis: '위기',
  shutdown: '폐업',
};

export function CaseDetailScreen({ route, navigation }: Props) {
  const { caseId } = route.params;
  const insets = useSafeAreaInsets();
  const { data, isLoading, isError, refetch } = useCaseDetail(caseId);

  if (isLoading || isError || !data) {
    return (
      <View style={styles.container}>
        <View style={[styles.plainHeader, { paddingTop: insets.top + 4 }]}>
          <BackButton onPress={() => navigation.goBack()} />
        </View>
        {isLoading ? (
          <LoadingState />
        ) : (
          <ErrorState message="사례를 불러오지 못했어요" onRetry={() => refetch()} />
        )}
      </View>
    );
  }

  // 데이터가 준비된 뒤 마운트해야 타임라인 초기값(timeRange.max)이 올바르게 잡힌다
  return <CaseDetailContent caseData={data} caseId={caseId} navigation={navigation} />;
}

function BackButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityLabel="뒤로"
      style={styles.floatingButton}
    >
      <LeftChevronIcon width={22} height={22} color={colors.text.primary} />
    </Pressable>
  );
}

function CaseDetailContent({
  caseData,
  caseId,
  navigation,
}: {
  caseData: CaseWithDetails;
  caseId: string;
  navigation: Props['navigation'];
}) {
  const insets = useSafeAreaInsets();
  const { nodes, edges, lessons } = caseData;
  const hasGraph = nodes.length > 0;

  const timeRange = useMemo(() => getTimeRange(nodes), [nodes]);
  const [currentTime, setCurrentTime] = useState(timeRange.max);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedNode, setSelectedNode] = useState<LayoutNode | null>(null);

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler(e => {
    scrollY.value = e.contentOffset.y;
  });
  const headerBgStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [HERO_HEIGHT - 160, HERO_HEIGHT - 80], [0, 1], 'clamp'),
  }));

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentTime(prev => {
        const next = prev + (timeRange.max - timeRange.min) / 50;
        if (next >= timeRange.max) {
          setIsPlaying(false);
          return timeRange.max;
        }
        return next;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [isPlaying, timeRange]);

  const handlePlayToggle = useCallback(() => {
    if (currentTime >= timeRange.max) setCurrentTime(timeRange.min);
    setIsPlaying(prev => !prev);
  }, [currentTime, timeRange]);

  const openConsulting = useCallback(() => {
    navigation.getParent()?.navigate('ConsultingTab');
  }, [navigation]);

  const lifespan = lifespanYears(caseData.foundedYear, caseData.shutdownYear);
  const description = caseData.longDescription || caseData.shortDescription;

  return (
    <View style={styles.container}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
      >
        {/* 히어로 */}
        <View style={styles.hero}>
          <Image source={{ uri: caseData.imageUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          <LinearGradient
            colors={['rgba(11,11,11,0.5)', 'rgba(11,11,11,0)', 'rgba(11,11,11,0.7)', colors.background]}
            locations={[0, 0.25, 0.7, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.heroText}>
            <Text style={[typography.eyebrow, { color: colors.text.secondary }]}>
              {industryLabel(caseData.industry)}
              {caseData.country ? ` · ${caseData.country}` : ''}
            </Text>
            <Text style={[typography.display, { color: colors.text.primary, marginTop: 6 }]}>
              {caseData.koreanCompanyName}
            </Text>
            {caseData.companyName !== caseData.koreanCompanyName ? (
              <Text style={[typography.callout, { color: colors.text.tertiary }]}>
                {caseData.companyName}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.body}>
          {caseData.shortDescription ? (
            <Text style={[typography.title3, styles.lede]}>{caseData.shortDescription}</Text>
          ) : null}

          {/* 핵심 숫자 */}
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Figure size="L" align="center" label="투자 유치" value={formatFunding(caseData.totalFundingUsd)} />
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Figure size="L" align="center" label="버틴 기간" value={lifespan ?? '—'} unit={lifespan ? '년' : undefined} />
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Figure size="L" align="center" label="폐업" value={formatYear(caseData.shutdownYear)} color={colors.danger} />
            </View>
          </View>

          {caseData.failureTypes.length > 0 && (
            <View style={styles.tagRow}>
              <Text style={[typography.caption, { color: colors.text.tertiary, marginRight: 4 }]}>
                실패 원인
              </Text>
              {caseData.failureTypes.map(type => (
                <Tag key={type} label={failureLabel(type)} tone="danger" />
              ))}
            </View>
          )}

          {/* 무너진 과정 */}
          {hasGraph && (
            <Section title="어떻게 무너졌나" caption="노드를 누르면 자세히 볼 수 있어요">
              <NodeGraph
                nodes={nodes}
                edges={edges}
                currentTime={currentTime}
                onNodePress={setSelectedNode}
              />
              <View style={{ marginTop: 12 }}>
                <TimelineSlider
                  minTime={timeRange.min}
                  maxTime={timeRange.max}
                  currentTime={currentTime}
                  onTimeChange={setCurrentTime}
                  onPlayToggle={handlePlayToggle}
                  isPlaying={isPlaying}
                />
              </View>
            </Section>
          )}

          {description ? (
            <Section title="요약">
              <Text style={[typography.body, { color: colors.text.secondary }]}>{description}</Text>
            </Section>
          ) : null}

          {/* 타임라인 */}
          {hasGraph && (
            <Section title="주요 사건">
              {nodes.map((node, index) => {
                const last = index === nodes.length - 1;
                const tone = colors.node[node.nodeType] ?? colors.text.tertiary;
                return (
                  <Pressable
                    key={node.id}
                    onPress={() => setSelectedNode({ ...node, x: 0, y: 0 })}
                    style={styles.event}
                  >
                    <View style={styles.eventRail}>
                      <View style={[styles.eventDot, { backgroundColor: tone }]} />
                      {!last && <View style={styles.eventLine} />}
                    </View>
                    <View style={[styles.eventBody, !last && { paddingBottom: 22 }]}>
                      <View style={styles.eventMeta}>
                        {node.date ? (
                          <Text style={[typography.numberS, { color: colors.text.secondary }]}>
                            {node.date}
                          </Text>
                        ) : null}
                        <Text style={[typography.micro, { color: tone }]}>
                          {NODE_TYPE_LABEL[node.nodeType]}
                        </Text>
                      </View>
                      <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                        {node.label}
                      </Text>
                      {node.description ? (
                        <Text
                          style={[typography.caption, { color: colors.text.tertiary, marginTop: 2 }]}
                          numberOfLines={2}
                        >
                          {node.description}
                        </Text>
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </Section>
          )}

          {/* 교훈 */}
          {lessons.length > 0 && (
            <Section title="배울 점">
              <View style={{ gap: 10 }}>
                {lessons.map((lesson, index) => (
                  <View key={lesson.id} style={styles.lesson}>
                    <Text style={[typography.numberM, { color: colors.accent }]}>
                      {String(index + 1).padStart(2, '0')}
                    </Text>
                    <View style={{ flex: 1, gap: 8 }}>
                      <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                        {lesson.lessonText}
                      </Text>
                      {lesson.category ? (
                        <Tag label={lessonCategoryMap[lesson.category] ?? lesson.category} />
                      ) : null}
                    </View>
                  </View>
                ))}
              </View>
            </Section>
          )}

          {/* AI 진단 유도 */}
          <View style={styles.cta}>
            <Text style={[typography.title3, { color: colors.text.primary }]}>
              내 아이디어에도 이런 신호가 있을까?
            </Text>
            <Text style={[typography.callout, { color: colors.text.secondary, marginTop: 4 }]}>
              {caseData.koreanCompanyName}와 비슷한 실패 패턴이 있는지 AI로 진단해보세요.
            </Text>
            <Button label="AI 진단 받기" size="md" onPress={openConsulting} style={{ marginTop: 16 }} />
          </View>
        </View>
      </Animated.ScrollView>

      {/* 떠 있는 헤더 */}
      <View style={[styles.floatingHeader, { paddingTop: insets.top + 4 }]} pointerEvents="box-none">
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.headerBg, headerBgStyle]}
        >
          <Text
            style={[typography.title3, { color: colors.text.primary, marginTop: insets.top + 12 }]}
            numberOfLines={1}
          >
            {caseData.koreanCompanyName}
          </Text>
        </Animated.View>
        <BackButton onPress={() => navigation.goBack()} />
        <BookmarkButton caseId={caseId} floating />
      </View>

      <NodeDetailModal
        node={selectedNode}
        visible={!!selectedNode}
        onClose={() => setSelectedNode(null)}
      />
    </View>
  );
}

function Section({
  title,
  caption,
  children,
}: {
  title: string;
  caption?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={[typography.title2, { color: colors.text.primary }]}>{title}</Text>
      {caption ? (
        <Text style={[typography.caption, { color: colors.text.tertiary, marginTop: 2 }]}>
          {caption}
        </Text>
      ) : null}
      <View style={{ marginTop: 14 }}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  plainHeader: {
    paddingHorizontal: GUTTER - 4,
  },
  floatingHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: GUTTER - 4,
    paddingBottom: 8,
  },
  headerBg: {
    backgroundColor: colors.background,
    alignItems: 'center',
    paddingHorizontal: 64,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  floatingButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(11,11,11,0.55)',
  },
  hero: {
    height: HERO_HEIGHT,
    justifyContent: 'flex-end',
    backgroundColor: colors.surface2,
  },
  heroText: {
    paddingHorizontal: GUTTER,
    paddingBottom: 4,
  },
  body: {
    paddingHorizontal: GUTTER,
  },
  lede: {
    color: colors.text.primary,
    marginTop: 16,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 24,
    paddingVertical: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    height: 36,
    backgroundColor: colors.borderStrong,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 16,
  },
  section: {
    marginTop: 40,
  },
  event: {
    flexDirection: 'row',
  },
  eventRail: {
    width: 20,
    alignItems: 'center',
  },
  eventDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 5,
  },
  eventLine: {
    flex: 1,
    width: 1,
    marginTop: 4,
    backgroundColor: colors.borderStrong,
  },
  eventBody: {
    flex: 1,
    marginLeft: 10,
  },
  eventMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  lesson: {
    flexDirection: 'row',
    gap: 14,
    padding: 18,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  cta: {
    marginTop: 44,
    padding: 20,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
  },
});
