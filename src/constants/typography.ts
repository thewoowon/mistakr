import { TextStyle } from 'react-native';

// PragatiNarrow는 어센더가 커서 lineHeight를 지정하면 위가 잘린다. 숫자 스타일엔 lineHeight를 주지 않는다.
// 한글은 Pretendard, 큰 숫자(투자금·연도)는 컨덴스드 PragatiNarrow로 에디토리얼 느낌을 준다.

const t = (style: TextStyle) => style;

export const fonts = {
  regular: 'Pretendard-Regular',
  medium: 'Pretendard-Medium',
  semibold: 'Pretendard-SemiBold',
  bold: 'Pretendard-Bold',
  extrabold: 'Pretendard-ExtraBold',
  number: 'PragatiNarrow-Bold',
} as const;

export const typography = {
  display: t({ fontFamily: fonts.extrabold, fontSize: 34, lineHeight: 42, letterSpacing: -0.8 }),
  title1: t({ fontFamily: fonts.bold, fontSize: 26, lineHeight: 34, letterSpacing: -0.5 }),
  title2: t({ fontFamily: fonts.bold, fontSize: 20, lineHeight: 28, letterSpacing: -0.3 }),
  title3: t({ fontFamily: fonts.semibold, fontSize: 17, lineHeight: 24, letterSpacing: -0.2 }),
  body: t({ fontFamily: fonts.regular, fontSize: 15, lineHeight: 24, letterSpacing: -0.1 }),
  bodyStrong: t({ fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, letterSpacing: -0.1 }),
  callout: t({ fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, letterSpacing: -0.1 }),
  caption: t({ fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 }),
  micro: t({ fontFamily: fonts.semibold, fontSize: 11, lineHeight: 14, letterSpacing: 0.2 }),
  eyebrow: t({ fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 0.4 }),

  numberXL: t({ fontFamily: fonts.number, fontSize: 64 }),
  numberL: t({ fontFamily: fonts.number, fontSize: 36 }),
  numberM: t({ fontFamily: fonts.number, fontSize: 26 }),
  numberS: t({ fontFamily: fonts.number, fontSize: 18 }),

  // 과거 코드 호환용 별칭
  h1: t({ fontFamily: fonts.bold, fontSize: 26, lineHeight: 34, letterSpacing: -0.5 }),
  h2: t({ fontFamily: fonts.bold, fontSize: 20, lineHeight: 28, letterSpacing: -0.3 }),
  h3: t({ fontFamily: fonts.semibold, fontSize: 17, lineHeight: 24, letterSpacing: -0.2 }),
  small: t({ fontFamily: fonts.semibold, fontSize: 11, lineHeight: 14, letterSpacing: 0.2 }),
} as const;

export type Typography = typeof typography;
