import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, typography } from '../../constants';
import { industryLabel } from '../../types/Case';
import type { MatchedCase } from '../../types/Consulting';
import ChevronRightIcon from '../Icons/ChevronRightIcon';

interface MatchedCaseCardProps {
  matchedCase: MatchedCase;
  onPress?: () => void;
}

export function MatchedCaseCard({ matchedCase, onPress }: MatchedCaseCardProps) {
  const percentage = Math.round(matchedCase.similarityScore * 100);
  const lesson = matchedCase.keyLessons[0];

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.card, pressed && { backgroundColor: colors.surface2 }]}
    >
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          {matchedCase.industry ? (
            <Text style={[typography.micro, { color: colors.text.tertiary }]}>
              {industryLabel(matchedCase.industry)}
            </Text>
          ) : null}
          <Text style={[typography.title3, { color: colors.text.primary }]}>
            {matchedCase.companyName}
          </Text>
        </View>
        <View style={styles.score}>
          <Text style={[typography.numberM, { color: colors.accent }]}>{percentage}</Text>
          <Text style={[typography.micro, { color: colors.accent }]}>% 유사</Text>
        </View>
        {onPress ? <ChevronRightIcon width={18} height={18} color={colors.text.tertiary} /> : null}
      </View>

      {matchedCase.matchReasons.length > 0 && (
        <View style={styles.reasons}>
          {matchedCase.matchReasons.map((reason, i) => (
            <View key={i} style={styles.reason}>
              <View style={styles.bullet} />
              <Text style={[typography.caption, { color: colors.text.secondary, flex: 1 }]}>
                {reason}
              </Text>
            </View>
          ))}
        </View>
      )}

      {lesson ? (
        <View style={styles.lesson}>
          <Text style={[typography.micro, { color: colors.text.tertiary, marginBottom: 4 }]}>
            이 회사가 남긴 교훈
          </Text>
          <Text style={[typography.callout, { color: colors.text.primary }]}>{lesson}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 18,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  score: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 1,
  },
  reasons: {
    marginTop: 12,
    gap: 6,
  },
  reason: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bullet: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 7,
    backgroundColor: colors.text.tertiary,
  },
  lesson: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.borderStrong,
  },
});
