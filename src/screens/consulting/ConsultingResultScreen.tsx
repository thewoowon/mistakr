import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { colors, GUTTER, radius, typography } from '@constants/index';
import { useConsultingStore } from '../../store/consultingStore';
import { RiskGauge } from '@components/consulting/RiskGauge';
import { RiskBarChart } from '@components/consulting/RiskBarChart';
import { MatchedCaseCard } from '@components/consulting/MatchedCaseCard';
import { TimelinePredictionCard } from '@components/consulting/TimelinePredictionCard';
import { ChecklistItemRow } from '@components/consulting/ChecklistItemRow';
import { AnalyzingOverlay } from '@components/consulting/AnalyzingOverlay';
import type { ConsultingStackParamList } from '../../navigation/types';

type ScreenProps = NativeStackScreenProps<ConsultingStackParamList, 'ConsultingResult'>;
type ScreenRouteProp = ScreenProps['route'];

export function ConsultingResultScreen() {
  const route = useRoute<ScreenRouteProp>();
  const navigation = useNavigation();
  const { sessionId } = route.params;

  const currentSession = useConsultingStore(state => state.currentSession);
  const fetchSession = useConsultingStore(state => state.fetchSession);
  const streaming = useConsultingStore(state => state.streaming);
  const toggleChecklistItem = useConsultingStore(state => state.toggleChecklistItem);

  // currentSession이 없거나 다른 세션이면 서버에서 가져옴
  const session = currentSession?.id === sessionId ? currentSession : null;

  useEffect(() => {
    if (!session && streaming.phase === 'idle') {
      fetchSession(sessionId);
    }
  }, [session, sessionId, streaming.phase, fetchSession]);

  if (!session) {
    return (
      <SafeAreaView style={styles.container}>
        <AnalyzingOverlay phase={streaming.phase} progress={streaming.progress} />
      </SafeAreaView>
    );
  }

  const openCase = (caseId: string) => {
    (navigation as any).navigate('HomeTab', { screen: 'CaseDetail', params: { caseId } });
  };

  const completed = session.checklist.filter(c => c.isCompleted).length;

  return (
    <SafeAreaView edges={['bottom']} style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* 종합 점수 */}
        <View style={styles.hero}>
          {session.startupIdeaName ? (
            <Text style={[typography.eyebrow, { color: colors.text.tertiary, marginBottom: 16 }]}>
              {session.startupIdeaName}
            </Text>
          ) : null}
          <RiskGauge score={session.riskScore.overall} />
          {session.executiveSummary ? (
            <Text style={[typography.body, styles.summary]}>{session.executiveSummary}</Text>
          ) : null}
        </View>

        <Section title="리스크 상세">
          <View style={styles.card}>
            <RiskBarChart riskScore={session.riskScore} />
          </View>
        </Section>

        {(session.topThreats.length > 0 || session.topOpportunities.length > 0) && (
          <Section title="위협과 기회">
            <View style={styles.card}>
              <NumberedList title="가장 큰 위협" color={colors.danger} items={session.topThreats} />
              {session.topOpportunities.length > 0 && (
                <View style={styles.divider} />
              )}
              <NumberedList title="살릴 수 있는 기회" color={colors.success} items={session.topOpportunities} />
            </View>
          </Section>
        )}

        {session.matchedCases.length > 0 && (
          <Section title="닮은 실패 사례" caption="실패 패턴이 겹치는 회사들이에요">
            <View style={{ gap: 10 }}>
              {session.matchedCases.map(mc => (
                <MatchedCaseCard key={mc.caseId} matchedCase={mc} onPress={() => openCase(mc.caseId)} />
              ))}
            </View>
          </Section>
        )}

        {session.timelinePredictions.length > 0 && (
          <Section title="위기 타임라인" caption="지금 속도라면 이런 순간이 와요">
            <View style={styles.card}>
              <TimelinePredictionCard predictions={session.timelinePredictions} />
            </View>
          </Section>
        )}

        {session.checklist.length > 0 && (
          <Section
            title="실행 체크리스트"
            caption={`${session.checklist.length}개 중 ${completed}개 완료`}
          >
            <View style={[styles.card, { paddingVertical: 4 }]}>
              {session.checklist.map(item => (
                <ChecklistItemRow
                  key={item.id}
                  item={item}
                  onToggle={() => toggleChecklistItem(sessionId, item.id)}
                />
              ))}
            </View>
          </Section>
        )}
      </ScrollView>
    </SafeAreaView>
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
        <Text style={[typography.caption, { color: colors.text.tertiary, marginTop: 2 }]}>{caption}</Text>
      ) : null}
      <View style={{ marginTop: 14 }}>{children}</View>
    </View>
  );
}

function NumberedList({ title, color, items }: { title: string; color: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <View>
      <Text style={[typography.micro, { color, marginBottom: 10 }]}>{title}</Text>
      <View style={{ gap: 10 }}>
        {items.map((item, i) => (
          <View key={i} style={styles.numbered}>
            <Text style={[typography.numberS, { color, width: 18 }]}>{i + 1}</Text>
            <Text style={[typography.callout, { color: colors.text.primary, flex: 1 }]}>{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: GUTTER,
    paddingBottom: 40,
  },
  hero: {
    alignItems: 'center',
    paddingTop: 16,
  },
  summary: {
    color: colors.text.secondary,
    marginTop: 20,
    textAlign: 'center',
  },
  section: {
    marginTop: 36,
  },
  card: {
    padding: 18,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderStrong,
    marginVertical: 18,
  },
  numbered: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
});
