import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors, radius, typography } from '../../constants';
import type { Case } from '../../types';
import { industryLabel, failureLabel } from '../../types/Case';
import { formatFunding, formatYear, lifespanYears, lightHaptic } from '../../utils';
import { Figure } from '../ui/Figure';
import { PressableScale } from '../ui/PressableScale';
import { Tag } from '../ui/Tag';

interface Props {
  caseData: Case;
  onPress: (caseId: string) => void;
  eyebrow?: string;
}

// 홈 최상단의 큰 사례 카드
export function CaseHeroCard({ caseData, onPress, eyebrow = '이번 주의 실패' }: Props) {
  const lifespan = lifespanYears(caseData.foundedYear, caseData.shutdownYear);

  return (
    <PressableScale
      pressedScale={0.985}
      onPress={() => {
        lightHaptic();
        onPress(caseData.caseId);
      }}
      style={styles.card}
    >
      <Image source={{ uri: caseData.imageUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(11,11,11,0)', 'rgba(11,11,11,0.55)', 'rgba(11,11,11,0.96)']}
        locations={[0.25, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.top}>
        <Tag label={eyebrow} tone="accentSolid" />
        {caseData.isPremium ? <Tag label="프리미엄" tone="onImage" /> : null}
      </View>

      <View style={styles.bottom}>
        <Text style={[typography.eyebrow, styles.meta]}>
          {industryLabel(caseData.industry)} · {formatYear(caseData.foundedYear)}
          <Text style={{ color: colors.danger }}> — {formatYear(caseData.shutdownYear)} 폐업</Text>
        </Text>
        <Text style={[typography.display, styles.name]} numberOfLines={1}>
          {caseData.koreanCompanyName}
        </Text>
        {caseData.shortDescription ? (
          <Text style={[typography.callout, styles.desc]} numberOfLines={2}>
            {caseData.shortDescription}
          </Text>
        ) : null}

        <View style={styles.stats}>
          <Figure label="투자 유치" value={formatFunding(caseData.totalFundingUsd)} />
          {lifespan ? <Figure label="버틴 기간" value={lifespan} unit="년" /> : null}
          <View style={styles.tags}>
            {caseData.failureTypes.slice(0, 2).map(type => (
              <Tag key={type} label={failureLabel(type)} tone="onImage" />
            ))}
          </View>
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    height: 460,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.surface2,
    justifyContent: 'space-between',
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
  },
  bottom: {
    padding: 20,
    paddingTop: 0,
  },
  meta: {
    color: colors.text.secondary,
    marginBottom: 6,
  },
  name: {
    color: colors.text.primary,
  },
  desc: {
    color: colors.text.secondary,
    marginTop: 6,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 24,
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderStrong,
  },
  tags: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: 4,
  },
});
