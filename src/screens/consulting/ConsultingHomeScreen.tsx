import React, { useCallback, useEffect } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, GUTTER, radius, typography } from '../../constants';
import { Button, SectionHeader } from '../../components/ui';
import { SessionCard } from '@components/consulting/SessionCard';
import { useConsultingStore } from '../../store/consultingStore';
import { useAppStore } from '../../store';
import type { ConsultingStackParamList } from '../../navigation/types';

type NavigationProp = NativeStackNavigationProp<ConsultingStackParamList>;

const STEPS = [
  {
    title: '아이디어를 알려주세요',
    desc: '산업, 팀, 단계, 자금 상황을 4단계로 입력해요',
  },
  {
    title: '닮은 실패 사례를 찾아요',
    desc: '같은 산업이 아니어도 실패 패턴이 겹치는 회사를 골라요',
  },
  {
    title: '리스크와 할 일을 받아요',
    desc: '7가지 리스크 점수, 위기 시점 예측, 실행 체크리스트',
  },
];

export function ConsultingHomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const sessions = useConsultingStore(state => state.sessions);
  const fetchSessions = useConsultingStore(state => state.fetchSessions);
  const { hasAgreedAiDataConsent, setHasAgreedAiDataConsent } = useAppStore();

  useFocusEffect(
    useCallback(() => {
      fetchSessions().catch(() => {});
    }, [fetchSessions]),
  );

  useEffect(() => {
    if (!hasAgreedAiDataConsent) {
      Alert.alert(
        'AI 데이터 전송 안내',
        '미스테이커는 AI 진단 기능을 위해 입력하신 내용을 Anthropic(Claude AI)에 전송합니다.\n\n• 전송 데이터: 입력한 아이디어 및 실패 경험 텍스트\n• 수신자: Anthropic, Inc.\n• 목적: AI 기반 리스크 분석 및 인사이트 제공\n\n자세한 내용은 개인정보처리방침을 확인해주세요.',
        [
          {
            text: '개인정보처리방침',
            onPress: () => Linking.openURL('https://mistakr.com/privacy'),
          },
          {
            text: '동의하고 계속하기',
            onPress: () => setHasAgreedAiDataConsent(true),
          },
        ],
        { cancelable: false },
      );
    }
    // 최초 진입 시 한 번만 안내한다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStart = useCallback(() => navigation.navigate('IdeaInput', {}), [navigation]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.hero}>
          <Text style={[typography.eyebrow, { color: colors.accent }]}>AI 리스크 진단</Text>
          <Text style={[typography.display, styles.heroTitle]}>
            망하는 길은{'\n'}이미 누군가 걸어갔어요
          </Text>
          <Text style={[typography.body, { color: colors.text.secondary }]}>
            내 아이디어를 실패한 스타트업들과 비교해서{'\n'}지금 가장 조심해야 할 것을 알려드려요.
          </Text>
          <Button label="새 진단 시작하기" onPress={handleStart} style={{ marginTop: 24 }} />
        </View>

        {sessions.length > 0 && (
          <View style={styles.section}>
            <SectionHeader
              title="최근 진단"
              actionLabel={sessions.length > 3 ? '전체 보기' : undefined}
              onAction={() => navigation.navigate('ConsultingHistory')}
            />
            <View style={styles.list}>
              {sessions.slice(0, 3).map(item => (
                <SessionCard
                  key={item.id}
                  session={item}
                  onPress={() => navigation.navigate('ConsultingResult', { sessionId: item.id })}
                />
              ))}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <SectionHeader title="이렇게 진행돼요" />
          <View style={styles.steps}>
            {STEPS.map((step, index) => (
              <View key={step.title} style={styles.step}>
                <View style={styles.stepRail}>
                  <Text style={[typography.numberM, { color: colors.accent }]}>{index + 1}</Text>
                  {index < STEPS.length - 1 && <View style={styles.stepLine} />}
                </View>
                <View style={[styles.stepBody, index < STEPS.length - 1 && { paddingBottom: 20 }]}>
                  <Text style={[typography.bodyStrong, { color: colors.text.primary }]}>
                    {step.title}
                  </Text>
                  <Text style={[typography.caption, { color: colors.text.tertiary, marginTop: 2 }]}>
                    {step.desc}
                  </Text>
                </View>
              </View>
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
  hero: {
    paddingHorizontal: GUTTER,
    paddingTop: 28,
    paddingBottom: 8,
  },
  heroTitle: {
    color: colors.text.primary,
    marginTop: 10,
    marginBottom: 12,
  },
  section: {
    marginTop: 40,
  },
  list: {
    paddingHorizontal: GUTTER,
    gap: 8,
  },
  steps: {
    marginHorizontal: GUTTER,
    padding: 20,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
  },
  step: {
    flexDirection: 'row',
  },
  stepRail: {
    width: 24,
    alignItems: 'center',
  },
  stepLine: {
    flex: 1,
    width: 1,
    marginVertical: 4,
    backgroundColor: colors.borderStrong,
  },
  stepBody: {
    flex: 1,
    marginLeft: 12,
    paddingTop: 4,
  },
});
