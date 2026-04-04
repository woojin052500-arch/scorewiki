import React from 'react'
import { getBadgeMeta } from '@/constants/badgeList'

interface Props {
  nickname: string
  badges?: (string | null)[]
  size?: 'sm' | 'md' | 'lg'
}

function BadgeChip({ badgeId, size }: { badgeId: string; size: 'sm' | 'md' | 'lg' }) {
  const badge = getBadgeMeta(badgeId)
  const fontSize = size === 'lg' ? '10px' : size === 'md' ? '9px' : '8px'
  const padding = size === 'lg' ? '3px 8px' : size === 'md' ? '2px 7px' : '1px 6px'

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      background: badge?.chipBackground ?? 'linear-gradient(135deg, #1f2937, #111827)',
      color: badge?.chipColor ?? '#ffffff',
      fontSize,
      fontWeight: 800,
      letterSpacing: '0.03em',
      padding,
      borderRadius: '999px',
      lineHeight: 1.35,
      flexShrink: 0,
      boxShadow: '0 6px 16px rgba(15,23,42,0.12)',
      fontFamily: "-apple-system, 'Apple SD Gothic Neo', sans-serif",
    }}>
      <span>{badge?.icon ?? '🏷️'}</span>
      <span>{badge?.label ?? badgeId}</span>
    </span>
  )
}

export default function UserNickname({ nickname, badges = [], size = 'md' }: Props) {
  const fontSize = size === 'lg' ? '16px' : size === 'md' ? '13px' : '12px'
  const gap = size === 'lg' ? '6px' : '4px'
  const validBadges = badges.filter(Boolean) as string[]

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap,
      flexWrap: 'wrap',
    }}>
      <span style={{
        fontSize,
        fontWeight: 800,
        color: '#191f28',
        whiteSpace: 'nowrap',
        fontFamily: "-apple-system, 'Apple SD Gothic Neo', sans-serif",
      }}>
        {nickname}
      </span>
      {validBadges.map(badgeId => (
        <BadgeChip key={badgeId} badgeId={badgeId} size={size} />
      ))}
    </span>
  )
}
