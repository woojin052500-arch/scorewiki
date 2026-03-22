import React from 'react'

export interface Tier {
  name: string
  emoji: string
  bg: string
  color: string
  min: number
}

export const TIERS: Tier[] = [
  { name: '합격 마스터', emoji: '👑', bg: '#7c3aed', color: '#fff', min: 100 },
  { name: '금장',        emoji: '🥇', bg: '#f59e0b', color: '#fff', min: 50  },
  { name: '은장',        emoji: '🥈', bg: '#6b7280', color: '#fff', min: 20  },
  { name: '동장',        emoji: '🥉', bg: '#b45309', color: '#fff', min: 10  },
  { name: '새내기',      emoji: '🌱', bg: '#d1fae5', color: '#065f46', min: 0 },
]

export function getTier(totalLikes: number): Tier {
  return TIERS.find(t => totalLikes >= t.min) ?? TIERS[TIERS.length - 1]
}

// 특별 기여자 이메일 목록
const SPECIAL_CONTRIBUTORS = ['software1146@gmail.com']

export function isSpecialContributor(email?: string): boolean {
  return !!email && SPECIAL_CONTRIBUTORS.includes(email)
}

export function SpecialBadge() {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '4px',
      fontSize: '11px', fontWeight: 800, padding: '3px 10px',
      borderRadius: '99px', color: '#7c4a00',
      background: 'linear-gradient(135deg, #ffd700, #ffb300, #ff8c00)',
      boxShadow: '0 2px 8px rgba(255,180,0,0.5)',
      letterSpacing: '-0.2px'
    }}>
      🚀 최상위 개발 기여자
    </span>
  )
}

export function TierBadge({ totalLikes, size = 'sm' }: { totalLikes: number, size?: 'sm' | 'md' | 'lg' }) {
  const tier = getTier(totalLikes)
  const sizes = {
    sm: { fontSize: '10px', padding: '1px 6px', borderRadius: '99px' },
    md: { fontSize: '12px', padding: '3px 10px', borderRadius: '99px' },
    lg: { fontSize: '14px', padding: '5px 14px', borderRadius: '99px' },
  }
  return (
    <span style={{
      background: tier.bg, color: tier.color, fontWeight: 700,
      display: 'inline-flex', alignItems: 'center', gap: '3px',
      ...sizes[size]
    }}>
      {tier.emoji} {tier.name}
    </span>
  )
}