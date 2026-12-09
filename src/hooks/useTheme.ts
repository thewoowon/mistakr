import { darkColors, Colors } from '../constants/colors';

// 앱은 다크 전용. 기존 호출부 호환을 위해 훅 형태는 유지한다.
export function useTheme(): Colors {
  return darkColors;
}
