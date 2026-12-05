'use client'
import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import AvatarRenderer, { AvatarConfig, DEFAULT_AVATAR } from '@/components/avatar/AvatarRenderer'
import { invalidateAvatarCache } from '@/components/avatar/AvatarPreview'
import { EFFECT_OPTIONS, FRAME_OPTIONS, NAME_COLOR_OPTIONS, UNIFORM_PRESETS } from '@/constants/shopCatalog'

const BANNER_HEIGHT = 0 // 상단 고정 배너 없음 (누적 결제액 바 제거)

// ── 아이템 카탈로그 ──────────────────────────────────────────
const HAIR_STYLES = [
  { id: 'hair_long',     label: '긴 생머리',  value: 'long',     price: 0 },
  { id: 'hair_short',    label: '단발',       value: 'short',    price: 200 },
  { id: 'hair_wavy',     label: '웨이브',     value: 'wavy',     price: 300 },
  { id: 'hair_bob',      label: '보브컷',     value: 'bob',      price: 300 },
  { id: 'hair_ponytail', label: '포니테일',   value: 'ponytail', price: 200 },
  { id: 'hair_twintail', label: '트윈테일',   value: 'twintail', price: 400 },
  { id: 'hair_bun',      label: '올림머리',   value: 'bun',      price: 400 },
]

const HAIR_COLORS = [
  { label: '블랙',       hair: '#1a1a1a', highlight: '#5a4a3a' },
  { label: '다크브라운', hair: '#3D1F0F', highlight: '#8B5C3A' },
  { label: '브라운',     hair: '#6B3A2A', highlight: '#C8935A' },
  { label: '카라멜',     hair: '#9C6B3A', highlight: '#E0AA72' },
  { label: '애쉬블론드', hair: '#C8B090', highlight: '#EDD9B0' },
  { label: '골든블론드', hair: '#C8A030', highlight: '#F0D060' },
  { label: '코퍼레드',   hair: '#9B3E2A', highlight: '#E07050' },
  { label: '버건디',     hair: '#5C1E2A', highlight: '#A04060' },
  { label: '핑크',       hair: '#D05880', highlight: '#F0A0C0' },
  { label: '퍼플',       hair: '#5A2080', highlight: '#A060D0' },
  { label: '블루블랙',   hair: '#1a1a2e', highlight: '#4060A0' },
  { label: '실버',       hair: '#909090', highlight: '#D0D0E0' },
]

const EYE_STYLES = [
  { id: 'eye_default', label: '기본',   value: 'default', price: 0 },
  { id: 'eye_sharp',   label: '샤프',   value: 'sharp',   price: 200 },
  { id: 'eye_soft',    label: '부드러운', value: 'soft',  price: 200 },
  { id: 'eye_cat',     label: '고양이눈', value: 'cat',   price: 300 },
]

const EYEBROW_STYLES = [
  { id: 'brow_default', label: '기본 아치', value: 'default', price: 0 },
  { id: 'brow_thick',   label: '도톰한 결', value: 'thick',   price: 200 },
  { id: 'brow_thin',    label: '슬림 라인', value: 'thin',    price: 200 },
  { id: 'brow_arch',    label: '리프트 아치', value: 'arch',  price: 300 },
] as const

const EYE_COLORS = [
  { label: '다크브라운', value: '#2D1B0E' },
  { label: '브라운',     value: '#6B3A1A' },
  { label: '헤이즐',     value: '#8B6040' },
  { label: '그린',       value: '#2D5A2D' },
  { label: '블루',       value: '#2D4A7A' },
  { label: '블루그레이', value: '#5A6E8A' },
  { label: '보라',       value: '#5A2A6A' },
  { label: '레드브라운', value: '#6A1A1A' },
]

const EYESHADOW_COLORS = [
  { label: '핑크',       value: '#C084A0' },
  { label: '로즈',       value: '#B05070' },
  { label: '피치',       value: '#D09878' },
  { label: '코랄',       value: '#C07060' },
  { label: '퍼플',       value: '#8060A0' },
  { label: '라벤더',     value: '#A090C0' },
  { label: '브라운',     value: '#806050' },
  { label: '스모키',     value: '#404050' },
  { label: '내추럴',     value: '#C0A090' },
]

const SKIN_COLORS = [
  { label: '밝은 쿨톤', value: '#F5D5C8', price: 0 },
  { label: '밝은 웜톤', value: '#FDDBB4', price: 0 },
  { label: '아이보리',  value: '#F0D0B0', price: 0 },
  { label: '베이지',    value: '#E8C090', price: 0 },
  { label: '탄',        value: '#C89070', price: 0 },
  { label: '다크',      value: '#A06845', price: 0 },
]

const FACE_SHAPES = [
  { label: '계란형', value: 'oval',  price: 0 },
  { label: '둥근형', value: 'round', price: 0 },
  { label: '하트형', value: 'heart', price: 0 },
]

const LIP_COLORS = [
  { label: '누드핑크', value: '#E8A090' },
  { label: '로즈',     value: '#D4617A' },
  { label: '레드',     value: '#C02040' },
  { label: '베리',     value: '#9A2050' },
  { label: '코랄',     value: '#E07055' },
  { label: '피치',     value: '#E09880' },
  { label: '브라운',   value: '#A06050' },
  { label: '베이지',   value: '#C0A090' },
]

const BLUSH_COLORS = [
  { label: '핑크', value: '#F4A0B0' },
  { label: '피치', value: '#F4B898' },
  { label: '코랄', value: '#F09080' },
  { label: '로즈', value: '#E08090' },
  { label: '라벤더', value: '#C0A8D0' },
  { label: '없음', value: '#F5D5C8' },
]

const MOUTH_STYLES = [
  { id: 'mouth_natural', label: '자연스러운', value: 'natural', price: 0 },
  { id: 'mouth_smile',   label: '미소',       value: 'smile',   price: 200 },
  { id: 'mouth_pout',    label: '볼록',       value: 'pout',    price: 200 },
]

const OUTFIT_TOPS = [
  { id: 'outfit_off',     label: '오프숄더',  value: 'off_shoulder', price: 0 },
  { id: 'outfit_tube',    label: '튜브탑',    value: 'tube',         price: 300 },
  { id: 'outfit_hoodie',  label: '후드티',    value: 'hoodie',       price: 400 },
  { id: 'outfit_uniform', label: '교복',      value: 'uniform',      price: 800 },
  { id: 'outfit_basic',   label: '기본',      value: 'basic',        price: 0 },
  { id: 'outfit_dress',   label: '드레스',    value: 'dress',        price: 600 },
]

const OUTFIT_COLORS = [
  '#1a1a1a','#2d2d2d','#ffffff','#f8f0e8',
  '#3182f6','#1e40af','#dc2626','#991b1b',
  '#059669','#065f46','#8b5cf6','#6d28d9',
  '#f59e0b','#92400e','#ec4899','#be185d',
]

const ACCESSORIES = [
  { id: 'acc_none',     label: '없음',       value: 'none',      price: 0 },
  { id: 'acc_glasses',  label: '안경',       value: 'glasses',   price: 200 },
  { id: 'acc_earring',  label: '귀걸이',     value: 'earring',   price: 200 },
  { id: 'acc_necklace', label: '목걸이',     value: 'necklace',  price: 200 },
  { id: 'acc_headband', label: '헤어밴드',   value: 'headband',  price: 200 },
  { id: 'acc_beret',    label: '베레모',     value: 'beret',     price: 200 },
]

const BG_OPTIONS = [
  { id: 'bg_sky',    label: '하늘', type: 'gradient' as const, value: '#a8d8ea', price: 0 },
  { id: 'bg_mint',   label: '민트', type: 'gradient' as const, value: '#b8e8d0', price: 0 },
  { id: 'bg_lav',    label: '라벤더', type: 'gradient' as const, value: '#c8b8e8', price: 0 },
  { id: 'bg_peach',  label: '피치', type: 'gradient' as const, value: '#f0c8b8', price: 0 },
  { id: 'bg_rose',   label: '로즈', type: 'solid'    as const, value: '#f0b8c8', price: 0 },
  { id: 'bg_cream',  label: '크림', type: 'solid'    as const, value: '#f8f0e0', price: 0 },
  { id: 'bg_black',  label: '블랙', type: 'solid'    as const, value: '#1a1a2e', price: 200 },
  { id: 'bg_navy',   label: '네이비', type: 'solid'  as const, value: '#1e2a4a', price: 200 },
]

const ACCESSORY_COLORS = [
  '#c0c0c0','#ffd700','#b87333','#1a1a1a',
  '#3b82f6','#ec4899','#ef4444','#059669',
  '#fff','#f8f0e0',
]

type Section = 'identity' | 'hair' | 'eyes' | 'lips' | 'face' | 'outfit' | 'accessory' | 'background'

const SECTION_META: Record<Section, { title: string; description: string; accent: string }> = {
  identity: {
    title: '프로필 존재감 세팅',
    description: '닉네임 색상, 프레임, 배경 효과, 특목고 교복 프리셋처럼 한 번에 인상을 바꾸는 요소를 모았습니다.',
    accent: '#2563eb',
  },
  hair: {
    title: '헤어 실루엣 조정',
    description: '스타일과 컬러 조합이 얼굴 분위기를 크게 바꿉니다. 먼저 헤어를 잡고 나머지를 맞추는 편이 좋아요.',
    accent: '#9333ea',
  },
  eyes: {
    title: '눈매와 인상 디테일',
    description: '눈 스타일, 눈동자, 섀도, 눈썹까지 같이 보면 더 정교하게 캐릭터 무드가 맞습니다.',
    accent: '#ec4899',
  },
  lips: {
    title: '표정과 생기 조정',
    description: '입 모양, 립 컬러, 블러셔로 차분한 무드부터 화사한 무드까지 미세하게 조정할 수 있어요.',
    accent: '#f97316',
  },
  face: {
    title: '기본 얼굴 베이스',
    description: '얼굴형과 스킨 톤은 전체 룩의 중심입니다. 헤어와 의상보다 먼저 맞추면 완성도가 좋아집니다.',
    accent: '#14b8a6',
  },
  outfit: {
    title: '패션과 교복 스타일링',
    description: '캐주얼, 후드, 드레스, 교복까지 실루엣을 바꾸고 컬러를 조합해서 캐릭터 개성을 만드세요.',
    accent: '#7c3aed',
  },
  accessory: {
    title: '작은 포인트 마감',
    description: '안경, 베레모, 목걸이처럼 작은 요소가 캐릭터 톤을 완성합니다.',
    accent: '#0f766e',
  },
  background: {
    title: '프로필 무드 배경',
    description: '게시판과 프로필에서 가장 먼저 보이는 색감입니다. 아바타 의상과 함께 톤을 맞추면 더 깔끔해져요.',
    accent: '#0ea5e9',
  },
}

const STYLE_PRESETS: Array<{
  id: string
  title: string
  subtitle: string
  accent: string
  config: Partial<AvatarConfig>
  section: Section
}> = [
  {
    id: 'preset-idol',
    title: '아이돌 데뷔컷',
    subtitle: '부드러운 눈매와 핑크 포인트',
    accent: '#ec4899',
    section: 'eyes',
    config: {
      hair_style: 'wavy',
      hair_color: '#5C1E2A',
      hair_highlight: '#A04060',
      eye_style: 'soft',
      eyebrow_style: 'arch',
      lip_color: '#D4617A',
      blush_color: '#F4A0B0',
      outfit_top: 'dress',
      outfit_color: '#111827',
      bg_type: 'gradient',
      bg_value: '#f0c8b8',
      bg_object: 'hearts',
    },
  },
  {
    id: 'preset-academy',
    title: '특목고 면접룩',
    subtitle: '깔끔한 교복 무드와 블루 톤',
    accent: '#2563eb',
    section: 'identity',
    config: {
      outfit_top: 'uniform',
      outfit_color: '#153e75',
      accessory: 'glasses',
      accessory_color: '#111827',
      eye_style: 'sharp',
      eyebrow_style: 'thin',
      hair_style: 'short',
      hair_color: '#1a1a2e',
      hair_highlight: '#4060A0',
      bg_type: 'gradient',
      bg_value: '#bfdbfe',
      bg_object: 'books',
    },
  },
  {
    id: 'preset-campus',
    title: '캠퍼스 데일리',
    subtitle: '후드티와 내추럴 톤 조합',
    accent: '#0f766e',
    section: 'outfit',
    config: {
      hair_style: 'ponytail',
      hair_color: '#6B3A2A',
      hair_highlight: '#C8935A',
      eye_style: 'default',
      eyebrow_style: 'default',
      mouth_style: 'smile',
      outfit_top: 'hoodie',
      outfit_color: '#059669',
      accessory: 'necklace',
      accessory_color: '#c0c0c0',
      bg_type: 'gradient',
      bg_value: '#b8e8d0',
      bg_object: 'clouds',
    },
  },
  {
    id: 'preset-luxury',
    title: '블랙 라벨',
    subtitle: '또렷한 인상과 딥 컬러 룩',
    accent: '#111827',
    section: 'background',
    config: {
      hair_style: 'long',
      hair_color: '#1a1a1a',
      hair_highlight: '#5a4a3a',
      eye_style: 'cat',
      eyebrow_style: 'thick',
      mouth_style: 'pout',
      lip_color: '#9A2050',
      outfit_top: 'off_shoulder',
      outfit_color: '#1a1a1a',
      accessory: 'earring',
      accessory_color: '#ffd700',
      bg_type: 'solid',
      bg_value: '#1a1a2e',
      bg_object: 'stars',
    },
  },
]

export default function CustomizePage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [isMobile, setIsMobile] = useState(true)
  const [myPoints, setMyPoints] = useState(0)
  const [purchasedItems, setPurchasedItems] = useState<Set<string>>(new Set())
  const [config, setConfig] = useState<AvatarConfig>(DEFAULT_AVATAR)
  const [nameColor, setNameColor] = useState('#191f28')
  const [frameStyle, setFrameStyle] = useState<'classic' | 'gold' | 'neon'>('classic')
  const [frameColor, setFrameColor] = useState('#ffffff')
  const [section, setSection] = useState<Section>('identity')
  const [autoRotate, setAutoRotate] = useState(true)
  const [saving, setSaving] = useState(false)
  const [purchasingId, setPurchasingId] = useState<string|null>(null)
  const [toast, setToast] = useState<{msg:string;ok:boolean}|null>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { router.push('/wiki'); return }
      setUser(data.user)
      loadData(data.user.id)
    })
  }, [])

  useEffect(() => {
    const syncViewport = () => setIsMobile(window.innerWidth < 980)
    syncViewport()
    window.addEventListener('resize', syncViewport)
    return () => window.removeEventListener('resize', syncViewport)
  }, [])

  const loadData = async (uid: string) => {
    const { data: profile } = await supabase.from('profiles').select('points').eq('id', uid).single()
    if (profile) setMyPoints(profile.points)
    const { data: custom } = await supabase.from('profile_customization')
      .select('*').eq('user_id', uid).maybeSingle()
    if (custom) {
      setNameColor(custom.name_color ?? '#191f28')
      setFrameStyle(custom.frame_style ?? 'classic')
      setFrameColor(custom.frame_color ?? '#ffffff')
      setPurchasedItems(new Set(custom.purchased_items ?? []))
      setConfig({
        bg_type: custom.bg_type ?? 'gradient',
        bg_value: custom.bg_value ?? '#a8d8ea',
        bg_object: custom.bg_object ?? 'none',
        skin_color: custom.skin_color ?? '#FDDBB4',
        face_shape: custom.face_shape ?? 'oval',
        hair_style: custom.hair_style ?? 'long',
        hair_color: custom.hair_color ?? '#6B3A2A',
        hair_highlight: custom.hair_highlight ?? '#C8935A',
        eye_style: custom.eye_style ?? 'default',
        eye_color: custom.eye_color ?? '#3D2B1F',
        eyeshadow_color: custom.eyeshadow_color ?? '#C084A0',
        eyebrow_style: custom.eyebrow_style ?? 'default',
        mouth_style: custom.mouth_style ?? 'natural',
        lip_color: custom.lip_color ?? '#D4617A',
        outfit_top: custom.outfit_top ?? 'off_shoulder',
        outfit_color: custom.outfit_color ?? '#1a1a1a',
        accessory: custom.accessory ?? 'necklace',
        accessory_color: custom.accessory_color ?? '#C0C0C0',
        blush_color: custom.blush_color ?? '#F4A0B0',
      })
    }
  }

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 2500)
  }

  const handlePurchase = async (itemId: string, price: number) => {
    if (!user || price === 0) return false
    setPurchasingId(itemId)
    const { data, error } = await supabase.rpc('purchase_avatar_item', {
      p_user_id: user.id, p_item_id: itemId, p_price: price,
    })
    setPurchasingId(null)
    if (error) { showToast('오류가 발생했어요.', false); return false }
    const res = data as any
    showToast(res.message, res.success)
    if (res.success) {
      setPurchasedItems(prev => new Set(prev).add(itemId))
      setMyPoints(prev => prev - price)
    }
    return !!res.success
  }

  const handleSave = async () => {
    if (!user) return
    setSaving(true)
    const { error } = await supabase.rpc('save_avatar', {
      p_user_id: user.id,
      p_data: { name_color: nameColor, frame_style: frameStyle, frame_color: frameColor, ...config }
    })
    setSaving(false)
    if (!error) {
      invalidateAvatarCache(user.id)
      window.dispatchEvent(new CustomEvent('avatar-updated', { detail: { userId: user.id } }))
    }
    showToast(error ? '저장 실패' : '저장됐어요!', !error)
  }

  const isOwned = (id: string, price: number) => price === 0 || purchasedItems.has(id)

  const SECTIONS: {key:Section; label:string}[] = [
    { key:'identity',   label:'정체성' },
    { key:'hair',       label:'헤어' },
    { key:'eyes',       label:'눈·눈썹' },
    { key:'lips',       label:'입·블러셔' },
    { key:'face',       label:'얼굴형·스킨' },
    { key:'outfit',     label:'의상' },
    { key:'accessory',  label:'악세서리' },
    { key:'background', label:'배경' },
  ]

  const PriceBadge = ({ price, owned }: { price:number; owned:boolean }) => (
    <span style={{ fontSize:'9px', fontWeight:700, padding:'1px 5px', borderRadius:'4px',
      background: owned ? '#d1fae5' : '#fef3c7',
      color: owned ? '#065f46' : '#92400e', display:'block', marginTop:'2px' }}>
      {owned ? (price===0?'FREE':'OWNED') : `${price.toLocaleString()}P`}
    </span>
  )

  const BtnStyle = (active:boolean, owned=true): CSSProperties => ({
    borderRadius:'10px', padding:'9px 6px', textAlign:'center',
    border:`1.5px solid ${active?'#191f28':'#e5e8eb'}`,
    background: active ? '#f0f0f0' : '#fff',
    cursor: owned?'pointer':'not-allowed',
    fontFamily:'inherit',
    boxShadow: active?'0 0 0 1px #191f28':'none',
    transition:'all 0.12s',
    opacity: owned?1:0.7,
  })

  const previewFrameStyle: CSSProperties = frameStyle === 'gold'
    ? {
        border: '4px solid #f8fafc',
        boxShadow: `0 14px 40px rgba(245,158,11,0.32), 0 0 0 4px ${frameColor}`,
      }
    : frameStyle === 'neon'
      ? {
          border: '3px solid #eff6ff',
          boxShadow: `0 0 0 3px ${frameColor}, 0 0 28px ${frameColor}88`,
        }
      : {
          border: '3px solid #fff',
          boxShadow: '0 12px 40px rgba(0,0,0,0.18)',
        }

  const handleIdentityPurchase = async (itemId: string, price: number, onOwnedSelect: () => void) => {
    const owned = isOwned(itemId, price)
    if (owned) {
      onOwnedSelect()
      return
    }
    const success = await handlePurchase(itemId, price)
    if (success) onOwnedSelect()
  }

  const handleSelectOrPurchase = async (itemId: string, price: number, onSelect: () => void) => {
    if (isOwned(itemId, price)) {
      onSelect()
      return
    }
    const success = await handlePurchase(itemId, price)
    if (success) onSelect()
  }

  const applyStylePreset = (preset: typeof STYLE_PRESETS[number]) => {
    setSection(preset.section)
    setConfig(prev => ({ ...prev, ...preset.config }))
  }

  const currentSectionMeta = SECTION_META[section]
  const currentMood = [
    config.hair_style === 'wavy' ? '웨이브 헤어' : config.hair_style === 'ponytail' ? '포니테일' : config.hair_style === 'twintail' ? '트윈테일' : config.hair_style === 'bun' ? '올림머리' : config.hair_style === 'bob' ? '보브컷' : config.hair_style === 'short' ? '숏컷' : '롱헤어',
    config.eye_style === 'cat' ? '고양이 눈매' : config.eye_style === 'sharp' ? '샤프 눈매' : config.eye_style === 'soft' ? '부드러운 눈매' : '기본 눈매',
    config.outfit_top === 'uniform' ? '교복 스타일' : config.outfit_top === 'hoodie' ? '후드 스타일' : config.outfit_top === 'dress' ? '드레스 룩' : config.outfit_top === 'tube' ? '튜브탑' : config.outfit_top === 'off_shoulder' ? '오프숄더' : '베이직 룩',
    config.bg_object === 'books' ? '북샤워 배경' : config.bg_object === 'stars' ? '별빛 배경' : config.bg_object === 'clouds' ? '구름 배경' : config.bg_object === 'confetti' ? '컨페티 배경' : config.bg_object === 'hearts' ? '하트 배경' : '기본 배경',
  ]

  return (
    <div style={{ minHeight:'100vh', background:'#f8fafc',
      fontFamily:"-apple-system,'Apple SD Gothic Neo',sans-serif" }}>

      {/* NAV */}
      <nav style={{ background:'#fff', borderBottom:'1px solid #e5e8eb', height:'56px',
        display:'flex', alignItems:'center', padding:'0 16px', gap:'12px',
        position:'sticky', top:`${BANNER_HEIGHT}px`, zIndex:50 }}>
        <button onClick={()=>router.back()}
          style={{ width:'32px', height:'32px', border:'1px solid #e5e8eb',
            borderRadius:'8px', background:'#fff', cursor:'pointer',
            fontSize:'16px', display:'flex', alignItems:'center', justifyContent:'center' }}>←</button>
        <span style={{ fontSize:'16px', fontWeight:800, flex:1 }}>
          Score<span style={{ color:'#3182f6' }}>Wiki</span>
          <span style={{ fontSize:'12px', fontWeight:600, color:'#8b95a1', marginLeft:'8px' }}>
            아바타 꾸미기
          </span>
        </span>
        <div style={{ fontSize:'13px', fontWeight:700, color:'#191f28',
          border:'1px solid #e5e8eb', padding:'5px 12px', borderRadius:'8px' }}>
          {myPoints.toLocaleString()}P
        </div>
      </nav>

      {toast && (
        <div style={{ position:'fixed', top:`${BANNER_HEIGHT+64}px`, left:'50%',
          transform:'translateX(-50%)', zIndex:200, whiteSpace:'nowrap',
          background: toast.ok?'#191f28':'#dc2626', color:'#fff',
          padding:'10px 20px', borderRadius:'10px', fontSize:'13px', fontWeight:600,
          boxShadow:'0 4px 16px rgba(0,0,0,0.15)' }}>
          {toast.msg}
        </div>
      )}

      <div style={{ maxWidth:'1180px', margin:'0 auto', padding:'20px 16px 100px' }}>
        <div style={{ display:'grid', gridTemplateColumns:isMobile ? '1fr' : 'minmax(0, 1fr) 430px', gap:'18px', alignItems:'start' }}>
          <div style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
            <div style={{ background:'linear-gradient(135deg, #0f172a, #1d4ed8)', color:'#fff', borderRadius:'28px', padding:'22px', position:'relative', overflow:'hidden' }}>
              <div style={{ position:'absolute', right:'-60px', top:'-60px', width:'220px', height:'220px', borderRadius:'999px',
                background:'radial-gradient(circle, rgba(255,255,255,0.24), transparent 68%)' }} />
              <div style={{ position:'relative' }}>
                <div style={{ fontSize:'11px', fontWeight:800, letterSpacing:'0.12em', color:'rgba(255,255,255,0.72)', marginBottom:'10px' }}>
                  AVATAR STUDIO
                </div>
                <div style={{ fontSize:'30px', lineHeight:1.15, fontWeight:900, letterSpacing:'-0.05em', marginBottom:'10px', maxWidth:'680px' }}>
                  제페토처럼 더 정교하게
                  <br />
                  룩을 만들 수 있는 편집기
                </div>
                <div style={{ fontSize:'13px', lineHeight:1.8, color:'rgba(255,255,255,0.8)', maxWidth:'720px', marginBottom:'16px' }}>
                  헤어, 눈매, 표정, 의상, 배경을 따로 만지는 대신 스타일 프리셋과 세부 탭을 함께 써서 완성도 높은 캐릭터를 빠르게 만들 수 있게 정리했습니다.
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(150px, 1fr))', gap:'10px' }}>
                  {[
                    { label: '커스터마이징 섹션', value: '8개', sub: '룩 전체 조정' },
                    { label: '스타일 프리셋', value: `${STYLE_PRESETS.length}개`, sub: '한 번에 무드 적용' },
                    { label: '프리미엄 교복', value: `${UNIFORM_PRESETS.length}종`, sub: '특목고/자사고 무드' },
                    { label: '현재 잔액', value: `${myPoints.toLocaleString()}P`, sub: '즉시 구매 가능' },
                  ].map(item => (
                    <div key={item.label} style={{ borderRadius:'16px', padding:'14px',
                      background:'rgba(255,255,255,0.10)', border:'1px solid rgba(255,255,255,0.12)' }}>
                      <div style={{ fontSize:'11px', color:'rgba(255,255,255,0.7)', marginBottom:'6px' }}>{item.label}</div>
                      <div style={{ fontSize:'22px', fontWeight:900, letterSpacing:'-0.04em', marginBottom:'4px' }}>{item.value}</div>
                      <div style={{ fontSize:'11px', color:'rgba(255,255,255,0.64)' }}>{item.sub}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ background:'#fff', border:'1px solid #e5e8eb', borderRadius:'24px', padding:'18px',
              boxShadow:'0 18px 40px rgba(15,23,42,0.05)' }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:'12px', marginBottom:'12px', flexWrap:'wrap' }}>
                <div>
                  <div style={{ fontSize:'11px', fontWeight:800, letterSpacing:'0.08em', color:'#64748b', marginBottom:'4px' }}>LOOKBOOK PRESETS</div>
                  <div style={{ fontSize:'20px', fontWeight:900, letterSpacing:'-0.04em', color:'#0f172a' }}>원터치 스타일 프리셋</div>
                </div>
                <div style={{ fontSize:'12px', color:'#64748b' }}>프리셋을 누른 뒤 세부 탭에서 미세 조정하세요.</div>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))', gap:'10px' }}>
                {STYLE_PRESETS.map(preset => (
                  <button key={preset.id} onClick={() => applyStylePreset(preset)}
                    style={{ textAlign:'left', borderRadius:'18px', padding:'16px', border:`1px solid ${preset.accent}22`,
                      background:`linear-gradient(135deg, ${preset.accent}12, #ffffff)`, cursor:'pointer', fontFamily:'inherit' }}>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:'10px', marginBottom:'10px' }}>
                      <span style={{ fontSize:'10px', fontWeight:800, color:preset.accent, letterSpacing:'0.08em' }}>
                        {SECTION_META[preset.section].title}
                      </span>
                      <span style={{ width:'12px', height:'12px', borderRadius:'999px', background:preset.accent }} />
                    </div>
                    <div style={{ fontSize:'16px', fontWeight:900, color:'#0f172a', marginBottom:'6px' }}>{preset.title}</div>
                    <div style={{ fontSize:'12px', color:'#64748b', lineHeight:1.6 }}>{preset.subtitle}</div>
                  </button>
                ))}
              </div>
            </div>

            <div style={{ background:'#fff', border:'1px solid #e5e8eb', borderRadius:'24px', padding:'18px',
              boxShadow:'0 18px 40px rgba(15,23,42,0.05)' }}>
              <div style={{ display:'flex', gap:'6px', marginBottom:'14px', overflowX:'auto', paddingBottom:'4px' }}>
                {SECTIONS.map(sec=>(
                  <button key={sec.key} onClick={()=>setSection(sec.key)}
                    style={{ flexShrink:0, height:'38px', padding:'0 16px', borderRadius:'999px',
                      border: section===sec.key ? 'none' : '1px solid #e5e8eb',
                      background: section===sec.key? currentSectionMeta.accent : '#fff',
                      color: section===sec.key?'#fff':'#4e5968',
                      fontSize:'12px', fontWeight:800, cursor:'pointer', fontFamily:'inherit' }}>
                    {sec.label}
                  </button>
                ))}
              </div>

              <div style={{ borderRadius:'18px', padding:'16px', background:`linear-gradient(135deg, ${currentSectionMeta.accent}12, #f8fafc)`,
                border:`1px solid ${currentSectionMeta.accent}1f`, marginBottom:'18px' }}>
                <div style={{ fontSize:'11px', fontWeight:800, letterSpacing:'0.08em', color:currentSectionMeta.accent, marginBottom:'8px' }}>
                  STUDIO GUIDE
                </div>
                <div style={{ fontSize:'18px', fontWeight:900, letterSpacing:'-0.03em', color:'#0f172a', marginBottom:'8px' }}>
                  {currentSectionMeta.title}
                </div>
                <div style={{ fontSize:'12px', lineHeight:1.8, color:'#64748b' }}>
                  {currentSectionMeta.description}
                </div>
              </div>

        {/* ── 정체성 ── */}
        {section==='identity' && (
          <div style={{ display:'flex', flexDirection:'column', gap:'20px' }}>
            <div style={{ background:'#fff', border:'1px solid #e5e8eb', borderRadius:'14px', padding:'16px' }}>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>닉네임 색상</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:'8px' }}>
                {NAME_COLOR_OPTIONS.map(item=>{
                  const owned=isOwned(item.id,item.price)
                  const active=nameColor===item.value
                  return (
                    <button key={item.id}
                      onClick={async()=>handleIdentityPurchase(item.id,item.price,()=>setNameColor(item.value))}
                      style={BtnStyle(active,owned)}>
                      <div style={{
                        fontSize:'13px', fontWeight:800,
                        color:item.value==='linear'?'transparent':item.value,
                        background:item.value==='linear'?'linear-gradient(90deg,#f43f5e,#f59e0b,#3b82f6,#8b5cf6)':'none',
                        WebkitBackgroundClip:item.value==='linear'?'text':'initial',
                        WebkitTextFillColor:item.value==='linear'?'transparent':'initial',
                      }}>
                        SCOREWIKI
                      </div>
                      <div style={{ fontSize:'11px', color:'#4e5968', marginTop:'4px' }}>{item.label}</div>
                      <PriceBadge price={item.price} owned={owned}/>
                    </button>
                  )
                })}
              </div>
            </div>

            <div style={{ background:'#fff', border:'1px solid #e5e8eb', borderRadius:'14px', padding:'16px' }}>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>프로필 테두리</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'8px' }}>
                {FRAME_OPTIONS.map(item=>{
                  const owned=isOwned(item.id,item.price)
                  const active=frameStyle===item.style
                  return (
                    <button key={item.id}
                      onClick={async()=>handleIdentityPurchase(item.id,item.price,()=>{
                        setFrameStyle(item.style)
                        setFrameColor(item.color)
                      })}
                      style={BtnStyle(active,owned)}>
                      <div style={{
                        width:'42px', height:'42px', margin:'0 auto 6px',
                        borderRadius:'14px', background:'#f8fafc',
                        border:item.style==='classic'?'2px solid #dbe2ea':'2px solid #fff',
                        boxShadow:item.style==='gold'
                          ? `0 0 0 3px ${item.color}`
                          : item.style==='neon'
                            ? `0 0 0 3px ${item.color}, 0 0 14px ${item.color}88`
                            : 'none',
                      }}/>
                      <div style={{ fontSize:'11px', fontWeight:700, color:'#191f28' }}>{item.label}</div>
                      <PriceBadge price={item.price} owned={owned}/>
                    </button>
                  )
                })}
              </div>
            </div>

            <div style={{ background:'#fff', border:'1px solid #e5e8eb', borderRadius:'14px', padding:'16px' }}>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>배경 효과</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:'8px' }}>
                {EFFECT_OPTIONS.map(item=>{
                  const owned=isOwned(item.id,item.price)
                  const active=config.bg_object===item.value
                  return (
                    <button key={item.id}
                      onClick={async()=>handleIdentityPurchase(item.id,item.price,()=>setConfig(p=>({...p,bg_object:item.value})))}
                      style={BtnStyle(active,owned)}>
                      <div style={{ fontSize:'12px', fontWeight:700, color:'#191f28' }}>{item.label}</div>
                      <div style={{ fontSize:'10px', color:'#8b95a1', marginTop:'4px' }}>
                        {item.value === 'none' ? '기본 배경' : `${item.value} 효과`}
                      </div>
                      <PriceBadge price={item.price} owned={owned}/>
                    </button>
                  )
                })}
              </div>
            </div>

            <div style={{ background:'#fff', border:'1px solid #e5e8eb', borderRadius:'14px', padding:'16px' }}>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>특목고 교복 프리셋</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:'8px' }}>
                {UNIFORM_PRESETS.map(item=>{
                  const owned=isOwned(item.id,item.price)
                  const active=config.outfit_top==='uniform' && config.outfit_color===item.outfitColor
                  return (
                    <button key={item.id}
                      onClick={async()=>handleIdentityPurchase(item.id,item.price,()=>setConfig(p=>({
                        ...p,
                        outfit_top:'uniform',
                        outfit_color:item.outfitColor,
                        bg_type:item.bgType,
                        bg_value:item.bgValue,
                        bg_object:item.bgObject ?? p.bg_object,
                        accessory:item.accessory ?? p.accessory,
                        accessory_color:item.accessoryColor ?? p.accessory_color,
                      })))}
                      style={{ ...BtnStyle(active,owned), padding:'12px 10px' }}>
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'8px' }}>
                        <span style={{ width:'14px', height:'14px', borderRadius:'50%', background:item.accentColor ?? item.outfitColor }} />
                        <span style={{ fontSize:'10px', fontWeight:800, color:item.accentColor ?? '#1f2937' }}>
                          {item.price.toLocaleString()}P
                        </span>
                      </div>
                      <div style={{ fontSize:'12px', fontWeight:900, color:'#191f28' }}>{item.label}</div>
                      <div style={{ fontSize:'10px', color:'#8b95a1', marginTop:'3px', lineHeight:1.5 }}>{item.schoolType}</div>
                      <div style={{ fontSize:'10px', color:'#4e5968', marginTop:'5px', fontWeight:700 }}>{item.schoolName}</div>
                      <PriceBadge price={item.price} owned={owned}/>
                    </button>
                  )
                })}
              </div>
              <div style={{ marginTop:'12px', padding:'12px 14px', borderRadius:'10px',
                background:'#f8fafc', border:'1px solid #e5e8eb', fontSize:'11px',
                color:'#6b7280', lineHeight:1.7 }}>
                지원 학교별 무드에 맞춰 교복 색상, 배경 효과, 액세서리까지 한 번에 적용됩니다.
                가격대는 <b style={{ color:'#111827' }}>2,800P ~ 5,000P</b>로 구성했어요.
              </div>
            </div>
          </div>
        )}

        {/* ── 헤어 ── */}
        {section==='hair' && (
          <div style={{ display:'flex', flexDirection:'column', gap:'20px' }}>
            <div>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>헤어 스타일 (150P~)</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'8px' }}>
                {HAIR_STYLES.map(item=>{
                  const owned = isOwned(item.id, item.price)
                  const active = config.hair_style===item.value
                  return (
                    <button key={item.id}
                      onClick={() => handleSelectOrPurchase(item.id, item.price, () => setConfig(p => ({ ...p, hair_style:item.value as any })))}
                      style={BtnStyle(active,owned)}>
                      <div style={{ fontSize:'11px', fontWeight:700, color:'#191f28', marginBottom:'2px' }}>
                        {item.label}
                      </div>
                      <PriceBadge price={item.price} owned={owned}/>
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>헤어 색상 (무료)</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'8px' }}>
                {HAIR_COLORS.map(item=>{
                  const active = config.hair_color===item.hair
                  return (
                    <button key={item.hair}
                      onClick={()=>setConfig(p=>({...p,hair_color:item.hair,hair_highlight:item.highlight}))}
                      style={BtnStyle(active)}>
                      <div style={{ display:'flex', gap:'4px', justifyContent:'center', marginBottom:'4px' }}>
                        <div style={{ width:'18px', height:'18px', borderRadius:'50%',
                          background:item.hair, border:'1px solid #e5e8eb' }}/>
                        <div style={{ width:'18px', height:'18px', borderRadius:'50%',
                          background:item.highlight, border:'1px solid #e5e8eb' }}/>
                      </div>
                      <div style={{ fontSize:'10px', color:'#4e5968' }}>{item.label}</div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* ── 눈/눈썹 ── */}
        {section==='eyes' && (
          <div style={{ display:'flex', flexDirection:'column', gap:'20px' }}>
            <div>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>눈 스타일 (100P~)</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:'8px' }}>
                {EYE_STYLES.map(item=>{
                  const owned=isOwned(item.id,item.price)
                  const active=config.eye_style===item.value
                  return (
                    <button key={item.id}
                      onClick={() => handleSelectOrPurchase(item.id, item.price, () => setConfig(p => ({ ...p, eye_style:item.value as any })))}
                      style={BtnStyle(active,owned)}>
                      <div style={{ fontSize:'12px', fontWeight:700, color:'#191f28', marginBottom:'2px' }}>
                        {item.label}
                      </div>
                      <PriceBadge price={item.price} owned={owned}/>
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>눈썹 스타일 (200P~)</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:'8px' }}>
                {EYEBROW_STYLES.map(item=>{
                  const owned=isOwned(item.id,item.price)
                  const active=config.eyebrow_style===item.value
                  return (
                    <button key={item.id}
                      onClick={() => handleSelectOrPurchase(item.id, item.price, () => setConfig(p => ({ ...p, eyebrow_style:item.value as AvatarConfig['eyebrow_style'] })))}
                      style={BtnStyle(active,owned)}>
                      <div style={{ fontSize:'12px', fontWeight:700, color:'#191f28', marginBottom:'2px' }}>
                        {item.label}
                      </div>
                      <PriceBadge price={item.price} owned={owned}/>
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>눈동자 색 (무료)</div>
              <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
                {EYE_COLORS.map(item=>(
                  <button key={item.value}
                    title={item.label}
                    onClick={()=>setConfig(p=>({...p,eye_color:item.value}))}
                    style={{ width:'36px', height:'36px', borderRadius:'50%', border:'none',
                      background:item.value, cursor:'pointer',
                      outline: config.eye_color===item.value?'3px solid #191f28':'2px solid #e5e8eb',
                      outlineOffset:'2px' }}/>
                ))}
              </div>
            </div>
            <div>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>아이섀도 색 (무료)</div>
              <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
                {EYESHADOW_COLORS.map(item=>(
                  <button key={item.value}
                    title={item.label}
                    onClick={()=>setConfig(p=>({...p,eyeshadow_color:item.value}))}
                    style={{ width:'36px', height:'36px', borderRadius:'8px', border:'none',
                      background:item.value, cursor:'pointer',
                      outline: config.eyeshadow_color===item.value?'3px solid #191f28':'2px solid #e5e8eb',
                      outlineOffset:'2px' }}/>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── 입·블러셔 ── */}
        {section==='lips' && (
          <div style={{ display:'flex', flexDirection:'column', gap:'20px' }}>
            <div>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>입 모양 (50P~)</div>
              <div style={{ display:'flex', gap:'8px' }}>
                {MOUTH_STYLES.map(item=>{
                  const owned=isOwned(item.id,item.price)
                  const active=config.mouth_style===item.value
                  return (
                    <button key={item.id}
                      onClick={() => handleSelectOrPurchase(item.id, item.price, () => setConfig(p => ({ ...p, mouth_style:item.value as any })))}
                      style={{ ...BtnStyle(active,owned), flex:1 }}>
                      <div style={{ fontSize:'12px', fontWeight:700, color:'#191f28' }}>{item.label}</div>
                      <PriceBadge price={item.price} owned={owned}/>
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>립 컬러 (무료)</div>
              <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
                {LIP_COLORS.map(item=>(
                  <button key={item.value} title={item.label}
                    onClick={()=>setConfig(p=>({...p,lip_color:item.value}))}
                    style={{ width:'36px', height:'36px', borderRadius:'50%', border:'none',
                      background:item.value, cursor:'pointer',
                      outline: config.lip_color===item.value?'3px solid #191f28':'2px solid #e5e8eb',
                      outlineOffset:'2px' }}/>
                ))}
              </div>
            </div>
            <div>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>블러셔 색 (무료)</div>
              <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
                {BLUSH_COLORS.map(item=>(
                  <button key={item.value} title={item.label}
                    onClick={()=>setConfig(p=>({...p,blush_color:item.value}))}
                    style={{ width:'36px', height:'36px', borderRadius:'50%', border:'none',
                      background:item.value, cursor:'pointer',
                      outline: config.blush_color===item.value?'3px solid #191f28':'2px solid #e5e8eb',
                      outlineOffset:'2px' }}/>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── 얼굴형·스킨 ── */}
        {section==='face' && (
          <div style={{ display:'flex', flexDirection:'column', gap:'20px' }}>
            <div>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>얼굴형 (무료)</div>
              <div style={{ display:'flex', gap:'8px' }}>
                {FACE_SHAPES.map(item=>(
                  <button key={item.value}
                    onClick={()=>setConfig(p=>({...p,face_shape:item.value as any}))}
                    style={{ ...BtnStyle(config.face_shape===item.value), flex:1 }}>
                    <div style={{ fontSize:'12px', fontWeight:700, color:'#191f28' }}>{item.label}</div>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>스킨 톤 (무료)</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'8px' }}>
                {SKIN_COLORS.map(item=>(
                  <button key={item.value}
                    onClick={()=>setConfig(p=>({...p,skin_color:item.value}))}
                    style={BtnStyle(config.skin_color===item.value)}>
                    <div style={{ width:'32px', height:'32px', borderRadius:'50%',
                      background:item.value, margin:'0 auto 4px', border:'1px solid #e5e8eb' }}/>
                    <div style={{ fontSize:'10px', color:'#4e5968' }}>{item.label}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── 의상 ── */}
        {section==='outfit' && (
          <div style={{ display:'flex', flexDirection:'column', gap:'20px' }}>
            <div>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>상의 스타일 (150P~)</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'8px' }}>
                {OUTFIT_TOPS.map(item=>{
                  const owned=isOwned(item.id,item.price)
                  const active=config.outfit_top===item.value
                  return (
                    <button key={item.id}
                      onClick={() => handleSelectOrPurchase(item.id, item.price, () => setConfig(p => ({ ...p, outfit_top:item.value as any })))}
                      style={BtnStyle(active,owned)}>
                      <div style={{ fontSize:'11px', fontWeight:700, color:'#191f28', marginBottom:'2px' }}>
                        {item.label}
                      </div>
                      <PriceBadge price={item.price} owned={owned}/>
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>의상 색상 (무료)</div>
              <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
                {OUTFIT_COLORS.map(color=>(
                  <button key={color}
                    onClick={()=>setConfig(p=>({...p,outfit_color:color}))}
                    style={{ width:'36px', height:'36px', borderRadius:'8px', border:'none',
                      background:color, cursor:'pointer',
                      outline: config.outfit_color===color?'3px solid #191f28':'2px solid #e5e8eb',
                      outlineOffset:'2px',
                      boxShadow: color==='#ffffff'||color==='#f8f0e8'?'inset 0 0 0 1px #e5e8eb':'none' }}/>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── 악세서리 ── */}
        {section==='accessory' && (
          <div style={{ display:'flex', flexDirection:'column', gap:'20px' }}>
            <div>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>악세서리 (100P~)</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'8px' }}>
                {ACCESSORIES.map(item=>{
                  const owned=isOwned(item.id,item.price)
                  const active=config.accessory===item.value
                  return (
                    <button key={item.id}
                      onClick={() => handleSelectOrPurchase(item.id, item.price, () => setConfig(p => ({ ...p, accessory:item.value as any })))}
                      style={BtnStyle(active,owned)}>
                      <div style={{ fontSize:'11px', fontWeight:700, color:'#191f28', marginBottom:'2px' }}>
                        {item.label}
                      </div>
                      <PriceBadge price={item.price} owned={owned}/>
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
                letterSpacing:'0.06em', marginBottom:'10px' }}>악세서리 색 (무료)</div>
              <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
                {ACCESSORY_COLORS.map(color=>(
                  <button key={color}
                    onClick={()=>setConfig(p=>({...p,accessory_color:color}))}
                    style={{ width:'36px', height:'36px', borderRadius:'8px', border:'none',
                      background:color, cursor:'pointer',
                      outline: config.accessory_color===color?'3px solid #191f28':'2px solid #e5e8eb',
                      outlineOffset:'2px',
                      boxShadow: color==='#fff'?'inset 0 0 0 1px #e5e8eb':'none' }}/>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── 배경 ── */}
        {section==='background' && (
          <div>
            <div style={{ fontSize:'11px', fontWeight:700, color:'#8b95a1',
              letterSpacing:'0.06em', marginBottom:'10px' }}>배경 색상</div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'8px' }}>
              {BG_OPTIONS.map(item=>{
                const owned=isOwned(item.id,item.price)
                const active=config.bg_value===item.value
                return (
                  <button key={item.id}
                    onClick={() => handleSelectOrPurchase(item.id, item.price, () => setConfig(p => ({ ...p, bg_type:item.type, bg_value:item.value })))}
                    style={BtnStyle(active,owned)}>
                    <div style={{ width:'100%', height:'28px', borderRadius:'6px', marginBottom:'4px',
                      background: item.type==='gradient'
                        ?`linear-gradient(135deg,${item.value},#fff)`
                        :item.value,
                      border:'1px solid #e5e8eb' }}/>
                    <div style={{ fontSize:'10px', color:'#4e5968' }}>{item.label}</div>
                    {item.price>0 && <PriceBadge price={item.price} owned={owned}/>}
                  </button>
                )
              })}
            </div>
          </div>
        )}
            </div>
          </div>

          <div style={{ position:isMobile ? 'static' : 'sticky', top:`${BANNER_HEIGHT + 76}px`, display:'flex', flexDirection:'column', gap:'14px' }}>
            <div style={{ background:'#fff', border:'1px solid #e5e8eb', borderRadius:'28px', padding:'18px',
              boxShadow:'0 22px 50px rgba(15,23,42,0.08)' }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:'12px', marginBottom:'12px' }}>
                <div>
                  <div style={{ fontSize:'11px', fontWeight:800, letterSpacing:'0.08em', color:'#64748b', marginBottom:'4px' }}>LIVE PREVIEW</div>
                  <div style={{ fontSize:'19px', fontWeight:900, letterSpacing:'-0.03em', color:'#0f172a' }}>아바타 스튜디오</div>
                </div>
                <button onClick={() => setAutoRotate(prev => !prev)}
                  style={{ height:'34px', padding:'0 12px', borderRadius:'999px', border:'1px solid #e5e8eb', background:'#fff',
                    color:'#334155', fontSize:'12px', fontWeight:800, cursor:'pointer', fontFamily:'inherit' }}>
                  {autoRotate ? '회전 ON' : '회전 OFF'}
                </button>
              </div>

              <div style={{ display:'flex', justifyContent:'center', padding:'6px 0 14px',
                background:'linear-gradient(180deg, #eef4ff, #f8fafc)', borderRadius:'22px', marginBottom:'14px' }}>
                <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'14px' }}>
                  <div style={{ borderRadius:'24px', overflow:'hidden', ...previewFrameStyle }}>
                    <AvatarRenderer config={config} size={isMobile ? 260 : 320} showBg autoRotate={autoRotate} />
                  </div>
                  <div style={{ padding:'10px 16px', borderRadius:'999px', background:'#fff', border:'1px solid #e5e8eb',
                    boxShadow:'0 8px 20px rgba(15,23,42,0.06)' }}>
                    <span style={{
                      fontSize:'16px',
                      fontWeight:900,
                      color:nameColor==='linear'?'transparent':nameColor,
                      background:nameColor==='linear'?'linear-gradient(90deg,#f43f5e,#f59e0b,#3b82f6,#8b5cf6)':'none',
                      WebkitBackgroundClip:nameColor==='linear'?'text':'initial',
                      WebkitTextFillColor:nameColor==='linear'?'transparent':'initial',
                    }}>
                      내 프로필 미리보기
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'repeat(2, 1fr)', gap:'8px', marginBottom:'12px' }}>
                {currentMood.map(item => (
                  <div key={item} style={{ borderRadius:'14px', padding:'11px 12px', background:'#f8fafc', fontSize:'12px', color:'#475569', fontWeight:700 }}>
                    {item}
                  </div>
                ))}
              </div>

              <div style={{ borderRadius:'16px', padding:'14px', background:'linear-gradient(135deg, #eff6ff, #f8fafc)', border:'1px solid #dbeafe' }}>
                <div style={{ fontSize:'11px', fontWeight:800, letterSpacing:'0.08em', color:'#2563eb', marginBottom:'8px' }}>STYLE NOTES</div>
                <div style={{ fontSize:'13px', lineHeight:1.8, color:'#475569' }}>
                  지금 조합은 <b style={{ color:'#0f172a' }}>{currentMood[0]}</b>와 <b style={{ color:'#0f172a' }}>{currentMood[2]}</b> 중심입니다.
                  배경과 액세서리를 같은 톤으로 맞추면 훨씬 완성도 있게 보입니다.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 하단 저장 바 */}
      <div style={{ position:'fixed', bottom:0, left:0, right:0, zIndex:50,
        background:'#fff', borderTop:'1px solid #e5e8eb', padding:'12px 20px',
        display:'flex', gap:'10px' }}>
        <button onClick={() => {
          setConfig(DEFAULT_AVATAR)
          setNameColor('#191f28')
          setFrameStyle('classic')
          setFrameColor('#ffffff')
        }}
          style={{ height:'48px', padding:'0 20px', borderRadius:'12px',
            border:'1px solid #e5e8eb', background:'#fff', color:'#4e5968',
            fontSize:'13px', fontWeight:700, cursor:'pointer', fontFamily:'inherit' }}>
          초기화
        </button>
        <button onClick={handleSave} disabled={saving}
          style={{ flex:1, height:'48px', borderRadius:'12px', border:'none',
            background: saving?'#f2f4f6':'#191f28',
            color: saving?'#8b95a1':'#fff',
            fontSize:'15px', fontWeight:800, cursor: saving?'not-allowed':'pointer',
            fontFamily:'inherit' }}>
          {saving ? '저장 중...' : '저장하기'}
        </button>
      </div>
    </div>
  )
}
