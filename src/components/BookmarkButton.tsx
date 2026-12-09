import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../constants';
import { useBookmarksStore } from '../store';
import { lightHaptic } from '../utils/haptics';

interface BookmarkButtonProps {
  caseId: string;
  size?: number;
  // 사진 위에 올릴 때는 원형 반투명 배경을 깐다
  floating?: boolean;
}

export function BookmarkButton({ caseId, size = 22, floating }: BookmarkButtonProps) {
  const isBookmarked = useBookmarksStore(s => s.bookmarkedCaseIds.includes(caseId));
  const toggleBookmark = useBookmarksStore(s => s.toggleBookmark);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isBookmarked ? '북마크 해제' : '북마크'}
      style={[styles.button, floating && styles.floating]}
      onPress={() => {
        lightHaptic();
        toggleBookmark(caseId);
      }}
      hitSlop={8}
    >
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2v16z"
          fill={isBookmarked ? colors.accent : 'none'}
          stroke={isBookmarked ? colors.accent : colors.text.primary}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floating: {
    borderRadius: 20,
    backgroundColor: 'rgba(11,11,11,0.55)',
  },
});
