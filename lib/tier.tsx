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

export function SpecialBadge() {
  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
      {/* 파티클 */}
      <span style={{ position: 'absolute', top: '-8px', left: '-6px', fontSize: '10px', color: '#ffd700' }}>✦</span>
      <span style={{ position: 'absolute', top: '-6px', right: '10px', fontSize: '8px', color: '#ffd700' }}>✦</span>
      <span style={{ position: 'absolute', bottom: '-6px', left: '20px', fontSize: '7px', color: '#f59e0b' }}>•</span>
      <span style={{ position: 'absolute', bottom: '-4px', right: '20px', fontSize: '9px', color: '#ffd700' }}>✦</span>
      <span style={{ position: 'absolute', top: '0px', right: '-4px', fontSize: '7px', color: '#f59e0b' }}>•</span>

      {/* 뱃지 본체 */}
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: '5px',
        fontSize: '13px', fontWeight: 900, padding: '5px 14px',
        borderRadius: '99px',
        background: 'linear-gradient(135deg, #b8860b 0%, #ffd700 30%, #ffec8b 50%, #ffd700 70%, #b8860b 100%)',
        boxShadow: '0 0 12px rgba(255,215,0,0.8), 0 0 24px rgba(255,180,0,0.4), inset 0 1px 0 rgba(255,255,255,0.4)',
        color: '#fff',
        textShadow: '0 1px 3px rgba(0,0,0,0.4)',
        letterSpacing: '-0.3px',
        border: '1px solid rgba(255,255,255,0.3)',
      }}>
        🚀 최상위 개발 기여자
      </span>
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