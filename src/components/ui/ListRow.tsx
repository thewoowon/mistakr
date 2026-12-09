import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, typography } from '../../constants';
import ChevronRightIcon from '../Icons/ChevronRightIcon';

interface Props {
  label: string;
  value?: string;
  icon?: React.ReactNode;
  onPress?: () => void;
  destructive?: boolean;
  right?: React.ReactNode;
  showChevron?: boolean;
  last?: boolean;
}

// 설정·프로필 메뉴용 한 줄
export function ListRow({
  label,
  value,
  icon,
  onPress,
  destructive,
  right,
  showChevron = !!onPress,
  last,
}: Props) {
  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surface2 }]}
    >
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      <View style={[styles.body, !last && styles.divider]}>
        <Text
          style={[
            typography.callout,
            { flex: 1, color: destructive ? colors.danger : colors.text.primary },
          ]}
        >
          {label}
        </Text>
        {value ? (
          <Text style={[typography.caption, { color: colors.text.tertiary }]}>{value}</Text>
        ) : null}
        {right}
        {showChevron ? (
          <ChevronRightIcon width={18} height={18} color={colors.text.tertiary} />
        ) : null}
      </View>
    </Pressable>
  );
}

export function ListGroup({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <View style={groupStyles.wrap}>
      {title ? <Text style={[typography.eyebrow, groupStyles.title]}>{title}</Text> : null}
      <View style={groupStyles.card}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
  },
  icon: {
    width: 28,
    marginRight: 10,
    alignItems: 'center',
  },
  body: {
    flex: 1,
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingRight: 14,
  },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderStrong,
  },
});

const groupStyles = StyleSheet.create({
  wrap: { marginBottom: 24 },
  title: {
    color: colors.text.tertiary,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    overflow: 'hidden',
  },
});
