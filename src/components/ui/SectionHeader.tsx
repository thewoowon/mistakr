import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, GUTTER, typography } from '../../constants';

interface Props {
  title: string;
  caption?: string;
  actionLabel?: string;
  onAction?: () => void;
  inset?: boolean;
}

export function SectionHeader({ title, caption, actionLabel, onAction, inset = true }: Props) {
  return (
    <View style={[styles.row, inset && { paddingHorizontal: GUTTER }]}>
      <View style={styles.texts}>
        <Text style={[typography.title2, { color: colors.text.primary }]}>{title}</Text>
        {caption ? (
          <Text style={[typography.caption, styles.caption]}>{caption}</Text>
        ) : null}
      </View>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <Text style={[typography.caption, { color: colors.text.secondary }]}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  texts: { flex: 1, gap: 2 },
  caption: { color: colors.text.tertiary },
});
