// mistakr design system — "실패 사례 아카이브"
// 깊은 다크 바탕 + 따뜻한 오프화이트 텍스트 + 라임은 브랜드 포인트로만, 폐업·위험은 레드.
// 앱은 다크 전용이다. (라이트 토글은 제거됨)

export const palette = {
  ink: '#0B0B0B',
  ink1: '#141414',
  ink2: '#1C1C1C',
  ink3: '#262626',
  paper: '#F4F4EF',
  stone: '#A6A6A0',
  ash: '#6C6C67',
  lime: '#E0FB8A',
  limeDeep: '#C9E672',
  red: '#FF5A5F',
  amber: '#FFB020',
  green: '#7BD88F',
  blue: '#6FA8FF',
} as const;

export const darkColors = {
  background: palette.ink,
  surface: palette.ink1,
  surface2: palette.ink2,
  surface3: palette.ink3,
  card: palette.ink1,

  primary: palette.paper,
  accent: palette.lime,
  accentPressed: palette.limeDeep,
  accentSubtle: 'rgba(224,251,138,0.12)',
  accentGlow: 'rgba(224,251,138,0.22)',
  onAccent: '#11140A',

  text: {
    primary: palette.paper,
    secondary: palette.stone,
    tertiary: palette.ash,
    disabled: palette.ash,
    accent: palette.lime,
    inverse: palette.ink,
  },

  node: {
    start: palette.green,
    funding: palette.blue,
    crisis: palette.amber,
    shutdown: palette.red,
  },

  border: 'rgba(255,255,255,0.08)',
  borderStrong: 'rgba(255,255,255,0.16)',
  stroke: 'rgba(255,255,255,0.08)',
  underline: palette.lime,

  danger: palette.red,
  dangerSubtle: 'rgba(255,90,95,0.14)',
  critical: palette.red,
  warning: palette.amber,
  warningSubtle: 'rgba(255,176,32,0.14)',
  success: palette.green,
  successSubtle: 'rgba(123,216,143,0.14)',

  overlay: 'rgba(0,0,0,0.64)',
  scrim: 'rgba(11,11,11,0.92)',
  shadow: 'rgba(0,0,0,0.6)',
  black: '#000000',
  white: '#FFFFFF',
} as const;

// 과거 코드 호환용 별칭. 라이트 모드는 더 이상 제공하지 않는다.
export const lightColors = darkColors;
export const colors = darkColors;

export type Colors = typeof darkColors;
