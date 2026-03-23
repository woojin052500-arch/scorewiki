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
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', margin: '8px 16px' }}>
      <span style={{ position: 'absolute', top: '-14px', left: '-10px', fontSize: '13px', color: '#ffd700', filter: 'drop-shadow(0 0 4px #ffd700)' }}>✦</span>
      <span style={{ position: 'absolute', top: '-16px', left: '30%', fontSize: '11px', color: '#fffacd', filter: 'drop-shadow(0 0 3px #ffd700)' }}>★</span>
      <span style={{ position: 'absolute', top: '-14px', right: '-8px', fontSize: '13px', color: '#ffd700', filter: 'drop-shadow(0 0 4px #ffd700)' }}>✦</span>
      <span style={{ position: 'absolute', top: '-12px', right: '25%', fontSize: '10px', color: '#ffec8b', filter: 'drop-shadow(0 0 3px #f59e0b)' }}>✦</span>
      <span style={{ position: 'absolute', top: '-6px', left: '-14px', fontSize: '9px', color: '#f59e0b', filter: 'drop-shadow(0 0 3px #f59e0b)' }}>◆</span>
      <span style={{ position: 'absolute', top: '-8px', right: '-12px', fontSize: '9px', color: '#ffd700', filter: 'drop-shadow(0 0 3px #ffd700)' }}>◆</span>
      <span style={{ position: 'absolute', top: '50%', left: '-16px', fontSize: '8px', color: '#ffec8b', filter: 'drop-shadow(0 0 2px #ffd700)' }}>•</span>
      <span style={{ position: 'absolute', top: '50%', right: '-14px', fontSize: '8px', color: '#ffec8b', filter: 'drop-shadow(0 0 2px #ffd700)' }}>•</span>
      <span style={{ position: 'absolute', bottom: '-14px', left: '-8px', fontSize: '11px', color: '#ffd700', filter: 'drop-shadow(0 0 4px #ffd700)' }}>✦</span>
      <span style={{ position: 'absolute', bottom: '-16px', left: '30%', fontSize: '9px', color: '#f59e0b', filter: 'drop-shadow(0 0 3px #f59e0b)' }}>★</span>
      <span style={{ position: 'absolute', bottom: '-14px', right: '-6px', fontSize: '11px', color: '#ffd700', filter: 'drop-shadow(0 0 4px #ffd700)' }}>✦</span>
      <span style={{ position: 'absolute', bottom: '-10px', right: '25%', fontSize: '8px', color: '#ffec8b', filter: 'drop-shadow(0 0 2px #ffd700)' }}>◆</span>
      <span style={{ position: 'absolute', bottom: '-8px', left: '50%', fontSize: '7px', color: '#f59e0b' }}>•</span>
      <span style={{ position: 'absolute', top: '-4px', left: '-20px', fontSize: '7px', color: '#ffd700' }}>•</span>
      <span style={{ position: 'absolute', bottom: '-4px', left: '-18px', fontSize: '6px', color: '#f59e0b' }}>•</span>
      <span style={{ position: 'absolute', top: '-4px', right: '-18px', fontSize: '7px', color: '#ffd700' }}>•</span>
      <span style={{ position: 'absolute', bottom: '-4px', right: '-16px', fontSize: '6px', color: '#f59e0b' }}>•</span>
      <span style={{
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        fontSize: '13px', fontWeight: 900, padding: '6px 16px', borderRadius: '99px',
        background: 'linear-gradient(135deg, #7c5200 0%, #b8860b 15%, #ffd700 35%, #ffec8b 50%, #ffd700 65%, #b8860b 85%, #7c5200 100%)',
        boxShadow: '0 0 16px rgba(255,215,0,0.9), 0 0 32px rgba(255,180,0,0.5), 0 0 48px rgba(255,150,0,0.3), inset 0 1px 0 rgba(255,255,255,0.5)',
        color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,0.5)',
        letterSpacing: '-0.3px', border: '1.5px solid rgba(255,236,139,0.6)',
        filter: 'drop-shadow(0 0 8px rgba(255,215,0,0.6))',
      }}>
        🚀 최상위 개발 기여자
      </span>
    </span>
  )
}

export function PioneerBadge({ size = 'sm' }: { size?: 'sm' | 'md' }) {
  const isLg = size === 'md'
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: '4px',
      fontSize: isLg ? '12px' : '10px',
      fontWeight: 800,
      padding: isLg ? '3px 10px' : '1px 7px',
      borderRadius: '99px',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 40%, #2563eb 70%, #1e3a5f 100%)',
      color: '#93c5fd',
      boxShadow: '0 0 8px rgba(37,99,235,0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
      border: '1px solid rgba(147,197,253,0.4)',
      textShadow: '0 0 6px rgba(147,197,253,0.8)',
      letterSpacing: '-0.2px',
    }}>
      🌌 개척자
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