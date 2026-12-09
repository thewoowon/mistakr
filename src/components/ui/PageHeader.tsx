import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, GUTTER, typography } from '../../constants';

interface Props {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}

// 탭 화면 상단의 큰 제목
export function PageHeader({ title, subtitle, right }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={[typography.title1, { color: colors.text.primary }]}>{title}</Text>
        {right}
      </View>
      {subtitle ? (
        <Text style={[typography.callout, { color: colors.text.tertiary, marginTop: 4 }]}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: GUTTER,
    paddingTop: 8,
    paddingBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
