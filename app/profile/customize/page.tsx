'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import AvatarRenderer, { AvatarConfig, DEFAULT_AVATAR } from '@/components/avatar/AvatarRenderer'

const BANNER_HEIGHT = 80

// ── 아이템 카탈로그 ──────────────────────────────────────────
const HAIR_STYLES = [
  { id: 'hair_long',     label: '긴 생머리',  value: 'long',     price: 0 },
  { id: 'hair_short',    label: '단발',       value: 'short',    price: 150 },
  { id: 'hair_wavy',     label: '웨이브',     value: 'wavy',     price: 150 },
  { id: 'hair_bob',      label: '보브컷',     value: 'bob',      price: 150 },
  { id: 'hair_ponytail', label: '포니테일',   value: 'ponytail', price: 200 },
  { id: 'hair_twintail', label: '트윈테일',   value: 'twintail', price: 200 },
  { id: 'hair_bun',      label: '올림머리',   value: 'bun',      price: 200 },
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
  { id: 'eye_sharp',   label: '샤프',   value: 'sharp',   price: 100 },
  { id: 'eye_soft',    label: '부드러운', value: 'soft',  price: 100 },
  { id: 'eye_cat',     label: '고양이눈', value: 'cat',   price: 150 },
]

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
  { id: 'mouth_smile',   label: '미소',       value: 'smile',   price: 50 },
  { id: 'mouth_pout',    label: '볼록',       value: 'pout',    price: 50 },
]

const OUTFIT_TOPS = [
  { id: 'outfit_off',     label: '오프숄더',  value: 'off_shoulder', price: 0 },
  { id: 'outfit_tube',    label: '튜브탑',    value: 'tube',         price: 150 },
  { id: 'outfit_hoodie',  label: '후드티',    value: 'hoodie',       price: 150 },
  { id: 'outfit_uniform', label: '교복',      value: 'uniform',      price: 200 },
  { id: 'outfit_basic',   label: '기본',      value: 'basic',        price: 0 },
  { id: 'outfit_dress',   label: '드레스',    value: 'dress',        price: 250 },
]

const OUTFIT_COLORS = [
  '#1a1a1a','#2d2d2d','#ffffff','#f8f0e8',
  '#3182f6','#1e40af','#dc2626','#991b1b',
  '#059669','#065f46','#8b5cf6','#6d28d9',
  '#f59e0b','#92400e','#ec4899','#be185d',
]

const ACCESSORIES = [
  { id: 'acc_none',     label: '없음',       value: 'none',      price: 0 },
  { id: 'acc_glasses',  label: '안경',       value: 'glasses',   price: 150 },
  { id: 'acc_earring',  label: '귀걸이',     value: 'earring',   price: 100 },
  { id: 'acc_necklace', label: '목걸이',     value: 'necklace',  price: 100 },
  { id: 'acc_headband', label: '헤어밴드',   value: 'headband',  price: 100 },
  { id: 'acc_beret',    label: '베레모',     value: 'beret',     price: 200 },
]

const BG_OPTIONS = [
  { id: 'bg_sky',    label: '하늘', type: 'gradient' as const, value: '#a8d8ea', price: 0 },
  { id: 'bg_mint',   label: '민트', type: 'gradient' as const, value: '#b8e8d0', price: 0 },
  { id: 'bg_lav',    label: '라벤더', type: 'gradient' as const, value: '#c8b8e8', price: 0 },
  { id: 'bg_peach',  label: '피치', type: 'gradient' as const, value: '#f0c8b8', price: 0 },
  { id: 'bg_rose',   label: '로즈', type: 'solid'    as const, value: '#f0b8c8', price: 0 },
  { id: 'bg_cream',  label: '크림', type: 'solid'    as const, value: '#f8f0e0', price: 0 },
  { id: 'bg_black',  label: '블랙', type: 'solid'    as const, value: '#1a1a2e', price: 100 },
  { id: 'bg_navy',   label: '네이비', type: 'solid'  as const, value: '#1e2a4a', price: 100 },
]

const ACCESSORY_COLORS = [
  '#c0c0c0','#ffd700','#b87333','#1a1a1a',
  '#3b82f6','#ec4899','#ef4444','#059669',
  '#fff','#f8f0e0',
]

type Section = 'hair' | 'eyes' | 'lips' | 'face' | 'outfit' | 'accessory' | 'background'

export default function CustomizePage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [myPoints, setMyPoints] = useState(0)
  const [purchasedItems, setPurchasedItems] = useState<Set<string>>(new Set())
  const [config, setConfig] = useState<AvatarConfig>(DEFAULT_AVATAR)
  const [nameColor, setNameColor] = useState('#191f28')
  const [section, setSection] = useState<Section>('hair')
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

  const loadData = async (uid: string) => {
    const { data: profile } = await supabase.from('profiles').select('points').eq('id', uid).single()
    if (profile) setMyPoints(profile.points)
    const { data: custom } = await supabase.from('profile_customization')
      .select('*').eq('user_id', uid).maybeSingle()
    if (custom) {
      setNameColor(custom.name_color ?? '#191f28')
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
    if (!user || price === 0) return
    setPurchasingId(itemId)
    const { data, error } = await supabase.rpc('purchase_avatar_item', {
      p_user_id: user.id, p_item_id: itemId, p_price: price,
    })
    setPurchasingId(null)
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
    const { error } = await supabase.rpc('save_avatar', {
      p_user_id: user.id,
      p_data: { name_color: nameColor, ...config }
    })
    setSaving(false)
    showToast(error ? '저장 실패' : '저장됐어요!', !error)
  }

  const isOwned = (id: string, price: number) => price === 0 || purchasedItems.has(id)

  const SECTIONS: {key:Section; label:string}[] = [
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

  const BtnStyle = (active:boolean, owned=true): React.CSSProperties => ({
    borderRadius:'10px', padding:'9px 6px', textAlign:'center',
    border:`1.5px solid ${active?'#191f28':'#e5e8eb'}`,
    background: active ? '#f0f0f0' : '#fff',
    cursor: owned?'pointer':'not-allowed',
    fontFamily:'inherit',
    boxShadow: active?'0 0 0 1px #191f28':'none',
    transition:'all 0.12s',
    opacity: owned?1:0.7,
  })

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

      {/* ── 아바타 프리뷰 ── */}
      <div style={{ display:'flex', justifyContent:'center', padding:'20px 0 12px',
        background:'linear-gradient(#f0f4f8,#f8fafc)' }}>
        <div style={{ borderRadius:'20px', overflow:'hidden',
          boxShadow:'0 12px 40px rgba(0,0,0,0.18)', border:'3px solid #fff' }}>
          <AvatarRenderer config={config} size={240} showBg/>
        </div>
      </div>

      <div style={{ maxWidth:'480px', margin:'0 auto', padding:'0 16px 100px' }}>

        {/* 섹션 탭 */}
        <div style={{ display:'flex', gap:'6px', margin:'16px 0',
          overflowX:'auto', paddingBottom:'4px' }}>
          {SECTIONS.map(sec=>(
            <button key={sec.key} onClick={()=>setSection(sec.key)}
              style={{ flexShrink:0, height:'34px', padding:'0 14px', borderRadius:'8px',
                border:'none', background: section===sec.key?'#191f28':'#fff',
                color: section===sec.key?'#fff':'#4e5968',
                fontSize:'12px', fontWeight:700, cursor:'pointer', fontFamily:'inherit',
                boxShadow: section===sec.key?'none':'0 1px 4px rgba(0,0,0,0.08)' }}>
              {sec.label}
            </button>
          ))}
        </div>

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
                      onClick={async()=>{
                        if(!owned){await handlePurchase(item.id,item.price);return}
                        setConfig(p=>({...p,hair_style:item.value as any}))
                      }}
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
                      onClick={async()=>{
                        if(!owned){await handlePurchase(item.id,item.price);return}
                        setConfig(p=>({...p,eye_style:item.value as any}))
                      }}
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
                      onClick={async()=>{
                        if(!owned){await handlePurchase(item.id,item.price);return}
                        setConfig(p=>({...p,mouth_style:item.value as any}))
                      }}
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
                      onClick={async()=>{
                        if(!owned){await handlePurchase(item.id,item.price);return}
                        setConfig(p=>({...p,outfit_top:item.value as any}))
                      }}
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
                      onClick={async()=>{
                        if(!owned){await handlePurchase(item.id,item.price);return}
                        setConfig(p=>({...p,accessory:item.value as any}))
                      }}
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
                    onClick={async()=>{
                      if(!owned){await handlePurchase(item.id,item.price);return}
                      setConfig(p=>({...p,bg_type:item.type,bg_value:item.value}))
                    }}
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

      {/* 하단 저장 바 */}
      <div style={{ position:'fixed', bottom:0, left:0, right:0, zIndex:50,
        background:'#fff', borderTop:'1px solid #e5e8eb', padding:'12px 20px',
        display:'flex', gap:'10px' }}>
        <button onClick={()=>setConfig(DEFAULT_AVATAR)}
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
