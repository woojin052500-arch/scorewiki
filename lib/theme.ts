/**
 * ScoreWiki 디자인 토큰
 * 화이트 + 모노톤 그레이, 다크/블랙 CTA. 장식색·그라디언트 없이 타이포그래피와 여백으로 위계를 만든다.
 */
export const P = {
  bg: '#fafafa',
  surface: '#ffffff',
  ink: '#111827',
  inkSoft: '#191f28',
  body: '#374151',
  sub: '#6b7280',
  mute: '#9ca3af',
  faint: '#c9ced6',
  line: '#e5e7eb',
  hairline: '#eef0f2',
  fill: '#f5f6f7',
  fillStrong: '#eceef1',
  danger: '#b42318',
} as const

export const FONT =
  "-apple-system, BlinkMacSystemFont, 'Pretendard', 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', 'Noto Sans CJK KR', 'Helvetica Neue', Arial, sans-serif"

export const R = {
  sm: 8,
  md: 10,
  lg: 14,
  xl: 16,
} as const

export const SHADOW = {
  card: '0 1px 2px rgba(17,24,39,0.04)',
  pop: '0 16px 40px rgba(17,24,39,0.14)',
} as const

/** 카드 공통 테두리 */
export const card = {
  background: P.surface,
  border: `1px solid ${P.line}`,
  borderRadius: R.xl,
} as const
