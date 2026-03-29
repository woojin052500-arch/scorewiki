// UserNickname — renders nickname with up to 2 equipped badges
// Usage: <UserNickname nickname="염우진" badges={['FOUNDER', 'VERIFIED']} />

import React from 'react'

interface Props {
  nickname: string
  badges?: (string | null)[]   // array of badge_ids, max 2
  size?: 'sm' | 'md' | 'lg'
}

// Minimalist badge chip — black bg, white text, 1px border, no emoji
function BadgeChip({ label, size }: { label: string; size: 'sm' | 'md' | 'lg' }) {
  const fontSize = size === 'lg' ? '10px' : size === 'md' ? '9px' : '8px'
  const padding  = size === 'lg' ? '2px 6px' : '1px 5px'

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      background: '#0f172a',
      color: '#ffffff',
      fontSize,
      fontWeight: 800,
      letterSpacing: '0.06em',
      padding,
      borderRadius: '3px',
      lineHeight: 1.4,
      flexShrink: 0,
      fontFamily: "-apple-system, 'Apple SD Gothic Neo', sans-serif",
    }}>
      {label}
    </span>
  )
}

export default function UserNickname({ nickname, badges = [], size = 'md' }: Props) {
  const fontSize = size === 'lg' ? '16px' : size === 'md' ? '13px' : '12px'
  const gap      = size === 'lg' ? '6px'  : '4px'

  const validBadges = badges.filter(Boolean) as string[]

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap,
      flexWrap: 'nowrap',
    }}>
      <span style={{
        fontSize,
        fontWeight: 700,
        color: '#191f28',
        whiteSpace: 'nowrap',
        fontFamily: "-apple-system, 'Apple SD Gothic Neo', sans-serif",
      }}>
        {nickname}
      </span>
      {validBadges.map(badgeId => (
        <BadgeChip key={badgeId} label={badgeId} size={size} />
      ))}
    </span>
  )
}
