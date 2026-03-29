// BadgeCard — individual badge card with purchase/equip logic
'use client'
import React from 'react'
import { Badge } from '@/types/badge'

interface Props {
  badge: Badge
  mode: 'shop' | 'inventory'   // shop = buy, inventory = equip
  owned: boolean
  myPoints: number
  equippedSlot: 1 | 2 | null   // which slot this badge occupies (null = unequipped)
  slot1Occupied: boolean        // whether slot 1 is taken by another badge
  slot2Occupied: boolean
  onPurchase: (badge: Badge) => Promise<void>
  onEquip: (badgeId: string, slot: 1 | 2) => Promise<void>
  onUnequip: (badgeId: string) => Promise<void>
  loading: boolean
}

const CATEGORY_COLOR: Record<string, string> = {
  LEGACY:    '#0f172a',
  ACADEMIC:  '#1e40af',
  CHALLENGE: '#166534',
  SOCIAL:    '#7c3aed',
  SPECIAL:   '#92400e',
}

export default function BadgeCard({
  badge, mode, owned, myPoints, equippedSlot,
  slot1Occupied, slot2Occupied,
  onPurchase, onEquip, onUnequip, loading,
}: Props) {
  const fmt = (n: number) => n.toLocaleString('ko-KR')
  const canAfford = myPoints >= badge.price
  const isEquipped = equippedSlot !== null
  const catColor = CATEGORY_COLOR[badge.category] ?? '#0f172a'

  // Determine available slot for equipping
  const nextSlot: 1 | 2 | null = !slot1Occupied ? 1 : !slot2Occupied ? 2 : null
  const canEquip = nextSlot !== null || isEquipped  // can always unequip

  return (
    <div style={{
      background: '#fff',
      border: `1px solid ${isEquipped ? '#0f172a' : '#e5e8eb'}`,
      borderRadius: '12px',
      padding: '16px',
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      boxShadow: isEquipped ? '0 0 0 1px #0f172a' : 'none',
      transition: 'all 0.15s',
    }}>
      {/* Badge label + category */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <span style={{
            display: 'inline-block',
            background: '#0f172a',
            color: '#fff',
            fontSize: '12px',
            fontWeight: 800,
            letterSpacing: '0.08em',
            padding: '3px 8px',
            borderRadius: '4px',
          }}>
            {badge.label}
          </span>
          {isEquipped && (
            <span style={{
              marginLeft: '6px',
              fontSize: '10px',
              fontWeight: 700,
              color: '#0f172a',
              border: '1px solid #0f172a',
              padding: '2px 6px',
              borderRadius: '4px',
            }}>
              SLOT {equippedSlot}
            </span>
          )}
        </div>
        <span style={{
          fontSize: '10px',
          fontWeight: 700,
          color: catColor,
          border: `1px solid ${catColor}`,
          padding: '2px 6px',
          borderRadius: '4px',
          letterSpacing: '0.05em',
        }}>
          {badge.category}
        </span>
      </div>

      {/* Description */}
      <p style={{
        fontSize: '12px',
        color: '#4e5968',
        lineHeight: 1.6,
        margin: 0,
      }}>
        {badge.description}
      </p>

      {/* Price / Action */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '2px' }}>
        <span style={{ fontSize: '13px', fontWeight: 800, color: '#0f172a' }}>
          {badge.grantOnly
            ? 'GRANT ONLY'
            : badge.price === 0
              ? 'FREE'
              : `${fmt(badge.price)}P`}
        </span>

        {/* Shop mode */}
        {mode === 'shop' && !badge.grantOnly && (
          owned ? (
            <span style={{
              fontSize: '11px', fontWeight: 700,
              border: '1px solid #e5e8eb', color: '#8b95a1',
              padding: '5px 12px', borderRadius: '6px',
            }}>
              PURCHASED
            </span>
          ) : (
            <button
              onClick={() => onPurchase(badge)}
              disabled={!canAfford || loading}
              style={{
                height: '32px', padding: '0 14px',
                border: `1px solid ${canAfford ? '#0f172a' : '#e5e8eb'}`,
                borderRadius: '6px',
                background: canAfford ? '#0f172a' : '#f8fafc',
                color: canAfford ? '#fff' : '#8b95a1',
                fontSize: '11px', fontWeight: 800,
                letterSpacing: '0.04em',
                cursor: canAfford && !loading ? 'pointer' : 'not-allowed',
                fontFamily: 'inherit',
                transition: 'all 0.15s',
              }}
            >
              {!canAfford ? 'INSUFFICIENT BALANCE' : loading ? '...' : 'PURCHASE'}
            </button>
          )
        )}

        {/* Inventory mode */}
        {mode === 'inventory' && (
          isEquipped ? (
            <button
              onClick={() => onUnequip(badge.id)}
              disabled={loading}
              style={{
                height: '32px', padding: '0 14px',
                border: '1px solid #0f172a',
                borderRadius: '6px',
                background: '#fff',
                color: '#0f172a',
                fontSize: '11px', fontWeight: 800,
                letterSpacing: '0.04em',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit',
              }}
            >
              UNEQUIP
            </button>
          ) : (
            <button
              onClick={() => nextSlot && onEquip(badge.id, nextSlot)}
              disabled={!nextSlot || loading}
              style={{
                height: '32px', padding: '0 14px',
                border: `1px solid ${nextSlot ? '#0f172a' : '#e5e8eb'}`,
                borderRadius: '6px',
                background: nextSlot ? '#0f172a' : '#f8fafc',
                color: nextSlot ? '#fff' : '#8b95a1',
                fontSize: '11px', fontWeight: 800,
                letterSpacing: '0.04em',
                cursor: nextSlot && !loading ? 'pointer' : 'not-allowed',
                fontFamily: 'inherit',
              }}
            >
              {!nextSlot ? 'SLOTS FULL' : loading ? '...' : `EQUIP (SLOT ${nextSlot})`}
            </button>
          )
        )}

        {/* Shop mode + grantOnly */}
        {mode === 'shop' && badge.grantOnly && (
          <span style={{
            fontSize: '11px', fontWeight: 700,
            border: '1px solid #e5e8eb', color: '#8b95a1',
            padding: '5px 12px', borderRadius: '6px',
          }}>
            ADMIN ONLY
          </span>
        )}
      </div>
    </div>
  )
}
