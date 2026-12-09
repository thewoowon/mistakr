import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, radius, typography } from '../../constants';
import MagnifierIcon from '../Icons/MagnifierIcon';
import XIcon from '../Icons/XIcon';

interface Props {
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  // onPress가 있으면 입력 대신 버튼처럼 동작한다 (예: 홈 → 탐색으로 이동)
  onPress?: () => void;
  autoFocus?: boolean;
}

export function SearchField({
  value,
  onChangeText,
  placeholder = '회사 이름, 산업으로 검색',
  onPress,
  autoFocus,
}: Props) {
  const content = (
    <>
      <MagnifierIcon width={20} height={20} color={colors.text.tertiary} />
      {onPress ? (
        <Text style={[styles.input, { color: colors.text.tertiary }]}>{placeholder}</Text>
      ) : (
        <TextInput
          style={[styles.input, { color: colors.text.primary }]}
          placeholder={placeholder}
          placeholderTextColor={colors.text.tertiary}
          value={value}
          onChangeText={onChangeText}
          autoFocus={autoFocus}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          selectionColor={colors.accent}
        />
      )}
      {!onPress && value ? (
        <Pressable onPress={() => onChangeText?.('')} hitSlop={10}>
          <XIcon width={16} height={16} color={colors.text.tertiary} />
        </Pressable>
      ) : null}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.field, pressed && { backgroundColor: colors.surface3 }]}
      >
        {content}
      </Pressable>
    );
  }
  return <View style={styles.field}>{content}</View>;
}

const styles = StyleSheet.create({
  field: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    backgroundColor: colors.surface2,
  },
  input: {
    flex: 1,
    padding: 0,
    ...typography.callout,
  },
});
