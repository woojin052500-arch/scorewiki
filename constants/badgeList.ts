import { Badge } from '../types/badge'

// Master badge data — 16 types across 5 categories
export const BADGE_LIST: Badge[] = [
  // ── LEGACY ──────────────────────────────────────────
  {
    id: 'FOUNDER',
    label: 'FOUNDER',
    category: 'LEGACY',
    description: '서비스 초창기부터 함께한 창립 멤버',
    price: 10000,
    grantOnly: false,
  },
  {
    id: 'PIONEER',
    label: 'PIONEER',
    category: 'LEGACY',
    description: '초기 개척자. 발자국을 남긴 사람.',
    price: 3000,
    grantOnly: false,
  },
  {
    id: 'BETA-TESTER',
    label: 'BETA-TESTER',
    category: 'LEGACY',
    description: '베타 테스트 참여자에게 지급되는 특별 배지',
    price: 0,
    grantOnly: true,  // admin grant only
  },

  // ── ACADEMIC ─────────────────────────────────────────
  {
    id: 'TOP-1%',
    label: 'TOP-1%',
    category: 'ACADEMIC',
    description: '상위 1% 기여자에게 부여되는 최상위 학업 배지',
    price: 20000,
    grantOnly: false,
  },
  {
    id: 'TOP-10%',
    label: 'TOP-10%',
    category: 'ACADEMIC',
    description: '상위 10% 우수 기여자 배지',
    price: 5000,
    grantOnly: false,
  },
  {
    id: 'VERIFIED',
    label: 'VERIFIED',
    category: 'ACADEMIC',
    description: '인증된 재학생 또는 졸업생 배지',
    price: 2000,
    grantOnly: false,
  },

  // ── CHALLENGE ────────────────────────────────────────
  {
    id: 'VOCAB-KING',
    label: 'VOCAB-KING',
    category: 'CHALLENGE',
    description: '영단어 챌린지 우승자 배지',
    price: 1500,
    grantOnly: false,
  },
  {
    id: 'EARLY-BIRD',
    label: 'EARLY-BIRD',
    category: 'CHALLENGE',
    description: '미라클 모닝 챌린지 달성 배지',
    price: 1200,
    grantOnly: false,
  },
  {
    id: '30-DAYS',
    label: '30-DAYS',
    category: 'CHALLENGE',
    description: '30일 연속 출석 달성 배지',
    price: 3000,
    grantOnly: false,
  },
  {
    id: 'STREAK-MASTER',
    label: 'STREAK-MASTER',
    category: 'CHALLENGE',
    description: '100일 연속 출석의 전설',
    price: 7000,
    grantOnly: false,
  },

  // ── SOCIAL ───────────────────────────────────────────
  {
    id: 'HELPER',
    label: 'HELPER',
    category: 'SOCIAL',
    description: '커뮤니티 도우미. 다른 유저에게 도움을 준 사람.',
    price: 1000,
    grantOnly: false,
  },
  {
    id: 'CONTRIBUTOR',
    label: 'CONTRIBUTOR',
    category: 'SOCIAL',
    description: '우수 족보 기여자 배지',
    price: 4000,
    grantOnly: false,
  },
  {
    id: 'INFLUENCER',
    label: 'INFLUENCER',
    category: 'SOCIAL',
    description: '높은 영향력을 가진 커뮤니티 리더',
    price: 8000,
    grantOnly: false,
  },

  // ── SPECIAL ──────────────────────────────────────────
  {
    id: 'PASS-MEMBER',
    label: 'PASS-MEMBER',
    category: 'SPECIAL',
    description: '프리미엄 패스 구독자 전용 배지',
    price: 50000,
    grantOnly: false,
  },
  {
    id: 'LUCK-WINNER',
    label: 'LUCK-WINNER',
    category: 'SPECIAL',
    description: '행운의 777P. 특별한 기회를 잡은 사람.',
    price: 777,
    grantOnly: false,
  },
  {
    id: 'DONATOR',
    label: 'DONATOR',
    category: 'SPECIAL',
    description: '서비스 발전에 기여한 후원자 배지',
    price: 10000,
    grantOnly: false,
  },
]

export const BADGE_CATEGORIES: BadgeCategory[] = ['LEGACY', 'ACADEMIC', 'CHALLENGE', 'SOCIAL', 'SPECIAL']

import { BadgeCategory } from '../types/badge'

export const CATEGORY_LABEL: Record<BadgeCategory, string> = {
  LEGACY: 'LEGACY',
  ACADEMIC: 'ACADEMIC',
  CHALLENGE: 'CHALLENGE',
  SOCIAL: 'SOCIAL',
  SPECIAL: 'SPECIAL',
}
