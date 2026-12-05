'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Badge, UserBadge, BadgeState } from '@/types/badge'
import { BADGE_LIST, BADGE_CATEGORIES, CATEGORY_LABEL, getBadgeMeta } from '@/constants/badgeList'
import BadgeCard from '@/components/badge/BadgeCard'
import StoreTabs from '@/components/badge/StoreTabs'
import UserNickname from '@/components/common/UserNickname'

type StoreTab = 'shop' | 'inventory'

const BANNER_HEIGHT = 0 // 상단 고정 배너 없음 (누적 결제액 바 제거)

export default function BadgeShopPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [nickname, setNickname] = useState('')
  const [activeTab, setActiveTab] = useState<StoreTab>('shop')
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [badgeState, setBadgeState] = useState<BadgeState>({
    myPoints: 0,
    ownedBadgeIds: new Set(),
    equippedSlot1: null,
    equippedSlot2: null,
  })
  const [userBadges, setUserBadges] = useState<UserBadge[]>([])
  const [loading, setLoading] = useState(false)
  const [loadingBadgeId, setLoadingBadgeId] = useState<string | null>(null)
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUser(data.user)
        fetchAll(data.user.id)
      }
    })
  }, [])

  const fetchAll = async (uid: string) => {
    // Fetch profile
    const { data: profile } = await supabase
      .from('profiles').select('points, nickname').eq('id', uid).single()
    if (profile) {
      setNickname(profile.nickname ?? '')
      setBadgeState(prev => ({ ...prev, myPoints: profile.points }))
    }

    // Fetch user badges
    const { data: badges } = await supabase
      .from('user_badges').select('*').eq('user_id', uid)
    if (badges) {
      setUserBadges(badges)
      const owned = new Set(badges.map((b: UserBadge) => b.badge_id))
      const slot1 = badges.find((b: UserBadge) => b.equipped_slot === 1)?.badge_id ?? null
      const slot2 = badges.find((b: UserBadge) => b.equipped_slot === 2)?.badge_id ?? null
      setBadgeState(prev => ({
        ...prev,
        ownedBadgeIds: owned,
        equippedSlot1: slot1,
        equippedSlot2: slot2,
      }))
    }
  }

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  // Purchase handler
  const handlePurchase = async (badge: Badge) => {
    if (!user) return
    setLoadingBadgeId(badge.id)
    const { data, error } = await supabase.rpc('purchase_badge', {
      p_user_id: user.id,
      p_badge_id: badge.id,
      p_price: badge.price,
    })
    setLoadingBadgeId(null)
    if (error) { showToast('오류가 발생했어요.', false); return }
    const res = data as any
    showToast(res.message, res.success)
    if (res.success) fetchAll(user.id)
  }

  // Equip handler
  const handleEquip = async (badgeId: string, slot: 1 | 2) => {
    if (!user) return
    setLoadingBadgeId(badgeId)
    const { data, error } = await supabase.rpc('equip_badge', {
      p_user_id: user.id,
      p_badge_id: badgeId,
      p_slot: slot,
    })
    setLoadingBadgeId(null)
    if (error) { showToast('오류가 발생했어요.', false); return }
    const res = data as any
    showToast(res.message, res.success)
    if (res.success) fetchAll(user.id)
  }

  // Unequip handler
  const handleUnequip = async (badgeId: string) => {
    if (!user) return
    setLoadingBadgeId(badgeId)
    const { data, error } = await supabase.rpc('equip_badge', {
      p_user_id: user.id,
      p_badge_id: badgeId,
      p_slot: 0,  // 0 = unequip
    })
    setLoadingBadgeId(null)
    if (error) { showToast('오류가 발생했어요.', false); return }
    const res = data as any
    showToast(res.message, res.success)
    if (res.success) fetchAll(user.id)
  }

  // Filtered badge list
  const displayBadges = activeTab === 'shop'
    ? BADGE_LIST.filter(b =>
        selectedCategory === 'ALL' || b.category === selectedCategory
      )
    : BADGE_LIST.filter(b => badgeState.ownedBadgeIds.has(b.id))

  const equippedBadges = [badgeState.equippedSlot1, badgeState.equippedSlot2]

  const fmt = (n: number) => n.toLocaleString('ko-KR')

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc',
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif", color: '#0f172a' }}>

      {/* NAV */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', height: '56px',
        display: 'flex', alignItems: 'center', padding: '0 20px', gap: '12px',
        position: 'sticky', top: `${BANNER_HEIGHT}px`, zIndex: 50 }}>
        <button onClick={() => router.back()}
          style={{ width: '32px', height: '32px', border: '1px solid #e5e8eb',
            borderRadius: '8px', cursor: 'pointer', fontSize: '16px', background: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          ←
        </button>
        <span style={{ fontSize: '16px', fontWeight: 800, letterSpacing: '-0.3px', flex: 1 }}>
          Score<span style={{ color: '#3182f6' }}>Wiki</span>
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#8b95a1', marginLeft: '8px' }}>
            BADGE SHOP
          </span>
        </span>
        {user && (
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a',
            border: '1px solid #0f172a', padding: '5px 12px', borderRadius: '6px' }}>
            {fmt(badgeState.myPoints)}P
          </div>
        )}
      </nav>

      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', top: `${BANNER_HEIGHT + 64}px`, left: '50%',
          transform: 'translateX(-50%)',
          background: toast.ok ? '#0f172a' : '#dc2626',
          color: '#fff', padding: '10px 20px', borderRadius: '8px',
          fontSize: '13px', fontWeight: 600, zIndex: 200,
          boxShadow: '0 4px 16px rgba(0,0,0,0.15)', whiteSpace: 'nowrap' }}>
          {toast.msg}
        </div>
      )}

      <div style={{ maxWidth: '640px', margin: '0 auto', padding: '24px 16px 80px' }}>

        {/* Profile preview */}
        {user && (
          <div style={{ background: '#fff', border: '1px solid #e5e8eb', borderRadius: '14px',
            padding: '20px', marginBottom: '20px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#8b95a1',
              letterSpacing: '0.08em', marginBottom: '12px' }}>
              BADGE PREVIEW
            </div>
            <UserNickname
              nickname={nickname}
              badges={equippedBadges}
              size="lg"
            />
            <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
              {[1, 2].map(slot => {
                const equipped = slot === 1 ? badgeState.equippedSlot1 : badgeState.equippedSlot2
                return (
                  <div key={slot} style={{ flex: 1, border: '1px solid #e5e8eb',
                    borderRadius: '8px', padding: '10px', textAlign: 'center' }}>
                    <div style={{ fontSize: '10px', color: '#8b95a1', fontWeight: 600,
                      letterSpacing: '0.06em', marginBottom: '6px' }}>
                      SLOT {slot}
                    </div>
                    {equipped ? (
                      <span style={{ display: 'inline-block',
                        color: '#fff', fontSize: '11px', fontWeight: 800,
                        letterSpacing: '0.03em', padding: '3px 8px', borderRadius: '999px',
                        background: getBadgeMeta(equipped)?.chipBackground ?? '#0f172a' }}>
                        {getBadgeMeta(equipped)?.icon ?? '🏷️'} {getBadgeMeta(equipped)?.label ?? equipped}
                      </span>
                    ) : (
                      <span style={{ fontSize: '11px', color: '#c7cdd4', fontWeight: 600 }}>
                        EMPTY
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Tabs */}
        <StoreTabs
          activeTab={activeTab}
          onChange={setActiveTab}
          ownedCount={badgeState.ownedBadgeIds.size}
        />

        {/* Category filter — shop only */}
        {activeTab === 'shop' && (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '20px',
            overflowX: 'auto', paddingBottom: '4px' }}>
            {['ALL', ...BADGE_CATEGORIES].map(cat => (
              <button key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{ flexShrink: 0, height: '34px', padding: '0 14px',
                  border: `1px solid ${selectedCategory === cat ? '#111827' : '#e5e8eb'}`,
                  borderRadius: '999px',
                  background: selectedCategory === cat ? 'linear-gradient(135deg, #111827, #374151)' : '#fff',
                  color: selectedCategory === cat ? '#fff' : '#6b7280',
                  fontSize: '11px', fontWeight: 800, letterSpacing: '0.04em',
                  cursor: 'pointer', fontFamily: 'inherit' }}>
                {cat === 'ALL' ? 'ALL' : CATEGORY_LABEL[cat as keyof typeof CATEGORY_LABEL]}
              </button>
            ))}
          </div>
        )}

        {/* Badge list */}
        {!user ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#8b95a1' }}>
            <div style={{ fontSize: '14px', fontWeight: 600, marginBottom: '12px' }}>
              로그인이 필요해요
            </div>
            <button onClick={() => router.push('/wiki')}
              style={{ height: '40px', padding: '0 20px', border: '1px solid #0f172a',
                borderRadius: '8px', background: '#0f172a', color: '#fff',
                fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
              로그인하기
            </button>
          </div>
        ) : displayBadges.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px',
            color: '#8b95a1', fontSize: '14px' }}>
            {activeTab === 'inventory' ? '보유한 배지가 없어요' : '배지가 없어요'}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px' }}>
            {displayBadges.map(badge => {
              const myBadge = userBadges.find(ub => ub.badge_id === badge.id)
              const equippedSlot = myBadge?.equipped_slot ?? null
              const slot1Occupied = badgeState.equippedSlot1 !== null && badgeState.equippedSlot1 !== badge.id
              const slot2Occupied = badgeState.equippedSlot2 !== null && badgeState.equippedSlot2 !== badge.id

              return (
                <BadgeCard
                  key={badge.id}
                  badge={badge}
                  mode={activeTab === 'shop' ? 'shop' : 'inventory'}
                  owned={badgeState.ownedBadgeIds.has(badge.id)}
                  myPoints={badgeState.myPoints}
                  equippedSlot={equippedSlot}
                  slot1Occupied={slot1Occupied}
                  slot2Occupied={slot2Occupied}
                  onPurchase={handlePurchase}
                  onEquip={handleEquip}
                  onUnequip={handleUnequip}
                  loading={loadingBadgeId === badge.id}
                />
              )
            })}
          </div>
        )}

        {/* Footer */}
        <div style={{ marginTop: '32px', textAlign: 'center', fontSize: '11px', color: '#c7cdd4' }}>
          © 2026 WJedulab · ScoreWiki
        </div>
      </div>
    </div>
  )
}
