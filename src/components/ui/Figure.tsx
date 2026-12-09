import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, typography } from '../../constants';

interface Props {
  label: string;
  value: string | number;
  // 숫자 뒤 한글 단위는 숫자 폰트로 그리면 깨지므로 따로 그린다
  unit?: string;
  size?: 'M' | 'L';
  color?: string;
  align?: 'left' | 'center';
}

export function Figure({ label, value, unit, size = 'M', color = colors.text.primary, align = 'left' }: Props) {
  const numberStyle = size === 'L' ? typography.numberL : typography.numberM;
  return (
    <View style={{ alignItems: align === 'center' ? 'center' : 'flex-start' }}>
      <Text style={[typography.micro, { color: colors.text.tertiary }]}>{label}</Text>
      <View style={styles.row}>
        <Text style={[numberStyle, { color }]} numberOfLines={1}>
          {value}
        </Text>
        {unit ? (
          <Text style={[styles.unit, { color, fontSize: size === 'L' ? 17 : 14 }]}>{unit}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 2,
  },
  unit: {
    fontFamily: fonts.semibold,
  },
});
