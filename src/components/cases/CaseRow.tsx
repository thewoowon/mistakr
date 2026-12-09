import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, GUTTER, radius, typography } from '../../constants';
import type { Case } from '../../types';
import { industryLabel } from '../../types/Case';
import { formatFunding, formatYear, lightHaptic } from '../../utils';

interface Props {
  caseData: Case;
  onPress: (caseId: string) => void;
  rank?: number;
}

// 목록용 한 줄 카드. 검색 결과·전체 사례에 쓴다.
export function CaseRow({ caseData, onPress, rank }: Props) {
  return (
    <Pressable
      onPress={() => {
        lightHaptic();
        onPress(caseData.caseId);
      }}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surface }]}
    >
      {rank !== undefined ? (
        <Text style={[typography.numberM, styles.rank]}>{rank}</Text>
      ) : null}
      <Image source={{ uri: caseData.imageUrl }} style={styles.thumb} resizeMode="cover" />
      <View style={styles.body}>
        <Text style={[typography.micro, { color: colors.text.tertiary }]} numberOfLines={1}>
          {industryLabel(caseData.industry)}
        </Text>
        <Text style={[typography.bodyStrong, { color: colors.text.primary }]} numberOfLines={1}>
          {caseData.koreanCompanyName}
        </Text>
        <Text style={[typography.caption, { color: colors.text.secondary }]} numberOfLines={1}>
          {caseData.shortDescription}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={[typography.numberS, { color: colors.text.primary }]}>
          {formatFunding(caseData.totalFundingUsd)}
        </Text>
        <Text style={[typography.micro, { color: colors.danger, marginTop: 2 }]}>
          {formatYear(caseData.shutdownYear)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: GUTTER,
    paddingVertical: 10,
    gap: 14,
  },
  rank: {
    width: 18,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
  thumb: {
    width: 56,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  right: {
    alignItems: 'flex-end',
  },
});
