import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  runOnJS,
} from 'react-native-reanimated';
import { typography } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { LogoIcon } from '@components/Icons';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const colors = useTheme();
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.8);

  useEffect(() => {
    opacity.value = withSequence(
      withTiming(1, { duration: 500 }),
      withDelay(1000, withTiming(0, { duration: 300 }))
    );
    scale.value = withSequence(
      withTiming(1, { duration: 500 }),
      withDelay(1000, withTiming(1.1, { duration: 300 }, finished => {
        // 애니메이션이 중간에 취소된 경우(finished=false)에는 화면 전환하지 않음
        if (finished) {
          runOnJS(onComplete)();
        }
      }))
    );
  }, [opacity, scale, onComplete]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View style={[styles.content, animatedStyle]}>
        <LogoIcon width={150} height={88} />
        <Text style={[styles.tagline, { color: colors.text.secondary }]}>
          실패에서 배우는 스타트업 아카이브
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
  },
  tagline: {
    ...typography.callout,
    marginTop: 16,
  },
});
