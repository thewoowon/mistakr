import { colors } from '../../constants';

// 리스크 점수(0-100) → 색. 낮을수록 안전.
export function riskColor(score: number): string {
  if (score <= 30) return colors.success;
  if (score <= 60) return colors.warning;
  return colors.danger;
}

export function riskLabel(score: number): string {
  if (score <= 30) return '낮음';
  if (score <= 60) return '주의';
  if (score <= 80) return '높음';
  return '매우 높음';
}
