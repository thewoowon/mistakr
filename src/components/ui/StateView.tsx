import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, typography } from '../../constants';
import { Button } from './Button';

interface Props {
  title?: string;
  message?: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}

export function EmptyState({ title, message, icon, actionLabel, onAction, compact }: Props) {
  return (
    <View style={[styles.wrap, compact ? styles.compact : styles.fill]}>
      {icon ? <View style={styles.icon}>{icon}</View> : null}
      {title ? (
        <Text style={[typography.title3, { color: colors.text.primary, textAlign: 'center' }]}>
          {title}
        </Text>
      ) : null}
      {message ? (
        <Text style={[typography.callout, styles.message]}>{message}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          onPress={onAction}
          variant="secondary"
          size="md"
          fullWidth={false}
          style={{ marginTop: 20, alignSelf: 'center' }}
        />
      ) : null}
    </View>
  );
}

export function ErrorState({
  message = '잠시 후 다시 시도해주세요',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <EmptyState
      title="불러오지 못했어요"
      message={message}
      actionLabel={onRetry ? '다시 시도' : undefined}
      onAction={onRetry}
    />
  );
}

export function LoadingState() {
  return (
    <View style={[styles.wrap, styles.fill]}>
      <ActivityIndicator color={colors.accent} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  fill: { flex: 1, paddingVertical: 48 },
  compact: { paddingVertical: 48 },
  icon: { marginBottom: 16 },
  message: {
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: 6,
  },
});
