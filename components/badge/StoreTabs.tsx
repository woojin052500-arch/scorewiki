// StoreTabs — tab switcher for Shop / My Badges
'use client'
import React from 'react'

type StoreTab = 'shop' | 'inventory'

interface Props {
  activeTab: StoreTab
  onChange: (tab: StoreTab) => void
  ownedCount: number
}

export default function StoreTabs({ activeTab, onChange, ownedCount }: Props) {
  const tabs: { key: StoreTab; label: string }[] = [
    { key: 'shop',      label: 'BADGE SHOP' },
    { key: 'inventory', label: `MY BADGES${ownedCount > 0 ? ` (${ownedCount})` : ''}` },
  ]

  return (
    <div style={{
      display: 'flex',
      borderBottom: '1px solid #e5e8eb',
      background: '#fff',
      marginBottom: '24px',
    }}>
      {tabs.map(t => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          style={{
            flex: 1,
            height: '48px',
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            fontFamily: 'inherit',
            fontSize: '13px',
            fontWeight: activeTab === t.key ? 800 : 500,
            letterSpacing: '0.06em',
            color: activeTab === t.key ? '#0f172a' : '#8b95a1',
            borderBottom: `2px solid ${activeTab === t.key ? '#0f172a' : 'transparent'}`,
            marginBottom: '-1px',
            transition: 'all 0.15s',
          }}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}
