import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, radius, typography } from '../../constants';
import type { Case } from '../../types';
import { industryLabel } from '../../types/Case';
import { formatFunding, formatYear, lightHaptic } from '../../utils';
import { PressableScale } from '../ui/PressableScale';
import { Tag } from '../ui/Tag';

interface Props {
  caseData: Case;
  onPress: (caseId: string) => void;
  width?: number;
}

// 세로 사진 + 아래 텍스트. 가로 레일(고정 폭)과 2열 그리드(폭 미지정) 모두에 쓴다.
export function CaseTile({ caseData, onPress, width }: Props) {
  return (
    <PressableScale
      onPress={() => {
        lightHaptic();
        onPress(caseData.caseId);
      }}
      style={[styles.wrap, width ? { width } : { flex: 1 }]}
    >
      <View style={styles.imageWrap}>
        <Image source={{ uri: caseData.imageUrl }} style={styles.image} resizeMode="cover" />
        <View style={styles.badge}>
          <Tag label={formatFunding(caseData.totalFundingUsd)} tone="onImage" />
        </View>
      </View>
      <Text style={[typography.bodyStrong, styles.name]} numberOfLines={1}>
        {caseData.koreanCompanyName}
      </Text>
      <Text style={[typography.caption, styles.meta]} numberOfLines={1}>
        {industryLabel(caseData.industry)} · {formatYear(caseData.shutdownYear)} 폐업
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  wrap: {},
  imageWrap: {
    aspectRatio: 3 / 4,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surface2,
  },
  image: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute',
    left: 8,
    bottom: 8,
  },
  name: {
    color: colors.text.primary,
    marginTop: 10,
  },
  meta: {
    color: colors.text.tertiary,
    marginTop: 2,
  },
});
