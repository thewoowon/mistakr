import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius, typography } from '../../constants';
import { lightHaptic } from '../../utils/haptics';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  count?: number;
}

export function Chip({ label, selected, onPress, count }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={() => {
        lightHaptic();
        onPress?.();
      }}
      style={({ pressed }) => [
        styles.chip,
        selected ? styles.selected : styles.idle,
        pressed && !selected && { backgroundColor: colors.surface3 },
      ]}
    >
      <Text
        style={[
          typography.caption,
          { color: selected ? colors.onAccent : colors.text.secondary },
          selected && { fontFamily: 'Pretendard-SemiBold' },
        ]}
      >
        {label}
        {count !== undefined && (
          <Text style={{ color: selected ? colors.onAccent : colors.text.tertiary }}>
            {'  '}
            {count}
          </Text>
        )}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  idle: {
    backgroundColor: colors.surface,
    borderColor: colors.borderStrong,
  },
  selected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
});
