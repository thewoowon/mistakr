import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { colors, GUTTER, radius, typography } from '@constants/index';
import { Button } from '@components/ui';
import { industryMap } from '../../types/Case';
import { useIdeaStore } from '../../store/ideaStore';
import { useConsultingStore } from '../../store/consultingStore';
import { useToast } from '../../contexts/ToastContext';
import { StepIndicator } from '@components/consulting/StepIndicator';
import { ChipSelector } from '@components/form/ChipSelector';
import { ToggleRow } from '@components/form/ToggleRow';
import { StepperInput } from '@components/form/StepperInput';
import type { ConsultingStackParamList } from '../../navigation/types';
import type {
  IdeaFormDraft,
  RevenueModel,
  StartupStage,
} from '../../types/Consulting';

type NavigationProp = NativeStackNavigationProp<
  ConsultingStackParamList,
  'IdeaInput'
>;
type ScreenProps = NativeStackScreenProps<
  ConsultingStackParamList,
  'IdeaInput'
>;
type ScreenRouteProp = ScreenProps['route'];

const TOTAL_STEPS = 4;

const revenueModelOptions = [
  { key: 'subscription' as RevenueModel, label: '구독' },
  { key: 'transaction' as RevenueModel, label: '거래 수수료' },
  { key: 'advertising' as RevenueModel, label: '광고' },
  { key: 'marketplace' as RevenueModel, label: '마켓플레이스' },
  { key: 'other' as RevenueModel, label: '기타' },
];

const stageOptions = [
  { key: 'idea' as StartupStage, label: '아이디어' },
  { key: 'prototype' as StartupStage, label: '프로토타입' },
  { key: 'mvp' as StartupStage, label: 'MVP' },
  { key: 'growth' as StartupStage, label: '성장' },
  { key: 'scaling' as StartupStage, label: '스케일링' },
];

const industryOptions = Object.entries(industryMap).map(([key, label]) => ({
  key,
  label,
}));

const initialDraft: IdeaFormDraft = {
  step: 1,
  companyName: '',
  industry: '',
  shortDescription: '',
  detailedDescription: '',
  founderCount: 1,
  hasIndustryExperience: false,
  hasTechnicalCofounder: false,
  teamSize: 1,
  targetMarket: '',
  revenueModel: '',
  currentStage: '',
  monthsSinceFounding: 0,
  currentMrr: null,
  totalFundingRaised: null,
  monthlyBurnRate: null,
};

export function IdeaInputScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ScreenRouteProp>();
  const saveDraft = useIdeaStore(state => state.saveDraft);
  const existingDraft = useIdeaStore(state => state.draft);
  const createIdea = useIdeaStore(state => state.createIdea);
  const startSession = useConsultingStore(state => state.startSession);
  const { showToast } = useToast();

  const [step, setStep] = useState(existingDraft?.step || 1);
  const [form, setForm] = useState<IdeaFormDraft>(
    existingDraft || initialDraft,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateForm = useCallback(
    (updates: Partial<IdeaFormDraft>) => {
      setForm(prev => {
        const next = { ...prev, ...updates };
        saveDraft(next);
        return next;
      });
    },
    [saveDraft],
  );

  const handleNext = useCallback(() => {
    if (step < TOTAL_STEPS) {
      const nextStep = step + 1;
      setStep(nextStep);
      updateForm({ step: nextStep });
    }
  }, [step, updateForm]);

  const handleBack = useCallback(() => {
    if (step > 1) {
      const prevStep = step - 1;
      setStep(prevStep);
      updateForm({ step: prevStep });
    }
  }, [step, updateForm]);

  const handleSubmit = useCallback(async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const ideaId = await createIdea(form);
      const sessionId = await startSession(ideaId, form.companyName);
      navigation.replace('ConsultingResult', { sessionId });
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : '분석 요청에 실패했어요',
        'error',
      );
      setIsSubmitting(false);
    }
  }, [form, navigation, createIdea, startSession, isSubmitting, showToast]);

  const isStepValid = useCallback(() => {
    switch (step) {
      case 1:
        return (
          form.companyName.trim().length > 0 &&
          form.industry.length > 0 &&
          form.shortDescription.trim().length > 0
        );
      case 2:
        return form.founderCount >= 1 && form.teamSize >= 1;
      case 3:
        return form.revenueModel !== '' && form.currentStage !== '';
      case 4:
        return true;
      default:
        return false;
    }
  }, [step, form]);

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>
              기본 정보
            </Text>
            <Text style={styles.stepDesc}>
              분석할 스타트업의 기본 정보를 입력해주세요
            </Text>

            <Text style={styles.label}>
              프로젝트 이름
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface2,
                  color: colors.text.primary,
                  borderColor: colors.border,
                },
              ]}
              value={form.companyName}
              onChangeText={v => updateForm({ companyName: v })}
              placeholder="예: 프레시밀"
              placeholderTextColor={colors.text.tertiary}
              selectionColor={colors.accent}
            />

            <Text style={styles.label}>
              업종
            </Text>
            <ChipSelector
              options={industryOptions}
              selected={form.industry}
              onSelect={v => updateForm({ industry: v })}
            />

            <Text style={styles.label}>
              한 줄 설명
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface2,
                  color: colors.text.primary,
                  borderColor: colors.border,
                },
              ]}
              value={form.shortDescription}
              onChangeText={v => updateForm({ shortDescription: v })}
              placeholder="어떤 서비스인지 한 줄로 설명해주세요"
              placeholderTextColor={colors.text.tertiary}
              selectionColor={colors.accent}
            />

            <Text style={styles.label}>
              상세 설명
            </Text>
            <TextInput
              style={[
                styles.input,
                styles.textArea,
                {
                  backgroundColor: colors.surface2,
                  color: colors.text.primary,
                  borderColor: colors.border,
                },
              ]}
              value={form.detailedDescription}
              onChangeText={v => updateForm({ detailedDescription: v })}
              placeholder="타겟 고객, 해결하려는 문제, 핵심 기능 등을 자유롭게 작성해주세요"
              placeholderTextColor={colors.text.tertiary}
              selectionColor={colors.accent}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>
              팀 정보
            </Text>
            <Text style={styles.stepDesc}>
              팀 구성에 대해 알려주세요
            </Text>

            <Text style={styles.label}>
              창업자 수
            </Text>
            <StepperInput
              value={form.founderCount}
              onChange={v => updateForm({ founderCount: v })}
              min={1}
              max={10}
            />

            <Text style={styles.label}>
              전체 팀 규모
            </Text>
            <StepperInput
              value={form.teamSize}
              onChange={v => updateForm({ teamSize: v })}
              min={1}
              max={500}
            />

            <ToggleRow
              label="업계 경험이 있나요?"
              value={form.hasIndustryExperience}
              onToggle={v => updateForm({ hasIndustryExperience: v })}
            />

            <ToggleRow
              label="기술 공동창업자가 있나요?"
              value={form.hasTechnicalCofounder}
              onToggle={v => updateForm({ hasTechnicalCofounder: v })}
            />
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>
              비즈니스 정보
            </Text>
            <Text style={styles.stepDesc}>
              비즈니스 모델과 현재 상황을 알려주세요
            </Text>

            <Text style={styles.label}>
              수익 모델
            </Text>
            <ChipSelector
              options={revenueModelOptions}
              selected={form.revenueModel}
              onSelect={v => updateForm({ revenueModel: v as RevenueModel })}
            />

            <Text style={styles.label}>
              현재 단계
            </Text>
            <ChipSelector
              options={stageOptions}
              selected={form.currentStage}
              onSelect={v => updateForm({ currentStage: v as StartupStage })}
            />

            <Text style={styles.label}>
              타겟 시장
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface2,
                  color: colors.text.primary,
                  borderColor: colors.border,
                },
              ]}
              value={form.targetMarket}
              onChangeText={v => updateForm({ targetMarket: v })}
              placeholder="예: 25-40세 맞벌이 가정"
              placeholderTextColor={colors.text.tertiary}
              selectionColor={colors.accent}
            />

            <Text style={styles.label}>
              창업 후 경과 개월 수
            </Text>
            <StepperInput
              value={form.monthsSinceFounding}
              onChange={v => updateForm({ monthsSinceFounding: v })}
              min={0}
              max={120}
            />

            <Text style={styles.label}>
              월 매출 · MRR (원, 선택)
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface2,
                  color: colors.text.primary,
                  borderColor: colors.border,
                },
              ]}
              value={form.currentMrr?.toString() || ''}
              onChangeText={v =>
                updateForm({ currentMrr: v ? Number(v) : null })
              }
              placeholder="예: 2500000"
              placeholderTextColor={colors.text.tertiary}
              selectionColor={colors.accent}
              keyboardType="numeric"
            />

            <Text style={styles.label}>
              월 지출 · 번레이트 (원, 선택)
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.surface2,
                  color: colors.text.primary,
                  borderColor: colors.border,
                },
              ]}
              value={form.monthlyBurnRate?.toString() || ''}
              onChangeText={v =>
                updateForm({ monthlyBurnRate: v ? Number(v) : null })
              }
              placeholder="예: 35000000"
              placeholderTextColor={colors.text.tertiary}
              selectionColor={colors.accent}
              keyboardType="numeric"
            />
          </View>
        );

      case 4:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>
              확인
            </Text>
            <Text style={styles.stepDesc}>
              입력한 정보를 확인하고 분석을 시작하세요
            </Text>

            <View
              style={styles.summaryCard}
            >
              <SummaryRow
                label="프로젝트"
                value={form.companyName}
              />
              <SummaryRow
                label="업종"
                value={industryMap[form.industry] || form.industry}
              />
              <SummaryRow
                label="설명"
                value={form.shortDescription}
              />
              <SummaryRow
                label="팀 규모"
                value={`창업자 ${form.founderCount}명 / 전체 ${form.teamSize}명`}
              />
              <SummaryRow
                label="수익 모델"
                value={
                  revenueModelOptions.find(o => o.key === form.revenueModel)
                    ?.label || '-'
                }
              />
              <SummaryRow
                label="현재 단계"
                value={
                  stageOptions.find(o => o.key === form.currentStage)?.label ||
                  '-'
                }
              />
              {form.currentMrr != null && form.currentMrr > 0 && (
                <SummaryRow
                  label="월 매출"
                  value={`${form.currentMrr.toLocaleString()}원`}
                />
              )}
              {form.monthlyBurnRate != null && form.monthlyBurnRate > 0 && (
                <SummaryRow
                  label="월 지출"
                  value={`${form.monthlyBurnRate.toLocaleString()}원`}
                />
              )}
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView
      edges={['bottom']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <StepIndicator currentStep={step} totalSteps={TOTAL_STEPS} />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {renderStep()}
        </ScrollView>

        <View style={styles.footer}>
          {step > 1 && (
            <Button
              label="이전"
              variant="secondary"
              onPress={handleBack}
              style={styles.backButton}
            />
          )}
          <Button
            label={step === TOTAL_STEPS ? '진단 시작' : '다음'}
            onPress={step === TOTAL_STEPS ? handleSubmit : handleNext}
            disabled={!isStepValid()}
            loading={isSubmitting}
            style={styles.nextButton}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={[styles.summaryLabel, { color: colors.text.tertiary }]}>
        {label}
      </Text>
      <Text
        style={[styles.summaryValue, { color: colors.text.primary }]}
        numberOfLines={2}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: GUTTER,
    paddingTop: 8,
    paddingBottom: 32,
  },
  stepContent: {
    gap: 4,
  },
  stepTitle: {
    ...typography.title1,
    color: colors.text.primary,
  },
  stepDesc: {
    ...typography.callout,
    color: colors.text.tertiary,
    marginTop: 4,
    marginBottom: 12,
  },
  label: {
    ...typography.caption,
    color: colors.text.secondary,
    marginTop: 20,
    marginBottom: 8,
  },
  input: {
    minHeight: 50,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 14,
    ...typography.callout,
  },
  textArea: {
    minHeight: 120,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: GUTTER,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  backButton: {
    flex: 1,
  },
  nextButton: {
    flex: 2,
  },
  summaryCard: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: 18,
    gap: 14,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 16,
  },
  summaryLabel: {
    ...typography.caption,
    width: 72,
  },
  summaryValue: {
    ...typography.callout,
    flex: 1,
    textAlign: 'right',
  },
});
