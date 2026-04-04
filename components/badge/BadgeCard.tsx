'use client'
import React from 'react'
import { Badge } from '@/types/badge'

interface Props {
  badge: Badge
  mode: 'shop' | 'inventory'
  owned: boolean
  myPoints: number
  equippedSlot: 1 | 2 | null
  slot1Occupied: boolean
  slot2Occupied: boolean
  onPurchase: (badge: Badge) => Promise<void>
  onEquip: (badgeId: string, slot: 1 | 2) => Promise<void>
  onUnequip: (badgeId: string) => Promise<void>
  loading: boolean
}

const CATEGORY_COLOR: Record<string, string> = {
  LEGACY: '#c2410c',
  ACADEMIC: '#1d4ed8',
  CHALLENGE: '#15803d',
  SOCIAL: '#7c3aed',
  SPECIAL: '#0f766e',
}

export default function BadgeCard({
  badge, mode, owned, myPoints, equippedSlot,
  slot1Occupied, slot2Occupied,
  onPurchase, onEquip, onUnequip, loading,
}: Props) {
  const fmt = (n: number) => n.toLocaleString('ko-KR')
  const canAfford = myPoints >= badge.price
  const isEquipped = equippedSlot !== null
  const accent = badge.accentColor ?? CATEGORY_COLOR[badge.category] ?? '#0f172a'
  const nextSlot: 1 | 2 | null = !slot1Occupied ? 1 : !slot2Occupied ? 2 : null

  return (
    <div style={{
      background: '#fff',
      border: `1px solid ${isEquipped ? `${accent}55` : '#e5e8eb'}`,
      borderRadius: '18px',
      overflow: 'hidden',
      boxShadow: isEquipped ? `0 10px 24px ${accent}22` : '0 8px 20px rgba(15,23,42,0.06)',
      transition: 'all 0.18s',
    }}>
      <div style={{
        background: badge.cardGradient ?? 'linear-gradient(135deg, #f8fafc, #e2e8f0)',
        padding: '16px 16px 14px',
        borderBottom: '1px solid rgba(255,255,255,0.5)',
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
              background: 'rgba(255,255,255,0.72)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6)',
            }}>
              {badge.icon ?? '🏷️'}
            </div>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 900, color: '#0f172a' }}>{badge.label}</div>
              <div style={{ fontSize: '11px', fontWeight: 800, color: accent, marginTop: '3px', letterSpacing: '0.06em' }}>
                {badge.category}
              </div>
            </div>
          </div>
          {isEquipped && (
            <span style={{
              fontSize: '10px',
              fontWeight: 800,
              color: '#fff',
              background: accent,
              padding: '4px 8px',
              borderRadius: '999px',
            }}>
              SLOT {equippedSlot}
            </span>
          )}
        </div>
      </div>

      <div style={{ padding: '16px' }}>
        <p style={{ fontSize: '12px', color: '#4e5968', lineHeight: 1.7, margin: 0, marginBottom: '14px' }}>
          {badge.description}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
          <div>
            <div style={{ fontSize: '11px', color: '#8b95a1', marginBottom: '3px' }}>가격</div>
            <div style={{ fontSize: '18px', fontWeight: 900, color: accent }}>
              {badge.grantOnly ? 'ADMIN' : badge.price === 0 ? 'FREE' : `${fmt(badge.price)}P`}
            </div>
          </div>

          {mode === 'shop' && !badge.grantOnly && (
            owned ? (
              <span style={{
                fontSize: '11px',
                fontWeight: 800,
                color: '#166534',
                background: '#dcfce7',
                padding: '8px 12px',
                borderRadius: '10px',
              }}>
                보유 중
              </span>
            ) : (
              <button
                onClick={() => onPurchase(badge)}
                disabled={!canAfford || loading}
                style={{
                  height: '38px',
                  padding: '0 14px',
                  border: 'none',
                  borderRadius: '12px',
                  background: canAfford ? accent : '#f3f4f6',
                  color: canAfford ? '#fff' : '#9ca3af',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: canAfford && !loading ? 'pointer' : 'not-allowed',
                  fontFamily: 'inherit',
                  boxShadow: canAfford ? `0 10px 18px ${accent}33` : 'none',
                }}
              >
                {!canAfford ? '포인트 부족' : loading ? '처리 중...' : '구매하기'}
              </button>
            )
          )}

          {mode === 'inventory' && (
            isEquipped ? (
              <button
                onClick={() => onUnequip(badge.id)}
                disabled={loading}
                style={{
                  height: '38px',
                  padding: '0 14px',
                  border: `1px solid ${accent}55`,
                  borderRadius: '12px',
                  background: '#fff',
                  color: accent,
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontFamily: 'inherit',
                }}
              >
                해제하기
              </button>
            ) : (
              <button
                onClick={() => nextSlot && onEquip(badge.id, nextSlot)}
                disabled={!nextSlot || loading}
                style={{
                  height: '38px',
                  padding: '0 14px',
                  border: 'none',
                  borderRadius: '12px',
                  background: nextSlot ? accent : '#f3f4f6',
                  color: nextSlot ? '#fff' : '#9ca3af',
                  fontSize: '12px',
                  fontWeight: 800,
                  cursor: nextSlot && !loading ? 'pointer' : 'not-allowed',
                  fontFamily: 'inherit',
                }}
              >
                {!nextSlot ? '슬롯 가득 참' : loading ? '처리 중...' : `장착하기 (${nextSlot}번)`}
              </button>
            )
          )}

          {mode === 'shop' && badge.grantOnly && (
            <span style={{
              fontSize: '11px',
              fontWeight: 800,
              color: '#8b95a1',
              background: '#f8fafc',
              padding: '8px 12px',
              borderRadius: '10px',
            }}>
              관리자 지급
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
