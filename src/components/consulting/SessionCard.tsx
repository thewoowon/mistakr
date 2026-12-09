import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, typography } from '../../constants';
import ChevronRightIcon from '../Icons/ChevronRightIcon';
import type { SessionListItem } from '../../types/Consulting';
import { riskColor } from './risk';

interface SessionCardProps {
  session: SessionListItem;
  onPress: () => void;
}

// 진단 기록 한 줄
export function SessionCard({ session, onPress }: SessionCardProps) {
  const score = session.riskOverall;
  const tone = score != null ? riskColor(score) : colors.text.tertiary;
  const date = new Date(session.createdAt).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const done = session.status === 'completed';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { backgroundColor: colors.surface2 }]}
    >
      <View style={[styles.score, { borderColor: tone }]}>
        <Text style={[typography.numberM, { color: tone }]}>{score != null ? Math.round(score) : '–'}</Text>
      </View>
      <View style={styles.body}>
        <Text style={[typography.bodyStrong, { color: colors.text.primary }]} numberOfLines={1}>
          {session.ideaName || '이름 없는 아이디어'}
        </Text>
        <Text style={[typography.caption, { color: colors.text.tertiary }]}>
          {date} · {done ? '진단 완료' : '진단 중'}
          {session.checklistTotal > 0
            ? ` · 체크리스트 ${session.checklistCompleted}/${session.checklistTotal}`
            : ''}
        </Text>
      </View>
      <ChevronRightIcon width={18} height={18} color={colors.text.tertiary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  score: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 2,
  },
});
