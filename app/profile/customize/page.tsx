'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import AvatarRenderer, { AvatarConfig, DEFAULT_AVATAR } from '@/components/avatar/AvatarRenderer'

const BANNER_HEIGHT = 80

// ── 아이템 정의 ────────────────────────────────────────────
// 이름 색 (50P)
const NAME_COLORS = [
  { id: 'name_default', label: '기본', value: '#191f28', price: 0 },
  { id: 'name_blue',    label: '블루', value: '#3182f6', price: 50 },
  { id: 'name_red',     label: '레드', value: '#ef4444', price: 50 },
  { id: 'name_green',   label: '그린', value: '#059669', price: 50 },
  { id: 'name_purple',  label: '퍼플', value: '#8b5cf6', price: 50 },
  { id: 'name_orange',  label: '오렌지', value: '#f59e0b', price: 50 },
  { id: 'name_pink',    label: '핑크', value: '#ec4899', price: 50 },
  { id: 'name_gold',    label: '골드 (특별)', value: '#b8860b', price: 200 },
  { id: 'name_rainbow', label: '레인보우 (희귀)', value: 'linear', price: 500 },
]

// 배경 (100P)
const BG_OPTIONS = [
  { id: 'bg_default', label: '기본', type: 'solid' as const, value: '#f2f4f6', price: 0 },
  { id: 'bg_sky',     label: '하늘', type: 'solid' as const, value: '#e8f4fd', price: 100 },
  { id: 'bg_mint',    label: '민트', type: 'solid' as const, value: '#d1fae5', price: 100 },
  { id: 'bg_lavender',label: '라벤더', type: 'solid' as const, value: '#ede9fe', price: 100 },
  { id: 'bg_peach',   label: '피치', type: 'solid' as const, value: '#fee2e2', price: 100 },
  { id: 'bg_lemon',   label: '레몬', type: 'solid' as const, value: '#fef9c3', price: 100 },
  { id: 'bg_navy',    label: '네이비', type: 'solid' as const, value: '#1e3a5f', price: 200 },
  { id: 'bg_grad1',   label: '선셋 그라데이션', type: 'gradient' as const, value: '#f97316', price: 300 },
  { id: 'bg_grad2',   label: '오션 그라데이션', type: 'gradient' as const, value: '#3182f6', price: 300 },
  { id: 'bg_grad3',   label: '퍼플 그라데이션', type: 'gradient' as const, value: '#8b5cf6', price: 300 },
]

// 배경 오브젝트 (50P)
const BG_OBJECTS = [
  { id: 'obj_none',     label: '없음', value: 'none',     price: 0 },
  { id: 'obj_stars',    label: '별',   value: 'stars',    price: 50 },
  { id: 'obj_hearts',   label: '하트', value: 'hearts',   price: 50 },
  { id: 'obj_books',    label: '책',   value: 'books',    price: 50 },
  { id: 'obj_confetti', label: '컨페티', value: 'confetti', price: 100 },
  { id: 'obj_clouds',   label: '구름', value: 'clouds',   price: 50 },
]

// 스킨 색
const SKIN_COLORS = [
  { id: 'skin_light',  label: '밝은', value: '#FFDBB8', price: 0 },
  { id: 'skin_mid',    label: '중간', value: '#E8B89A', price: 0 },
  { id: 'skin_tan',    label: '탄', value: '#C68642', price: 0 },
  { id: 'skin_dark',   label: '다크', value: '#8D5524', price: 0 },
  { id: 'skin_cool',   label: '쿨톤', value: '#F5D5C8', price: 0 },
]

// 얼굴형
const FACE_SHAPES = [
  { id: 'face_round',  label: '둥근형', value: 'round',  price: 0 },
  { id: 'face_oval',   label: '계란형', value: 'oval',   price: 0 },
  { id: 'face_square', label: '각진형', value: 'square', price: 0 },
]

// 헤어 스타일
const HAIR_STYLES = [
  { id: 'hair_default', label: '기본',   value: 'default', price: 0 },
  { id: 'hair_short',   label: '숏컷',   value: 'short',   price: 150 },
  { id: 'hair_long',    label: '롱헤어', value: 'long',    price: 150 },
  { id: 'hair_wavy',    label: '웨이브', value: 'wavy',    price: 150 },
  { id: 'hair_bob',     label: '보브컷', value: 'bob',     price: 150 },
  { id: 'hair_spiky',   label: '뾰족뾰족', value: 'spiky', price: 200 },
  { id: 'hair_bun',     label: '올림머리', value: 'bun',   price: 200 },
]

// 눈 스타일
const EYE_STYLES = [
  { id: 'eye_default', label: '기본',   value: 'default', price: 0 },
  { id: 'eye_round',   label: '동그란', value: 'round',   price: 100 },
  { id: 'eye_sharp',   label: '날카로운', value: 'sharp', price: 100 },
  { id: 'eye_sleepy',  label: '졸린',   value: 'sleepy',  price: 100 },
  { id: 'eye_wink',    label: '윙크',   value: 'wink',    price: 150 },
]

// 눈썹 스타일
const EYEBROW_STYLES = [
  { id: 'brow_default', label: '기본',   value: 'default', price: 0 },
  { id: 'brow_thick',   label: '두꺼운', value: 'thick',   price: 50 },
  { id: 'brow_thin',    label: '가는',   value: 'thin',    price: 50 },
  { id: 'brow_arch',    label: '아치형', value: 'arch',    price: 100 },
]

// 입 스타일
const MOUTH_STYLES = [
  { id: 'mouth_default', label: '기본', value: 'default', price: 0 },
  { id: 'mouth_smile',   label: '미소', value: 'smile',   price: 50 },
  { id: 'mouth_smirk',   label: '씩',   value: 'smirk',   price: 50 },
  { id: 'mouth_open',    label: '활짝', value: 'open',    price: 100 },
]

// 상의 스타일
const OUTFIT_TOPS = [
  { id: 'outfit_basic',   label: '기본 티',     value: 'basic',   price: 0 },
  { id: 'outfit_hoodie',  label: '후드티',      value: 'hoodie',  price: 200 },
  { id: 'outfit_shirt',   label: '셔츠',        value: 'shirt',   price: 150 },
  { id: 'outfit_jacket',  label: '재킷',        value: 'jacket',  price: 250 },
  { id: 'outfit_dress',   label: '원피스',      value: 'dress',   price: 200 },
  { id: 'outfit_uniform', label: '교복',        value: 'uniform', price: 300 },
]

// 악세서리
const ACCESSORIES = [
  { id: 'acc_none',      label: '없음',       value: 'none',       price: 0 },
  { id: 'acc_glasses',   label: '안경',       value: 'glasses',    price: 150 },
  { id: 'acc_sunglasses',label: '선글라스',   value: 'sunglasses', price: 150 },
  { id: 'acc_hat',       label: '모자',       value: 'hat',        price: 200 },
  { id: 'acc_cap',       label: '야구 모자',  value: 'cap',        price: 150 },
  { id: 'acc_headband',  label: '헤어밴드',   value: 'headband',   price: 100 },
  { id: 'acc_earring',   label: '귀걸이',     value: 'earring',    price: 100 },
]

// 헤어 색상
const HAIR_COLORS = [
  { label: '블랙', value: '#1a1a1a' },
  { label: '다크브라운', value: '#2d1b00' },
  { label: '브라운', value: '#6b3a2a' },
  { label: '골든', value: '#c8a951' },
  { label: '블론드', value: '#f5d36b' },
  { label: '레드', value: '#8b1c1c' },
  { label: '핑크', value: '#f48ba0' },
  { label: '퍼플', value: '#7c3aed' },
  { label: '블루', value: '#1d4ed8' },
  { label: '그린', value: '#166534' },
  { label: '화이트', value: '#e8e8e8' },
  { label: '그레이', value: '#6b7280' },
]

// 상의 색상
const OUTFIT_COLORS = [
  '#3182f6','#ef4444','#059669','#8b5cf6','#f59e0b',
  '#ec4899','#06b6d4','#1e3a5f','#374151','#ffffff',
  '#fde68a','#d1fae5','#ede9fe','#fee2e2',
]

type Section = 'name' | 'background' | 'face' | 'hair' | 'eyes' | 'mouth' | 'outfit' | 'accessory'

export default function CustomizePage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [myPoints, setMyPoints] = useState(0)
  const [purchasedItems, setPurchasedItems] = useState<Set<string>>(new Set())
  const [config, setConfig] = useState<AvatarConfig>(DEFAULT_AVATAR)
  const [nameColor, setNameColor] = useState('#191f28')
  const [section, setSection] = useState<Section>('face')
  const [saving, setSaving] = useState(false)
  const [purchasing, setPurchasing] = useState<string | null>(null)
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { router.push('/wiki'); return }
      setUser(data.user)
      fetchData(data.user.id)
    })
  }, [])

  const fetchData = async (uid: string) => {
    const { data: profile } = await supabase
      .from('profiles').select('points').eq('id', uid).single()
    if (profile) setMyPoints(profile.points)

    const { data: custom } = await supabase
      .from('profile_customization').select('*').eq('user_id', uid).maybeSingle()
    if (custom) {
      setPurchasedItems(new Set(custom.purchased_items ?? []))
      setNameColor(custom.name_color ?? '#191f28')
      setConfig({
        bg_type: custom.bg_type ?? 'solid',
        bg_value: custom.bg_value ?? '#f2f4f6',
        bg_object: custom.bg_object ?? 'none',
        skin_color: custom.skin_color ?? '#FFDBB8',
        face_shape: custom.face_shape ?? 'round',
        hair_style: custom.hair_style ?? 'default',
        hair_color: custom.hair_color ?? '#2d1b00',
        eye_style: custom.eye_style ?? 'default',
        eyebrow_style: custom.eyebrow_style ?? 'default',
        mouth_style: custom.mouth_style ?? 'default',
        outfit_top: custom.outfit_top ?? 'basic',
        outfit_color: custom.outfit_color ?? '#3182f6',
        accessory: custom.accessory ?? 'none',
        accessory_color: custom.accessory_color ?? '#ffd700',
      })
    }
  }

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 2500)
  }

  const handlePurchase = async (itemId: string, price: number) => {
    if (!user || price === 0) return
    setPurchasing(itemId)
    const { data, error } = await supabase.rpc('purchase_avatar_item', {
      p_user_id: user.id, p_item_id: itemId, p_price: price,
    })
    setPurchasing(null)
    if (error) { showToast('오류가 발생했어요.', false); return }
    const res = data as any
    showToast(res.message, res.success)
    if (res.success) {
      setPurchasedItems(prev => new Set(prev).add(itemId))
      setMyPoints(prev => prev - price)
    }
  }

  const handleSave = async () => {
    if (!user) return
    setSaving(true)
    const { data, error } = await supabase.rpc('save_avatar', {
      p_user_id: user.id,
      p_data: {
        name_color: nameColor,
        ...config,
      }
    })
    setSaving(false)
    showToast(error ? '저장 실패' : '저장 완료!', !error)
  }

  const isOwned = (itemId: string, price: number) => price === 0 || purchasedItems.has(itemId)

  const fmt = (n: number) => n.toLocaleString('ko-KR')

  const SECTIONS: { key: Section; label: string }[] = [
    { key: 'name',       label: '이름 색' },
    { key: 'background', label: '배경' },
    { key: 'face',       label: '얼굴' },
    { key: 'hair',       label: '머리' },
    { key: 'eyes',       label: '눈/눈썹' },
    { key: 'mouth',      label: '입' },
    { key: 'outfit',     label: '상의' },
    { key: 'accessory',  label: '악세서리' },
  ]

  // 공통 스타일
  const itemBtn = (owned: boolean, active: boolean, price: number, disabled = false): React.CSSProperties => ({
    position: 'relative',
    borderRadius: '10px',
    padding: '10px 8px',
    border: `1.5px solid ${active ? '#191f28' : '#e5e8eb'}`,
    background: active ? '#f8fafc' : '#fff',
    cursor: disabled ? 'not-allowed' : 'pointer',
    fontFamily: 'inherit',
    textAlign: 'center',
    opacity: disabled ? 0.5 : 1,
    boxShadow: active ? '0 0 0 1px #191f28' : 'none',
    transition: 'all 0.12s',
  })

  const priceBadge = (price: number, owned: boolean): React.ReactNode => {
    if (owned || price === 0) return (
      <span style={{ fontSize: '9px', fontWeight: 700, color: '#059669',
        background: '#d1fae5', padding: '1px 4px', borderRadius: '4px',
        display: 'block', marginTop: '3px' }}>
        {price === 0 ? 'FREE' : 'OWNED'}
      </span>
    )
    return (
      <span style={{ fontSize: '9px', fontWeight: 700, color: '#d97706',
        background: '#fef3c7', padding: '1px 4px', borderRadius: '4px',
        display: 'block', marginTop: '3px' }}>
        {fmt(price)}P
      </span>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc',
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif" }}>

      {/* NAV */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', height: '56px',
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: '12px',
        position: 'sticky', top: `${BANNER_HEIGHT}px`, zIndex: 50 }}>
        <button onClick={() => router.back()}
          style={{ width: '32px', height: '32px', border: '1px solid #e5e8eb',
            borderRadius: '8px', background: '#fff', cursor: 'pointer', fontSize: '16px',
            display: 'flex', alignItems: 'center', justifyContent: 'center' }}>←</button>
        <span style={{ fontSize: '16px', fontWeight: 800, flex: 1 }}>
          Score<span style={{ color: '#3182f6' }}>Wiki</span>
          <span style={{ fontSize: '12px', fontWeight: 600, color: '#8b95a1', marginLeft: '8px' }}>
            캐릭터 커스터마이즈
          </span>
        </span>
        <div style={{ fontSize: '13px', fontWeight: 700, color: '#191f28',
          border: '1px solid #e5e8eb', padding: '5px 12px', borderRadius: '8px' }}>
          {fmt(myPoints)}P
        </div>
      </nav>

      {/* Toast */}
      {toast && (
        <div style={{ position: 'fixed', top: `${BANNER_HEIGHT + 64}px`, left: '50%',
          transform: 'translateX(-50%)', zIndex: 200, whiteSpace: 'nowrap',
          background: toast.ok ? '#191f28' : '#dc2626', color: '#fff',
          padding: '10px 20px', borderRadius: '10px', fontSize: '13px', fontWeight: 600,
          boxShadow: '0 4px 16px rgba(0,0,0,0.15)' }}>
          {toast.msg}
        </div>
      )}

      <div style={{ maxWidth: '480px', margin: '0 auto', padding: '20px 16px 100px' }}>

        {/* 캐릭터 프리뷰 */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center',
          marginBottom: '24px' }}>
          <AvatarRenderer config={config} size={200} showBg />
          {/* 이름 미리보기 */}
          <div style={{ marginTop: '14px', fontSize: '18px', fontWeight: 800,
            color: nameColor === 'linear'
              ? 'transparent'
              : nameColor,
            background: nameColor === 'linear'
              ? 'linear-gradient(90deg, #f43f5e, #f59e0b, #3b82f6, #8b5cf6)'
              : 'none',
            WebkitBackgroundClip: nameColor === 'linear' ? 'text' : 'initial',
            WebkitTextFillColor: nameColor === 'linear' ? 'transparent' : 'initial',
          }}>
            {user?.user_metadata?.nickname ?? '닉네임'}
          </div>
        </div>

        {/* 섹션 탭 */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '20px',
          overflowX: 'auto', paddingBottom: '4px' }}>
          {SECTIONS.map(sec => (
            <button key={sec.key} onClick={() => setSection(sec.key)}
              style={{ flexShrink: 0, height: '32px', padding: '0 14px',
                borderRadius: '8px', border: 'none',
                background: section === sec.key ? '#191f28' : '#fff',
                color: section === sec.key ? '#fff' : '#4e5968',
                fontSize: '12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
                boxShadow: section === sec.key ? 'none' : '0 1px 3px rgba(0,0,0,0.08)' }}>
              {sec.label}
            </button>
          ))}
        </div>

        {/* ── 이름 색 섹션 ── */}
        {section === 'name' && (
          <div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#8b95a1',
              letterSpacing: '0.06em', marginBottom: '12px' }}>이름 색상 (50P~)</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' }}>
              {NAME_COLORS.map(item => {
                const owned = isOwned(item.id, item.price)
                const active = nameColor === item.value
                return (
                  <button key={item.id}
                    onClick={async () => {
                      if (!owned) { await handlePurchase(item.id, item.price); return }
                      setNameColor(item.value)
                    }}
                    style={itemBtn(owned, active, item.price)}>
                    <div style={{ width: '32px', height: '16px', borderRadius: '4px', margin: '0 auto 4px',
                      background: item.value === 'linear'
                        ? 'linear-gradient(90deg,#f43f5e,#f59e0b,#3b82f6,#8b5cf6)'
                        : item.value,
                      border: '1px solid #e5e8eb' }} />
                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#191f28' }}>{item.label}</div>
                    {priceBadge(item.price, owned)}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* ── 배경 섹션 ── */}
        {section === 'background' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#8b95a1',
                letterSpacing: '0.06em', marginBottom: '12px' }}>배경 색상 (100P~)</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' }}>
                {BG_OPTIONS.map(item => {
                  const owned = isOwned(item.id, item.price)
                  const active = config.bg_value === item.value
                  return (
                    <button key={item.id}
                      onClick={async () => {
                        if (!owned) { await handlePurchase(item.id, item.price); return }
                        setConfig(p => ({ ...p, bg_type: item.type, bg_value: item.value }))
                      }}
                      style={itemBtn(owned, active, item.price)}>
                      <div style={{ width: '36px', height: '20px', borderRadius: '6px', margin: '0 auto 4px',
                        background: item.type === 'gradient'
                          ? `linear-gradient(135deg, ${item.value}, ${item.value}88)`
                          : item.value,
                        border: '1px solid #e5e8eb' }} />
                      <div style={{ fontSize: '10px', fontWeight: 600, color: '#191f28' }}>{item.label}</div>
                      {priceBadge(item.price, owned)}
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#8b95a1',
                letterSpacing: '0.06em', marginBottom: '12px' }}>배경 장식 (50P~)</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' }}>
                {BG_OBJECTS.map(item => {
                  const owned = isOwned(item.id, item.price)
                  const active = config.bg_object === item.value
                  return (
                    <button key={item.id}
                      onClick={async () => {
                        if (!owned) { await handlePurchase(item.id, item.price); return }
                        setConfig(p => ({ ...p, bg_object: item.value as any }))
                      }}
                      style={itemBtn(owned, active, item.price)}>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#191f28', marginBottom: '2px' }}>
                        {item.label}
                      </div>
                      {priceBadge(item.price, owned)}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── 얼굴 섹션 ── */}
        {section === 'face' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#8b95a1',
                letterSpacing: '0.06em', marginBottom: '12px' }}>스킨 색상 (무료)</div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {SKIN_COLORS.map(item => (
                  <button key={item.id}
                    onClick={() => setConfig(p => ({ ...p, skin_color: item.value }))}
                    style={{ ...itemBtn(true, config.skin_color === item.value, 0),
                      padding: '8px 10px' }}>
                    <div style={{ width: '30px', height: '30px', borderRadius: '50%', margin: '0 auto 4px',
                      background: item.value, border: '1px solid #e5e8eb' }} />
                    <div style={{ fontSize: '10px', color: '#4e5968' }}>{item.label}</div>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#8b95a1',
                letterSpacing: '0.06em', marginBottom: '12px' }}>얼굴형 (무료)</div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {FACE_SHAPES.map(item => (
                  <button key={item.id}
                    onClick={() => setConfig(p => ({ ...p, face_shape: item.value as any }))}
                    style={itemBtn(true, config.face_shape === item.value, 0)}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#191f28' }}>{item.label}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── 머리 섹션 ── */}
        {section === 'hair' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#8b95a1',
                letterSpacing: '0.06em', marginBottom: '12px' }}>헤어 스타일 (150P~)</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' }}>
                {HAIR_STYLES.map(item => {
                  const owned = isOwned(item.id, item.price)
                  const active = config.hair_style === item.value
                  return (
                    <button key={item.id}
                      onClick={async () => {
                        if (!owned) { await handlePurchase(item.id, item.price); return }
                        setConfig(p => ({ ...p, hair_style: item.value as any }))
                      }}
                      style={itemBtn(owned, active, item.price)}>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#191f28', marginBottom: '2px' }}>
                        {item.label}
                      </div>
                      {priceBadge(item.price, owned)}
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#8b95a1',
                letterSpacing: '0.06em', marginBottom: '12px' }}>헤어 색상 (무료)</div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {HAIR_COLORS.map(item => (
                  <button key={item.value}
                    onClick={() => setConfig(p => ({ ...p, hair_color: item.value }))}
                    title={item.label}
                    style={{ width: '36px', height: '36px', borderRadius: '50%', border: 'none',
                      background: item.value, cursor: 'pointer',
                      outline: config.hair_color === item.value ? `3px solid #191f28` : '2px solid #e5e8eb',
                      outlineOffset: '2px' }} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── 눈/눈썹 섹션 ── */}
        {section === 'eyes' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#8b95a1',
                letterSpacing: '0.06em', marginBottom: '12px' }}>눈 스타일 (100P~)</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' }}>
                {EYE_STYLES.map(item => {
                  const owned = isOwned(item.id, item.price)
                  const active = config.eye_style === item.value
                  return (
                    <button key={item.id}
                      onClick={async () => {
                        if (!owned) { await handlePurchase(item.id, item.price); return }
                        setConfig(p => ({ ...p, eye_style: item.value as any }))
                      }}
                      style={itemBtn(owned, active, item.price)}>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#191f28', marginBottom: '2px' }}>
                        {item.label}
                      </div>
                      {priceBadge(item.price, owned)}
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#8b95a1',
                letterSpacing: '0.06em', marginBottom: '12px' }}>눈썹 스타일 (50P~)</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '8px' }}>
                {EYEBROW_STYLES.map(item => {
                  const owned = isOwned(item.id, item.price)
                  const active = config.eyebrow_style === item.value
                  return (
                    <button key={item.id}
                      onClick={async () => {
                        if (!owned) { await handlePurchase(item.id, item.price); return }
                        setConfig(p => ({ ...p, eyebrow_style: item.value as any }))
                      }}
                      style={itemBtn(owned, active, item.price)}>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#191f28', marginBottom: '2px' }}>
                        {item.label}
                      </div>
                      {priceBadge(item.price, owned)}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── 입 섹션 ── */}
        {section === 'mouth' && (
          <div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#8b95a1',
              letterSpacing: '0.06em', marginBottom: '12px' }}>입 모양 (50P~)</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: '8px' }}>
              {MOUTH_STYLES.map(item => {
                const owned = isOwned(item.id, item.price)
                const active = config.mouth_style === item.value
                return (
                  <button key={item.id}
                    onClick={async () => {
                      if (!owned) { await handlePurchase(item.id, item.price); return }
                      setConfig(p => ({ ...p, mouth_style: item.value as any }))
                    }}
                    style={itemBtn(owned, active, item.price)}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#191f28', marginBottom: '2px' }}>
                      {item.label}
                    </div>
                    {priceBadge(item.price, owned)}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* ── 상의 섹션 ── */}
        {section === 'outfit' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#8b95a1',
                letterSpacing: '0.06em', marginBottom: '12px' }}>상의 스타일 (150P~)</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' }}>
                {OUTFIT_TOPS.map(item => {
                  const owned = isOwned(item.id, item.price)
                  const active = config.outfit_top === item.value
                  return (
                    <button key={item.id}
                      onClick={async () => {
                        if (!owned) { await handlePurchase(item.id, item.price); return }
                        setConfig(p => ({ ...p, outfit_top: item.value as any }))
                      }}
                      style={itemBtn(owned, active, item.price)}>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#191f28', marginBottom: '2px' }}>
                        {item.label}
                      </div>
                      {priceBadge(item.price, owned)}
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#8b95a1',
                letterSpacing: '0.06em', marginBottom: '12px' }}>상의 색상 (무료)</div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {OUTFIT_COLORS.map(color => (
                  <button key={color}
                    onClick={() => setConfig(p => ({ ...p, outfit_color: color }))}
                    style={{ width: '36px', height: '36px', borderRadius: '8px', border: 'none',
                      background: color, cursor: 'pointer',
                      outline: config.outfit_color === color ? '3px solid #191f28' : '2px solid #e5e8eb',
                      outlineOffset: '2px' }} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── 악세서리 섹션 ── */}
        {section === 'accessory' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#8b95a1',
                letterSpacing: '0.06em', marginBottom: '12px' }}>악세서리 (100P~)</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' }}>
                {ACCESSORIES.map(item => {
                  const owned = isOwned(item.id, item.price)
                  const active = config.accessory === item.value
                  return (
                    <button key={item.id}
                      onClick={async () => {
                        if (!owned) { await handlePurchase(item.id, item.price); return }
                        setConfig(p => ({ ...p, accessory: item.value as any }))
                      }}
                      style={itemBtn(owned, active, item.price)}>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#191f28', marginBottom: '2px' }}>
                        {item.label}
                      </div>
                      {priceBadge(item.price, owned)}
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#8b95a1',
                letterSpacing: '0.06em', marginBottom: '12px' }}>악세서리 색상 (무료)</div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {['#ffd700','#c0c0c0','#b87333','#191f28','#3b82f6','#ec4899','#ef4444','#059669'].map(color => (
                  <button key={color}
                    onClick={() => setConfig(p => ({ ...p, accessory_color: color }))}
                    style={{ width: '36px', height: '36px', borderRadius: '8px', border: 'none',
                      background: color, cursor: 'pointer',
                      outline: config.accessory_color === color ? '3px solid #191f28' : '2px solid #e5e8eb',
                      outlineOffset: '2px' }} />
                ))}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* 저장 버튼 - 하단 고정 */}
      <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50,
        background: '#fff', borderTop: '1px solid #e5e8eb', padding: '12px 20px',
        display: 'flex', gap: '10px' }}>
        <button onClick={() => setConfig(DEFAULT_AVATAR)}
          style={{ height: '48px', padding: '0 20px', borderRadius: '12px',
            border: '1px solid #e5e8eb', background: '#fff', color: '#4e5968',
            fontSize: '13px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
          초기화
        </button>
        <button onClick={handleSave} disabled={saving}
          style={{ flex: 1, height: '48px', borderRadius: '12px', border: 'none',
            background: saving ? '#f2f4f6' : '#191f28',
            color: saving ? '#8b95a1' : '#fff',
            fontSize: '15px', fontWeight: 800, cursor: saving ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit', transition: 'all 0.15s' }}>
          {saving ? '저장 중...' : '저장하기'}
        </button>
      </div>
    </div>
  )
}
