'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { SHOP_TABS, type ShopTabKey } from '@/constants/shopCatalog'

const BANNER_HEIGHT = 80
const PAGE_FONT = "'SUIT Variable', -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', sans-serif"

const TAB_META: Record<ShopTabKey, {
  eyebrow: string
  title: string
  description: string
  accent: string
  soft: string
  icon: string
}> = {
  identity: {
    eyebrow: 'IDENTITY MARKET',
    title: '아바타와 배지로 존재감을 사는 구역',
    description: '프로필 프레임, 이름 색상, 특목고 교복 파츠, 한정 배지처럼 보이는 힘이 있는 아이템을 빠르게 찾을 수 있어요.',
    accent: '#2563eb',
    soft: '#eff6ff',
    icon: '✦',
  },
  academic: {
    eyebrow: 'ACADEMIC UTILITY',
    title: '실제로 도움이 되는 자료와 분석 상점',
    description: '지원자 통계 리포트, 면접 질문 생성, 공부 템플릿을 바로 구매하고 즉시 확인할 수 있는 실전형 구역입니다.',
    accent: '#0f766e',
    soft: '#ecfdf5',
    icon: '▣',
  },
  community: {
    eyebrow: 'COMMUNITY EXCHANGE',
    title: '유저가 직접 사고파는 포인트 거래소',
    description: '족보 마켓 등록과 챌린지 호스팅을 한 화면에서 관리하면서 포인트 흐름을 직접 만들 수 있어요.',
    accent: '#7c3aed',
    soft: '#f5f3ff',
    icon: '◈',
  },
}

interface StoreProduct {
  id: string
  category: ShopTabKey
  subtype: string
  title: string
  description: string
  price: number
  payload: Record<string, any>
  is_limited: boolean
  stock: number | null
}

interface AcademicContent {
  product_id: string
  content_type: 'report' | 'template'
  body: string
  download_label: string | null
}

interface InterviewSession {
  id: number
  school_name: string
  self_intro: string
  strengths: string
  questions: string[]
  created_at: string
}

interface MarketNote {
  id: number
  seller_id: string
  title: string
  school_name: string
  description: string
  preview: string
  price: number
  purchase_count: number
  file_url: string | null
  created_at: string
}

interface ChallengeRoom {
  id: number
  title: string
  description: string
  entry_fee: number
  max_participants: number
  current_participants: number
  prize_pool: number
  status: 'WAITING' | 'ACTIVE' | 'COMPLETED'
}

const emptyNoteForm = {
  title: '',
  school_name: '',
  description: '',
  preview: '',
  price: 500,
  file_url: '',
}

const emptyInterviewForm = {
  school_name: '',
  self_intro: '',
  strengths: '',
}

const emptyChallengeForm = {
  title: '',
  description: '',
  entry_fee: 300,
  max_participants: 10,
}

function generateInterviewQuestions({
  school_name,
  self_intro,
  strengths,
}: typeof emptyInterviewForm) {
  const keywords = Array.from(
    new Set(
      `${self_intro} ${strengths}`
        .split(/[\s,.\n]+/)
        .map(token => token.trim())
        .filter(token => token.length >= 2)
        .slice(0, 6)
    )
  )
  const focus = keywords.length > 0 ? keywords.join(', ') : '탐구 경험과 지원 동기'

  return [
    `${school_name}에 꼭 지원해야 한다고 생각한 이유를 1분 안에 말해보세요.`,
    `자기소개서에서 언급한 ${keywords[0] ?? '탐구 활동'} 경험이 ${school_name}에서 어떻게 확장될 수 있나요?`,
    `최근 가장 오래 몰입했던 공부 경험을 설명하고, 그 과정에서 얻은 교훈을 말해보세요.`,
    `${focus} 중 하나를 골라 실제 사례와 함께 설명해보세요.`,
    `실패했던 프로젝트나 시험 경험이 있다면 어떻게 복기했고 무엇을 바꿨나요?`,
    `팀 활동 중 의견 충돌이 있었을 때 어떤 방식으로 해결했는지 말해보세요.`,
    `${school_name} 입학 후 가장 먼저 도전하고 싶은 프로그램이나 활동은 무엇인가요?`,
    `자기주도학습 능력을 보여주는 본인만의 습관 하나를 구체적으로 설명해보세요.`,
    `면접관이 자기소개서의 진정성을 의심한다면 어떤 근거로 설득하겠나요?`,
    `마지막으로, 다른 지원자와 비교해 본인을 뽑아야 하는 이유를 한 문장으로 말해보세요.`,
  ]
}

function getProductVisual(product: StoreProduct) {
  if (product.category === 'identity') {
    return product.is_limited
      ? { accent: '#f59e0b', soft: '#fff7ed', badge: '한정판', gradient: 'linear-gradient(135deg, #fff7ed, #ffedd5)' }
      : { accent: '#2563eb', soft: '#eff6ff', badge: '꾸미기', gradient: 'linear-gradient(135deg, #eff6ff, #dbeafe)' }
  }

  if (product.category === 'academic') {
    return { accent: '#0f766e', soft: '#ecfdf5', badge: '실전자료', gradient: 'linear-gradient(135deg, #ecfdf5, #d1fae5)' }
  }

  return { accent: '#7c3aed', soft: '#f5f3ff', badge: '커뮤니티', gradient: 'linear-gradient(135deg, #f5f3ff, #ede9fe)' }
}

export default function ShopPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [nickname, setNickname] = useState('')
  const [myPoints, setMyPoints] = useState(0)
  const [tab, setTab] = useState<ShopTabKey>('identity')
  const [products, setProducts] = useState<StoreProduct[]>([])
  const [purchasedIds, setPurchasedIds] = useState<Set<string>>(new Set())
  const [academicContents, setAcademicContents] = useState<Record<string, AcademicContent>>({})
  const [interviewSessions, setInterviewSessions] = useState<InterviewSession[]>([])
  const [marketNotes, setMarketNotes] = useState<MarketNote[]>([])
  const [ownedNotes, setOwnedNotes] = useState<Set<number>>(new Set())
  const [rooms, setRooms] = useState<ChallengeRoom[]>([])
  const [loadingId, setLoadingId] = useState<string | number | null>(null)
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null)
  const [interviewForm, setInterviewForm] = useState(emptyInterviewForm)
  const [noteForm, setNoteForm] = useState(emptyNoteForm)
  const [challengeForm, setChallengeForm] = useState(emptyChallengeForm)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null)
      if (data.user) {
        void loadAll(data.user.id)
      } else {
        void loadPublicData()
      }
    })
  }, [])

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 2500)
  }

  const loadPublicData = async () => {
    const [{ data: productRows }, { data: contents }, { data: notes }, { data: roomRows }] = await Promise.all([
      supabase.from('store_products').select('*').eq('is_active', true).order('price'),
      supabase.from('academic_contents').select('*'),
      supabase.from('market_notes').select('*').eq('is_active', true).order('created_at', { ascending: false }).limit(12),
      supabase.from('challenge_rooms').select('*').order('created_at', { ascending: false }).limit(8),
    ])

    setProducts((productRows ?? []) as StoreProduct[])
    setAcademicContents(
      Object.fromEntries(((contents ?? []) as AcademicContent[]).map(item => [item.product_id, item]))
    )
    setMarketNotes((notes ?? []) as MarketNote[])
    setRooms((roomRows ?? []) as ChallengeRoom[])
  }

  const loadAll = async (uid: string) => {
    const [
      { data: profile },
      { data: productRows },
      { data: purchaseRows },
      { data: contentRows },
      { data: sessions },
      { data: notes },
      { data: notePurchases },
      { data: roomRows },
    ] = await Promise.all([
      supabase.from('profiles').select('nickname, points').eq('id', uid).single(),
      supabase.from('store_products').select('*').eq('is_active', true).order('price'),
      supabase.from('user_purchases').select('product_id').eq('user_id', uid),
      supabase.from('academic_contents').select('*'),
      supabase.from('ai_interview_sessions').select('*').eq('user_id', uid).order('created_at', { ascending: false }).limit(6),
      supabase.from('market_notes').select('*').eq('is_active', true).order('created_at', { ascending: false }).limit(12),
      supabase.from('market_note_purchases').select('note_id').eq('buyer_id', uid),
      supabase.from('challenge_rooms').select('*').order('created_at', { ascending: false }).limit(8),
    ])

    setNickname(profile?.nickname ?? '')
    setMyPoints(profile?.points ?? 0)
    setProducts((productRows ?? []) as StoreProduct[])
    setPurchasedIds(new Set((purchaseRows ?? []).map(row => row.product_id)))
    setAcademicContents(
      Object.fromEntries(((contentRows ?? []) as AcademicContent[]).map(item => [item.product_id, item]))
    )
    setInterviewSessions(((sessions ?? []) as any[]).map(row => ({ ...row, questions: row.questions ?? [] })))
    setMarketNotes((notes ?? []) as MarketNote[])
    setOwnedNotes(new Set((notePurchases ?? []).map(row => row.note_id)))
    setRooms((roomRows ?? []) as ChallengeRoom[])
  }

  const refresh = async () => {
    if (user) await loadAll(user.id)
    else await loadPublicData()
  }

  const handlePurchase = async (product: StoreProduct) => {
    if (!user) {
      router.push('/wiki')
      return
    }

    setLoadingId(product.id)
    const { data, error } = await supabase.rpc('purchase_store_product', {
      p_user_id: user.id,
      p_product_id: product.id,
      p_payload: {},
    })
    setLoadingId(null)

    if (error) {
      showToast('구매 처리 중 오류가 발생했어요.', false)
      return
    }

    const result = data as any
    showToast(result.message, result.success)
    if (result.success) {
      setPurchasedIds(prev => new Set(prev).add(product.id))
      setMyPoints(prev => prev - product.price)
      await refresh()
    }
  }

  const handleInterviewPurchase = async () => {
    if (!user) {
      router.push('/wiki')
      return
    }
    if (!interviewForm.school_name || !interviewForm.self_intro) {
      showToast('학교명과 자소서 요약을 입력해주세요.', false)
      return
    }

    const interviewTicket = products.find(product => product.id === 'ai_interview_ticket')
    if (!interviewTicket) {
      showToast('면접 상품을 찾지 못했어요.', false)
      return
    }

    const questions = generateInterviewQuestions(interviewForm)

    setLoadingId('ai_interview')
    const { data, error } = await supabase.rpc('purchase_store_product', {
      p_user_id: user.id,
      p_product_id: interviewTicket.id,
      p_payload: interviewForm,
    })

    if (error || !(data as any)?.success) {
      setLoadingId(null)
      showToast(error?.message ?? '면접 질문권 구매에 실패했어요.', false)
      return
    }

    const { error: insertError } = await supabase.from('ai_interview_sessions').insert({
      user_id: user.id,
      school_name: interviewForm.school_name,
      self_intro: interviewForm.self_intro,
      strengths: interviewForm.strengths,
      questions,
    })
    setLoadingId(null)

    if (insertError) {
      showToast('질문 생성 저장에 실패했어요.', false)
      return
    }

    setInterviewForm(emptyInterviewForm)
    setMyPoints(prev => prev - interviewTicket.price)
    showToast('예상 면접 질문 10개를 생성했어요.', true)
    await refresh()
  }

  const handleNoteCreate = async () => {
    if (!user) {
      router.push('/wiki')
      return
    }
    if (!noteForm.title || !noteForm.school_name || !noteForm.description || !noteForm.preview) {
      showToast('족보 등록 정보를 모두 입력해주세요.', false)
      return
    }

    setLoadingId('note_create')
    const { error } = await supabase.from('market_notes').insert({
      seller_id: user.id,
      title: noteForm.title,
      school_name: noteForm.school_name,
      description: noteForm.description,
      preview: noteForm.preview,
      price: noteForm.price,
      file_url: noteForm.file_url || null,
    })
    setLoadingId(null)

    if (error) {
      showToast('족보 등록에 실패했어요.', false)
      return
    }

    setNoteForm(emptyNoteForm)
    showToast('족보 마켓에 등록했어요.', true)
    await refresh()
  }

  const handleNotePurchase = async (note: MarketNote) => {
    if (!user) {
      router.push('/wiki')
      return
    }
    setLoadingId(note.id)
    const { data, error } = await supabase.rpc('purchase_market_note', {
      p_user_id: user.id,
      p_note_id: note.id,
    })
    setLoadingId(null)

    if (error) {
      showToast('족보 구매 중 오류가 발생했어요.', false)
      return
    }

    const result = data as any
    showToast(result.message, result.success)
    if (result.success) {
      setOwnedNotes(prev => new Set(prev).add(note.id))
      setMyPoints(prev => prev - note.price)
      await refresh()
    }
  }

  const handleChallengeCreate = async () => {
    if (!user) {
      router.push('/wiki')
      return
    }
    if (!challengeForm.title || !challengeForm.description) {
      showToast('챌린지 제목과 설명을 입력해주세요.', false)
      return
    }

    setLoadingId('challenge_create')
    const { data, error } = await supabase.rpc('create_challenge_room', {
      p_user_id: user.id,
      p_title: challengeForm.title,
      p_description: challengeForm.description,
      p_entry_fee: challengeForm.entry_fee,
      p_max_participants: challengeForm.max_participants,
    })
    setLoadingId(null)

    if (error) {
      showToast('챌린지 개설에 실패했어요.', false)
      return
    }

    const result = data as any
    showToast(result.message, result.success)
    if (result.success) {
      setChallengeForm(emptyChallengeForm)
      await refresh()
    }
  }

  const tabProducts = useMemo(
    () => products.filter(product => product.category === tab && product.subtype !== 'ai_interview'),
    [products, tab]
  )
  const tabMeta = TAB_META[tab]
  const featuredProducts = tabProducts.slice(0, 3)
  const limitedProducts = products.filter(product => product.is_limited).length
  const marketVolume = marketNotes.reduce((sum, note) => sum + note.purchase_count, 0)
  const liveCount = products.length + marketNotes.length + rooms.length

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #f8fbff 0%, #f8fafc 28%, #eef2ff 100%)', fontFamily: PAGE_FONT, color: '#191f28' }}>
      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', height: '56px',
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: '12px',
        position: 'sticky', top: `${BANNER_HEIGHT}px`, zIndex: 50 }}>
        <button onClick={() => router.back()}
          style={{ width: '32px', height: '32px', border: '1px solid #e5e8eb', borderRadius: '8px',
            background: '#fff', cursor: 'pointer', fontSize: '16px' }}>
          ←
        </button>
        <span style={{ fontSize: '16px', fontWeight: 800, flex: 1 }}>
          Score<span style={{ color: '#3182f6' }}>Wiki</span>
          <span style={{ fontSize: '12px', color: '#8b95a1', marginLeft: '8px' }}>포인트 상점</span>
        </span>
        {user && (
          <div style={{ padding: '5px 12px', borderRadius: '8px', border: '1px solid #dbeafe',
            background: '#eff6ff', color: '#2563eb', fontSize: '13px', fontWeight: 800 }}>
            {myPoints.toLocaleString()}P
          </div>
        )}
      </nav>

      {toast && (
        <div style={{ position: 'fixed', top: `${BANNER_HEIGHT + 64}px`, left: '50%',
          transform: 'translateX(-50%)', background: toast.ok ? '#111827' : '#dc2626',
          color: '#fff', padding: '10px 18px', borderRadius: '10px', fontSize: '13px',
          fontWeight: 700, zIndex: 100 }}>
          {toast.msg}
        </div>
      )}

      <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '24px 16px 72px' }}>
        <div style={{ background: 'linear-gradient(135deg, #0f172a, #172554 38%, #1d4ed8 100%)', color: '#fff',
          borderRadius: '28px', padding: '26px', marginBottom: '18px', position: 'relative', overflow: 'hidden',
          boxShadow: '0 30px 80px rgba(37,99,235,0.18)' }}>
          <div style={{ position: 'absolute', right: '-80px', top: '-80px', width: '240px', height: '240px',
            borderRadius: '999px', background: 'radial-gradient(circle, rgba(255,255,255,0.22), transparent 68%)' }} />
          <div style={{ position: 'absolute', right: '120px', bottom: '-80px', width: '220px', height: '220px',
            borderRadius: '999px', background: 'radial-gradient(circle, rgba(147,197,253,0.28), transparent 70%)' }} />
          <div style={{ position: 'relative' }}>
            <div style={{ fontSize: '11px', letterSpacing: '0.18em', opacity: 0.72, marginBottom: '10px', fontWeight: 800 }}>
              SCOREWIKI MARKETPLACE
            </div>
            <div style={{ fontSize: '31px', lineHeight: 1.14, fontWeight: 900, letterSpacing: '-0.05em', marginBottom: '10px', maxWidth: '640px' }}>
              포인트를 그냥 쓰는 곳이 아니라
              <br />
              사고, 꾸미고, 운영하는 마켓으로
            </div>
            <div style={{ fontSize: '14px', lineHeight: 1.8, color: 'rgba(255,255,255,0.82)', maxWidth: '720px' }}>
              상점 상품, 실전형 학업 자료, 유저 제작 족보, 챌린지 개설까지 모두 같은 흐름 안에서 보이도록 재구성했습니다.
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '10px', marginTop: '20px' }}>
              {[
                { label: '실시간 등록 상품', value: `${liveCount}개`, sub: '스토어 + 마켓 + 챌린지' },
                { label: '한정판 진열 수', value: `${limitedProducts}개`, sub: '지금만 보이는 아이템' },
                { label: '누적 마켓 거래', value: `${marketVolume}건`, sub: '족보 마켓 구매 기준' },
                { label: user ? '내 사용 가능 포인트' : '로그인 후 잔액 확인', value: user ? `${myPoints.toLocaleString()}P` : 'Guest', sub: user ? `${nickname || '사용자'}님의 지갑` : '구매하려면 로그인' },
              ].map(item => (
                <div key={item.label} style={{ borderRadius: '18px', padding: '14px 16px',
                  background: 'rgba(255,255,255,0.11)', border: '1px solid rgba(255,255,255,0.14)',
                  backdropFilter: 'blur(10px)' }}>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.74)', marginBottom: '8px' }}>{item.label}</div>
                  <div style={{ fontSize: '22px', fontWeight: 900, letterSpacing: '-0.04em', marginBottom: '4px' }}>{item.value}</div>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.68)' }}>{item.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', marginBottom: '16px' }}>
          {SHOP_TABS.map(item => {
            const meta = TAB_META[item.key]
            const active = tab === item.key
            return (
              <button key={item.key}
                onClick={() => setTab(item.key)}
                style={{ textAlign: 'left', borderRadius: '20px', padding: '16px 18px',
                  border: active ? `1px solid ${meta.accent}` : '1px solid #e5e8eb',
                  background: active ? meta.soft : 'rgba(255,255,255,0.88)',
                  boxShadow: active ? `0 18px 40px ${meta.accent}22` : '0 10px 30px rgba(15,23,42,0.04)',
                  cursor: 'pointer', fontFamily: 'inherit' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '10px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.08em', color: active ? meta.accent : '#64748b' }}>
                    {meta.eyebrow}
                  </div>
                  <div style={{ width: '34px', height: '34px', borderRadius: '12px', background: active ? meta.accent : '#f1f5f9',
                    color: active ? '#fff' : '#475569', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '16px', fontWeight: 800 }}>
                    {meta.icon}
                  </div>
                </div>
                <div style={{ fontSize: '17px', fontWeight: 900, letterSpacing: '-0.03em', color: '#0f172a', marginBottom: '6px' }}>
                  {item.label}
                </div>
                <div style={{ fontSize: '12px', lineHeight: 1.6, color: '#64748b' }}>
                  {meta.description}
                </div>
              </button>
            )
          })}
        </div>

        <div style={{ background: '#fff', border: '1px solid #e5e8eb', borderRadius: '24px', padding: '20px', marginBottom: '18px',
          boxShadow: '0 18px 50px rgba(15,23,42,0.05)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.5fr) minmax(280px, 1fr)', gap: '14px' }}>
            <div style={{ borderRadius: '22px', padding: '20px', background: tabMeta.soft }}>
              <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.1em', color: tabMeta.accent, marginBottom: '10px' }}>
                {tabMeta.eyebrow}
              </div>
              <div style={{ fontSize: '26px', lineHeight: 1.18, fontWeight: 900, letterSpacing: '-0.05em', marginBottom: '10px' }}>
                {tabMeta.title}
              </div>
              <div style={{ fontSize: '13px', lineHeight: 1.75, color: '#475569', marginBottom: '16px', maxWidth: '640px' }}>
                {tabMeta.description}
              </div>
              <div style={{ display: 'flex', gap: '8px', overflowX: 'auto' }}>
                {featuredProducts.map(product => {
                  const visual = getProductVisual(product)
                  return (
                    <div key={product.id} style={{ minWidth: '170px', borderRadius: '16px', padding: '14px',
                      background: visual.gradient, border: `1px solid ${visual.accent}22` }}>
                      <div style={{ fontSize: '10px', fontWeight: 800, color: visual.accent, marginBottom: '8px' }}>{visual.badge}</div>
                      <div style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a', marginBottom: '6px' }}>{product.title}</div>
                      <div style={{ fontSize: '11px', lineHeight: 1.6, color: '#475569', minHeight: '36px' }}>
                        {product.description}
                      </div>
                      <div style={{ marginTop: '10px', fontSize: '16px', fontWeight: 900, color: visual.accent }}>
                        {product.price.toLocaleString()}P
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div style={{ borderRadius: '22px', padding: '18px', background: '#0f172a', color: '#fff' }}>
              <div style={{ fontSize: '12px', fontWeight: 800, letterSpacing: '0.08em', color: '#93c5fd', marginBottom: '12px' }}>
                QUICK ACCESS
              </div>
              <div style={{ display: 'grid', gap: '10px' }}>
                {[
                  { label: '아바타 파츠 상점', desc: '교복 파츠와 배경 효과', href: '/profile/customize', show: tab === 'identity' },
                  { label: '배지 인벤토리', desc: '구매한 배지 장착 관리', href: '/shop/badges', show: tab === 'identity' },
                  { label: '포인트 충전', desc: '잔액이 부족하면 바로 이동', href: '/points', show: true },
                  { label: '챌린지 로비', desc: '현재 열려 있는 방 둘러보기', href: '/challenge', show: tab === 'community' || tab === 'academic' },
                ].filter(item => item.show).map(item => (
                  <button key={item.href} onClick={() => router.push(item.href)}
                    style={{ textAlign: 'left', borderRadius: '16px', padding: '14px 15px', border: '1px solid rgba(255,255,255,0.08)',
                      background: 'rgba(255,255,255,0.06)', color: '#fff', cursor: 'pointer', fontFamily: 'inherit' }}>
                    <div style={{ fontSize: '14px', fontWeight: 800, marginBottom: '4px' }}>{item.label}</div>
                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.68)' }}>{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '18px', overflowX: 'auto' }}>
          {SHOP_TABS.map(item => (
            <button key={item.key}
              onClick={() => setTab(item.key)}
              style={{ flexShrink: 0, height: '38px', padding: '0 16px', borderRadius: '999px',
                border: tab === item.key ? 'none' : '1px solid #e5e8eb',
                background: tab === item.key ? '#191f28' : '#fff',
                color: tab === item.key ? '#fff' : '#4e5968',
                fontSize: '12px', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'identity' && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px', marginBottom: '18px' }}>
              <button onClick={() => router.push('/profile/customize')}
                style={{ textAlign: 'left', background: 'linear-gradient(135deg, #eff6ff, #dbeafe)', border: '1px solid #bfdbfe', borderRadius: '20px',
                  padding: '18px', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 16px 36px rgba(37,99,235,0.12)' }}>
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#2563eb', marginBottom: '10px', letterSpacing: '0.08em' }}>AVATAR MARKET</div>
                <div style={{ fontSize: '18px', fontWeight: 900, marginBottom: '8px', color: '#0f172a' }}>아바타 파츠 상점</div>
                <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.7 }}>
                  이름 색상, 테두리, 배경 효과, 특목고 교복 프리셋을 빠르게 고르고 바로 장착할 수 있어요.
                </div>
              </button>
              <button onClick={() => router.push('/shop/badges')}
                style={{ textAlign: 'left', background: 'linear-gradient(135deg, #fff7ed, #ffedd5)', border: '1px solid #fed7aa', borderRadius: '20px',
                  padding: '18px', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 16px 36px rgba(245,158,11,0.12)' }}>
                <div style={{ fontSize: '11px', fontWeight: 800, color: '#c2410c', marginBottom: '10px', letterSpacing: '0.08em' }}>BADGE EXCHANGE</div>
                <div style={{ fontSize: '18px', fontWeight: 900, marginBottom: '8px', color: '#0f172a' }}>배지 인벤토리</div>
                <div style={{ fontSize: '12px', color: '#475569', lineHeight: 1.7 }}>
                  한정판 배지를 모으고 장착해서 게시판과 프로필에서 존재감을 크게 올릴 수 있습니다.
                </div>
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
              {tabProducts.map(product => {
                const owned = purchasedIds.has(product.id)
                const canBuy = myPoints >= product.price
                const visual = getProductVisual(product)
                return (
                  <div key={product.id} style={{ background: '#fff', border: `1px solid ${visual.accent}22`, borderRadius: '20px', padding: '18px',
                    boxShadow: '0 18px 36px rgba(15,23,42,0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginBottom: '12px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '10px', fontWeight: 800, color: visual.accent, background: visual.soft, padding: '5px 8px', borderRadius: '999px' }}>
                            {visual.badge}
                          </span>
                          <div style={{ fontSize: '14px', fontWeight: 800 }}>{product.title}</div>
                          {product.is_limited && (
                            <span style={{ fontSize: '10px', fontWeight: 800, color: '#92400e', background: '#fef3c7', padding: '3px 7px', borderRadius: '999px' }}>
                              LIMITED
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '12px', color: '#8b95a1', lineHeight: 1.6 }}>{product.description}</div>
                        {product.stock !== null && (
                          <div style={{ marginTop: '8px', fontSize: '11px', color: '#92400e' }}>남은 수량 {product.stock}개</div>
                        )}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '19px', fontWeight: 900, color: visual.accent }}>{product.price.toLocaleString()}P</div>
                        <button onClick={() => handlePurchase(product)}
                          disabled={owned || !user || !canBuy || loadingId === product.id}
                          style={{ marginTop: '10px', height: '34px', padding: '0 14px', borderRadius: '10px', border: 'none',
                            background: owned ? '#dcfce7' : canBuy ? '#191f28' : '#f2f4f6',
                            color: owned ? '#166534' : canBuy ? '#fff' : '#8b95a1',
                            fontSize: '12px', fontWeight: 800, cursor: owned || !canBuy ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
                          {owned ? '보유 중' : loadingId === product.id ? '처리 중...' : '구매'}
                        </button>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px',
                      borderRadius: '14px', padding: '12px 14px', background: visual.gradient }}>
                      <div style={{ fontSize: '11px', color: '#475569', lineHeight: 1.6 }}>
                        {product.subtype === 'uniform'
                          ? '지원 학교 무드를 담은 프리미엄 교복 파츠'
                          : product.is_limited
                            ? '재입고 없이 종료될 수 있는 희소 아이템'
                            : '구매 즉시 프로필과 커뮤니티에 반영'}
                      </div>
                      <div style={{ fontSize: '11px', fontWeight: 800, color: visual.accent, whiteSpace: 'nowrap' }}>
                        {owned ? '인벤토리 반영 완료' : canBuy ? '즉시 구매 가능' : '포인트 충전 필요'}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {tab === 'academic' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
              {tabProducts.map(product => {
                const owned = purchasedIds.has(product.id)
                const content = academicContents[product.id]
                const visual = getProductVisual(product)
                return (
                  <div key={product.id} style={{ background: '#fff', border: `1px solid ${visual.accent}22`, borderRadius: '20px', padding: '18px',
                    boxShadow: '0 18px 36px rgba(15,23,42,0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginBottom: '12px' }}>
                      <div>
                        <div style={{ fontSize: '10px', fontWeight: 800, color: visual.accent, marginBottom: '8px' }}>SECRET DESK</div>
                        <div style={{ fontSize: '16px', fontWeight: 800, marginBottom: '6px' }}>{product.title}</div>
                        <div style={{ fontSize: '12px', color: '#64748b', lineHeight: 1.7 }}>{product.description}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '19px', fontWeight: 900, color: visual.accent }}>{product.price.toLocaleString()}P</div>
                        <button onClick={() => handlePurchase(product)}
                          disabled={owned || !user || myPoints < product.price || loadingId === product.id}
                          style={{ marginTop: '10px', height: '34px', padding: '0 14px', borderRadius: '10px', border: 'none',
                            background: owned ? '#dcfce7' : '#191f28',
                            color: owned ? '#166534' : '#fff',
                            fontSize: '12px', fontWeight: 800, cursor: owned ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
                          {owned ? '열람 가능' : loadingId === product.id ? '처리 중...' : '구매'}
                        </button>
                      </div>
                    </div>
                    <div style={{ borderRadius: '14px', padding: '12px 14px', background: visual.gradient, fontSize: '11px', color: '#475569', lineHeight: 1.7 }}>
                      {owned ? '이미 구매한 자료입니다. 아래에서 바로 확인할 수 있어요.' : '결제 후 즉시 열람 가능하며, 별도 승인 없이 바로 사용할 수 있어요.'}
                    </div>
                    {owned && content && (
                      <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '14px', fontSize: '12px', lineHeight: 1.8, whiteSpace: 'pre-wrap', marginTop: '12px' }}>
                        {content.body}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            <div style={{ background: '#fff', border: '1px solid #d1fae5', borderRadius: '22px', padding: '20px', boxShadow: '0 18px 36px rgba(15,118,110,0.08)' }}>
              <div style={{ fontSize: '15px', fontWeight: 900, marginBottom: '6px' }}>AI 면접 질문권</div>
              <div style={{ fontSize: '12px', color: '#8b95a1', lineHeight: 1.6, marginBottom: '14px' }}>
                자소서 요약을 입력하면 예상 질문 10개를 즉시 생성해 저장합니다.
              </div>
              <div style={{ display: 'grid', gap: '10px' }}>
                <input value={interviewForm.school_name}
                  onChange={e => setInterviewForm(prev => ({ ...prev, school_name: e.target.value }))}
                  placeholder="지원 학교명"
                  style={{ height: '42px', borderRadius: '10px', border: '1px solid #e5e8eb', padding: '0 12px', fontFamily: 'inherit' }} />
                <textarea value={interviewForm.self_intro}
                  onChange={e => setInterviewForm(prev => ({ ...prev, self_intro: e.target.value }))}
                  placeholder="자기소개서 핵심 내용 요약"
                  rows={4}
                  style={{ borderRadius: '10px', border: '1px solid #e5e8eb', padding: '12px', fontFamily: 'inherit', resize: 'vertical' }} />
                <textarea value={interviewForm.strengths}
                  onChange={e => setInterviewForm(prev => ({ ...prev, strengths: e.target.value }))}
                  placeholder="강점이나 강조하고 싶은 활동"
                  rows={3}
                  style={{ borderRadius: '10px', border: '1px solid #e5e8eb', padding: '12px', fontFamily: 'inherit', resize: 'vertical' }} />
                <button onClick={handleInterviewPurchase}
                  disabled={!user || loadingId === 'ai_interview'}
                  style={{ height: '46px', borderRadius: '12px', border: 'none', background: '#2563eb', color: '#fff',
                    fontSize: '13px', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>
                  {loadingId === 'ai_interview' ? '질문 생성 중...' : '1,000P로 질문 10개 생성'}
                </button>
              </div>
            </div>

            {interviewSessions.length > 0 && (
              <div style={{ display: 'grid', gap: '10px' }}>
                {interviewSessions.map(session => (
                  <div key={session.id} style={{ background: '#fff', border: '1px solid #e5e8eb', borderRadius: '16px', padding: '16px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 800, marginBottom: '8px' }}>
                      {session.school_name} 예상 질문 세트
                    </div>
                    <div style={{ display: 'grid', gap: '8px' }}>
                      {session.questions.map((question, index) => (
                        <div key={`${session.id}-${index}`} style={{ fontSize: '12px', color: '#4e5968', lineHeight: 1.6 }}>
                          {index + 1}. {question}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'community' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
              <div style={{ background: '#fff', border: '1px solid #e5e8eb', borderRadius: '22px', padding: '18px', boxShadow: '0 18px 36px rgba(15,23,42,0.05)' }}>
              <div style={{ fontSize: '15px', fontWeight: 900, marginBottom: '6px' }}>족보 마켓 등록</div>
              <div style={{ fontSize: '12px', color: '#8b95a1', lineHeight: 1.6, marginBottom: '14px' }}>
                합격생 노트나 공부 자료를 올리고, 구매가 발생하면 포인트 수익을 얻습니다.
              </div>
              <div style={{ display: 'grid', gap: '10px' }}>
                <input value={noteForm.title}
                  onChange={e => setNoteForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="상품 제목"
                  style={{ height: '42px', borderRadius: '10px', border: '1px solid #e5e8eb', padding: '0 12px', fontFamily: 'inherit' }} />
                <input value={noteForm.school_name}
                  onChange={e => setNoteForm(prev => ({ ...prev, school_name: e.target.value }))}
                  placeholder="학교명"
                  style={{ height: '42px', borderRadius: '10px', border: '1px solid #e5e8eb', padding: '0 12px', fontFamily: 'inherit' }} />
                <textarea value={noteForm.description}
                  onChange={e => setNoteForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="자료 설명"
                  rows={3}
                  style={{ borderRadius: '10px', border: '1px solid #e5e8eb', padding: '12px', fontFamily: 'inherit' }} />
                <textarea value={noteForm.preview}
                  onChange={e => setNoteForm(prev => ({ ...prev, preview: e.target.value }))}
                  placeholder="미리보기 내용"
                  rows={3}
                  style={{ borderRadius: '10px', border: '1px solid #e5e8eb', padding: '12px', fontFamily: 'inherit' }} />
                <input type="number" min={100} step={100} value={noteForm.price}
                  onChange={e => setNoteForm(prev => ({ ...prev, price: Number(e.target.value || 0) }))}
                  placeholder="가격"
                  style={{ height: '42px', borderRadius: '10px', border: '1px solid #e5e8eb', padding: '0 12px', fontFamily: 'inherit' }} />
                <input value={noteForm.file_url}
                  onChange={e => setNoteForm(prev => ({ ...prev, file_url: e.target.value }))}
                  placeholder="다운로드 링크 또는 자료 URL"
                  style={{ height: '42px', borderRadius: '10px', border: '1px solid #e5e8eb', padding: '0 12px', fontFamily: 'inherit' }} />
                <button onClick={handleNoteCreate}
                  disabled={!user || loadingId === 'note_create'}
                  style={{ height: '46px', borderRadius: '12px', border: 'none', background: '#191f28', color: '#fff',
                    fontSize: '13px', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>
                  {loadingId === 'note_create' ? '등록 중...' : '족보 마켓에 올리기'}
                </button>
              </div>
              </div>

              <div style={{ background: 'linear-gradient(135deg, #111827, #312e81)', borderRadius: '22px', padding: '18px', color: '#fff' }}>
                <div style={{ fontSize: '11px', letterSpacing: '0.08em', fontWeight: 800, color: '#c4b5fd', marginBottom: '8px' }}>
                  SELLER GUIDE
                </div>
                <div style={{ fontSize: '22px', lineHeight: 1.2, fontWeight: 900, letterSpacing: '-0.04em', marginBottom: '10px' }}>
                  등록만 해도
                  <br />
                  진열 느낌이 살아나게
                </div>
                <div style={{ fontSize: '12px', lineHeight: 1.8, color: 'rgba(255,255,255,0.78)', marginBottom: '14px' }}>
                  자료명, 학교명, 미리보기만 채워도 마켓 카드에 바로 노출됩니다. 좋은 제목과 짧고 선명한 preview가 구매 전환을 가장 크게 올려줍니다.
                </div>
                <div style={{ display: 'grid', gap: '8px' }}>
                  {[
                    `${marketNotes.length}개의 자료가 현재 진열 중`,
                    `${marketVolume}건의 누적 구매가 발생`,
                    '다운로드 링크가 있으면 구매 후 즉시 열람 가능',
                  ].map(line => (
                    <div key={line} style={{ borderRadius: '14px', padding: '12px 13px', background: 'rgba(255,255,255,0.08)', fontSize: '12px' }}>
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
              {marketNotes.map(note => {
                const owned = ownedNotes.has(note.id)
                const isMine = user?.id === note.seller_id
                return (
                  <div key={note.id} style={{ background: '#fff', border: '1px solid #ddd6fe', borderRadius: '20px', padding: '18px',
                    boxShadow: '0 18px 36px rgba(124,58,237,0.08)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <span style={{ fontSize: '10px', fontWeight: 800, color: '#7c3aed', background: '#f5f3ff', padding: '5px 8px', borderRadius: '999px' }}>
                        {note.purchase_count >= 3 ? '인기 자료' : '신규 등록'}
                      </span>
                      <span style={{ fontSize: '11px', color: '#8b95a1' }}>거래 {note.purchase_count}회</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginBottom: '8px' }}>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 800 }}>{note.title}</div>
                        <div style={{ fontSize: '11px', color: '#8b95a1', marginTop: '4px' }}>
                          {note.school_name} · 판매 {note.purchase_count}회
                        </div>
                      </div>
                      <div style={{ fontSize: '18px', fontWeight: 900, color: '#2563eb' }}>{note.price.toLocaleString()}P</div>
                    </div>
                    <div style={{ fontSize: '12px', color: '#4e5968', lineHeight: 1.6, marginBottom: '10px' }}>{note.description}</div>
                    <div style={{ fontSize: '12px', color: '#8b95a1', lineHeight: 1.7, padding: '12px', background: '#faf5ff', borderRadius: '12px', marginBottom: '12px' }}>
                      {note.preview}
                    </div>
                    {owned && note.file_url && (
                      <a href={note.file_url} target="_blank" rel="noreferrer"
                        style={{ display: 'inline-flex', marginBottom: '10px', color: '#2563eb', fontSize: '12px', fontWeight: 700 }}>
                        자료 열기
                      </a>
                    )}
                    <button onClick={() => handleNotePurchase(note)}
                      disabled={owned || isMine || loadingId === note.id}
                      style={{ height: '36px', padding: '0 14px', borderRadius: '10px', border: 'none',
                        background: owned ? '#dcfce7' : isMine ? '#e5e7eb' : '#111827',
                        color: owned ? '#166534' : isMine ? '#6b7280' : '#fff',
                        fontSize: '12px', fontWeight: 800, cursor: owned || isMine ? 'not-allowed' : 'pointer', fontFamily: 'inherit' }}>
                      {owned ? '구매 완료' : isMine ? '내 등록 자료' : loadingId === note.id ? '처리 중...' : '족보 구매'}
                    </button>
                  </div>
                )
              })}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
              <div style={{ background: '#fff', border: '1px solid #e5e8eb', borderRadius: '22px', padding: '18px', boxShadow: '0 18px 36px rgba(15,23,42,0.05)' }}>
              <div style={{ fontSize: '15px', fontWeight: 900, marginBottom: '6px' }}>챌린지 호스팅</div>
              <div style={{ fontSize: '12px', color: '#8b95a1', lineHeight: 1.6, marginBottom: '14px' }}>
                유저가 직접 새벽 기상, 영단어, 순공 챌린지를 열고 참가비 기반 포인트 흐름을 만들 수 있어요.
              </div>
              <div style={{ display: 'grid', gap: '10px' }}>
                <input value={challengeForm.title}
                  onChange={e => setChallengeForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="챌린지 제목"
                  style={{ height: '42px', borderRadius: '10px', border: '1px solid #e5e8eb', padding: '0 12px', fontFamily: 'inherit' }} />
                <textarea value={challengeForm.description}
                  onChange={e => setChallengeForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="운영 방식과 인증 규칙"
                  rows={3}
                  style={{ borderRadius: '10px', border: '1px solid #e5e8eb', padding: '12px', fontFamily: 'inherit' }} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <input type="number" min={50} step={50} value={challengeForm.entry_fee}
                    onChange={e => setChallengeForm(prev => ({ ...prev, entry_fee: Number(e.target.value || 0) }))}
                    placeholder="참가비"
                    style={{ height: '42px', borderRadius: '10px', border: '1px solid #e5e8eb', padding: '0 12px', fontFamily: 'inherit' }} />
                  <input type="number" min={3} max={30} value={challengeForm.max_participants}
                    onChange={e => setChallengeForm(prev => ({ ...prev, max_participants: Number(e.target.value || 0) }))}
                    placeholder="정원"
                    style={{ height: '42px', borderRadius: '10px', border: '1px solid #e5e8eb', padding: '0 12px', fontFamily: 'inherit' }} />
                </div>
                <button onClick={handleChallengeCreate}
                  disabled={!user || loadingId === 'challenge_create'}
                  style={{ height: '46px', borderRadius: '12px', border: 'none', background: '#2563eb', color: '#fff',
                    fontSize: '13px', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>
                  {loadingId === 'challenge_create' ? '개설 중...' : '챌린지 개설'}
                </button>
              </div>
              </div>

              <div style={{ background: 'linear-gradient(135deg, #1e1b4b, #6d28d9)', borderRadius: '22px', padding: '18px', color: '#fff' }}>
                <div style={{ fontSize: '11px', letterSpacing: '0.08em', fontWeight: 800, color: '#ddd6fe', marginBottom: '8px' }}>
                  HOSTING BOARD
                </div>
                <div style={{ fontSize: '22px', lineHeight: 1.2, fontWeight: 900, letterSpacing: '-0.04em', marginBottom: '10px' }}>
                  참가비로 모인 포인트가
                  <br />
                  그대로 방의 열기를 만듭니다
                </div>
                <div style={{ fontSize: '12px', lineHeight: 1.8, color: 'rgba(255,255,255,0.8)', marginBottom: '14px' }}>
                  새벽 기상, 영단어, 순공 인증처럼 규칙이 분명한 방일수록 참여율이 좋습니다. 제목과 설명을 짧고 선명하게 적는 편이 좋아요.
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div style={{ borderRadius: '14px', background: 'rgba(255,255,255,0.08)', padding: '12px' }}>
                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.68)', marginBottom: '4px' }}>열린 방</div>
                    <div style={{ fontSize: '18px', fontWeight: 900 }}>{rooms.length}개</div>
                  </div>
                  <div style={{ borderRadius: '14px', background: 'rgba(255,255,255,0.08)', padding: '12px' }}>
                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.68)', marginBottom: '4px' }}>평균 참가비</div>
                    <div style={{ fontSize: '18px', fontWeight: 900 }}>
                      {rooms.length > 0
                        ? `${Math.round(rooms.reduce((sum, room) => sum + room.entry_fee, 0) / rooms.length).toLocaleString()}P`
                        : '0P'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
              {rooms.map(room => (
                <div key={room.id} style={{ background: '#fff', border: '1px solid #ddd6fe', borderRadius: '20px', padding: '18px',
                  boxShadow: '0 18px 36px rgba(109,40,217,0.08)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <span style={{ fontSize: '10px', fontWeight: 800, color: room.status === 'ACTIVE' ? '#7c3aed' : '#475569',
                      background: room.status === 'ACTIVE' ? '#f5f3ff' : '#f8fafc', padding: '5px 8px', borderRadius: '999px' }}>
                      {room.status === 'ACTIVE' ? '진행 중' : room.status === 'WAITING' ? '모집 중' : '종료'}
                    </span>
                    <span style={{ fontSize: '11px', color: '#8b95a1' }}>{room.current_participants}/{room.max_participants}명</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginBottom: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 800 }}>{room.title}</div>
                      <div style={{ fontSize: '11px', color: '#8b95a1', marginTop: '4px' }}>
                        {room.current_participants}/{room.max_participants}명 · 참가비 {room.entry_fee.toLocaleString()}P
                      </div>
                    </div>
                    <div style={{ fontSize: '17px', fontWeight: 900, color: '#7c3aed' }}>{room.prize_pool.toLocaleString()}P</div>
                  </div>
                  <div style={{ fontSize: '12px', color: '#4e5968', lineHeight: 1.6 }}>{room.description}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
