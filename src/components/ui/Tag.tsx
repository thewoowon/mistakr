import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, typography } from '../../constants';

type Tone = 'neutral' | 'accent' | 'accentSolid' | 'danger' | 'warning' | 'onImage';

const TONES: Record<Tone, { bg: string; fg: string }> = {
  neutral: { bg: colors.surface3, fg: colors.text.secondary },
  accent: { bg: colors.accentSubtle, fg: colors.accent },
  accentSolid: { bg: colors.accent, fg: colors.onAccent },
  danger: { bg: colors.dangerSubtle, fg: colors.danger },
  warning: { bg: colors.warningSubtle, fg: colors.warning },
  onImage: { bg: 'rgba(11,11,11,0.55)', fg: colors.text.primary },
};

export function Tag({ label, tone = 'neutral' }: { label: string; tone?: Tone }) {
  const t = TONES[tone];
  return (
    <View style={[styles.tag, { backgroundColor: t.bg }]}>
      <Text style={[typography.micro, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.sm - 2,
    alignSelf: 'flex-start',
  },
});
