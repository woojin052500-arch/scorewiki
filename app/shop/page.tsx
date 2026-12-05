'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

const BANNER_HEIGHT = 0 // 상단 고정 배너 없음 (누적 결제액 바 제거)

const ITEMS = [
  // AI 기능
  {
    id: 'ai_interview',
    emoji: '🎤',
    title: 'AI 예상 면접 질문 10선',
    desc: '자소서 기반 Claude AI\n예상 질문 10개 즉시 생성',
    price: 1000,
    tag: 'AI',
    tagColor: '#8b5cf6',
    action: 'ai',
    type: 'interview',
  },
  {
    id: 'ai_essay_check',
    emoji: '✍️',
    title: 'AI 자소서 첨삭',
    desc: '자소서 문장·논리·표현을\nClaude AI가 꼼꼼히 첨삭',
    price: 1500,
    tag: 'AI',
    tagColor: '#8b5cf6',
    action: 'ai',
    type: 'essay_check',
  },
  {
    id: 'ai_study_plan',
    emoji: '📅',
    title: 'AI 맞춤 학습 플랜',
    desc: '시험까지 남은 기간·과목별 수준\n입력하면 AI가 플랜 생성',
    price: 800,
    tag: 'AI',
    tagColor: '#8b5cf6',
    action: 'ai',
    type: 'study_plan',
  },
  {
    id: 'ai_report',
    emoji: '📊',
    title: '합격생 자소서 분석 리포트',
    desc: '합격생 자소서 패턴을 AI가 분석\n내 자소서와 비교 피드백',
    price: 500,
    tag: 'AI',
    tagColor: '#8b5cf6',
    action: 'ai',
    type: 'report',
  },
  {
    id: 'ai_wrongnote',
    emoji: '🔍',
    title: '오답노트 AI 분석',
    desc: '틀린 문제 목록을 붙여넣으면\n취약점·보완 전략 AI 분석',
    price: 1200,
    tag: 'AI',
    tagColor: '#8b5cf6',
    action: 'ai',
    type: 'wrongnote',
  },
  // PDF 다운로드
  {
    id: 'wrong_note',
    emoji: '📒',
    title: '오답노트 템플릿 PDF',
    desc: '에빙하우스 망각곡선 기반\nA4 인쇄용 복습 양식',
    price: 300,
    tag: 'PDF',
    tagColor: '#3182f6',
    action: 'download',
    type: '',
  },
  {
    id: 'vocab_sheet',
    emoji: '📚',
    title: '영단어 암기 시트 PDF',
    desc: '특목고 빈출 영단어 500개\n암기 체크리스트 PDF',
    price: 200,
    tag: 'PDF',
    tagColor: '#3182f6',
    action: 'download',
    type: '',
  },
]

// PDF 파일 URL (Supabase Storage)
const FILE_URLS: Record<string, string> = {
  wrong_note: 'https://hzxvqvimlinqodvwkefp.supabase.co/storage/v1/object/public/files/scorewiki_premium_template-1.pdf',
  vocab_sheet: 'https://hzxvqvimlinqodvwkefp.supabase.co/storage/v1/object/public/files/vocab_sheet.pdf', // 업로드 후 교체
}

export default function ShopPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [myPoints, setMyPoints] = useState(0)
  const [busy, setBusy] = useState<string | null>(null)
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null)

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return
      setUser(data.user)
      const { data: p } = await supabase
        .from('profiles').select('points').eq('id', data.user.id).single()
      if (p) setMyPoints(p.points ?? 0)
    })
  }, [])

  const showMsg = (msg: string, ok: boolean) => {
    setToast({ msg, ok })
    setTimeout(() => setToast(null), 3000)
  }

  const handleBuy = async (item: typeof ITEMS[0]) => {
    if (!user) { router.push('/wiki'); return }
    if (myPoints < item.price) {
      showMsg(`포인트 부족 (${myPoints}P / 필요 ${item.price}P)`, false); return
    }

    if (item.action === 'ai') {
      router.push(`/shop/ai?type=${item.type}&id=${item.id}&price=${item.price}`)
      return
    }

    if (item.action === 'download') {
      setBusy(item.id)
      const res = await fetch('/api/shop/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, itemId: item.id, price: item.price }),
      })
      if (!res.ok) {
        const e = await res.json()
        showMsg(e.message ?? '오류', false); setBusy(null); return
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url; a.download = `scorewiki_${item.id}.pdf`; a.click()
      URL.revokeObjectURL(url)
      setMyPoints(p => p - item.price)
      showMsg('다운로드 완료! 📄', true)
      setBusy(null)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc',
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif" }}>

      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', height: '56px',
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: '10px',
        position: 'sticky', top: `${BANNER_HEIGHT}px`, zIndex: 50 }}>
        <button onClick={() => router.back()}
          style={{ width: '32px', height: '32px', border: 'none', background: '#f2f4f6',
            borderRadius: '8px', cursor: 'pointer', fontSize: '16px',
            display: 'flex', alignItems: 'center', justifyContent: 'center' }}>←</button>
        <span style={{ fontSize: '16px', fontWeight: 800, color: '#191f28', flex: 1 }}>
          학습 상점
        </span>
        {user && (
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#3182f6',
            background: '#eff6ff', padding: '4px 10px', borderRadius: '8px',
            border: '1px solid #bfdbfe' }}>
            {myPoints.toLocaleString()}P
          </div>
        )}
      </nav>

      {toast && (
        <div style={{ position: 'fixed', top: `${BANNER_HEIGHT + 64}px`, left: '50%',
          transform: 'translateX(-50%)', zIndex: 200, whiteSpace: 'nowrap',
          background: toast.ok ? '#191f28' : '#dc2626', color: '#fff',
          padding: '10px 20px', borderRadius: '10px', fontSize: '13px', fontWeight: 600,
          boxShadow: '0 4px 16px rgba(0,0,0,0.15)' }}>
          {toast.msg}
        </div>
      )}

      <div style={{ padding: '16px 14px 60px' }}>

        {/* 헤더 */}
        <div style={{ background: 'linear-gradient(135deg, #1e3a5f, #1e40af)',
          borderRadius: '16px', padding: '20px', marginBottom: '16px', color: '#fff' }}>
          <div style={{ fontSize: '20px', fontWeight: 900, marginBottom: '4px' }}>
            🛒 학습 도구 상점
          </div>
          <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.7 }}>
            포인트로 입시에 도움이 되는 AI 도구·자료를 구매하세요
          </div>
          <div style={{ marginTop: '10px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {['출석 +10P', '글 등록 +25P', '가입 +100P'].map(t => (
              <span key={t} style={{ fontSize: '10px', fontWeight: 700,
                background: 'rgba(255,255,255,0.15)', padding: '3px 8px',
                borderRadius: '99px', color: 'rgba(255,255,255,0.8)' }}>{t}</span>
            ))}
          </div>
        </div>

        {/* AI 기능 섹션 */}
        <div style={{ fontSize: '11px', fontWeight: 700, color: '#8b95a1',
          letterSpacing: '0.06em', marginBottom: '8px' }}>AI 기능</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
          {ITEMS.filter(i => i.action === 'ai').map(item => {
            const isBusy = busy === item.id
            const canBuy = !!user && myPoints >= item.price
            return (
              <div key={item.id}
                style={{ background: '#fff', borderRadius: '14px', padding: '14px',
                  border: '1px solid #e5e8eb' }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  <div style={{ fontSize: '28px', lineHeight: 1, flexShrink: 0 }}>{item.emoji}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px',
                      marginBottom: '3px' }}>
                      <span style={{ fontSize: '14px', fontWeight: 800, color: '#191f28' }}>
                        {item.title}
                      </span>
                      <span style={{ fontSize: '9px', fontWeight: 800,
                        background: item.tagColor, color: '#fff',
                        padding: '2px 6px', borderRadius: '4px', flexShrink: 0 }}>
                        {item.tag}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#8b95a1', lineHeight: 1.6,
                      whiteSpace: 'pre-line', marginBottom: '10px' }}>
                      {item.desc}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center',
                      justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '17px', fontWeight: 900, color: '#8b5cf6' }}>
                        {item.price.toLocaleString()}P
                      </span>
                      <button onClick={() => handleBuy(item)} disabled={isBusy}
                        style={{ height: '34px', padding: '0 14px', borderRadius: '8px',
                          border: 'none', fontSize: '12px', fontWeight: 800,
                          cursor: canBuy ? 'pointer' : 'not-allowed', fontFamily: 'inherit',
                          background: canBuy ? '#8b5cf6' : '#f2f4f6',
                          color: canBuy ? '#fff' : '#8b95a1' }}>
                        {!user ? '로그인' : !canBuy ? '포인트 부족' : '이용하기'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* PDF 다운로드 섹션 */}
        <div style={{ fontSize: '11px', fontWeight: 700, color: '#8b95a1',
          letterSpacing: '0.06em', marginBottom: '8px' }}>PDF 자료</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
          {ITEMS.filter(i => i.action === 'download').map(item => {
            const isBusy = busy === item.id
            const canBuy = !!user && myPoints >= item.price
            return (
              <div key={item.id}
                style={{ background: '#fff', borderRadius: '14px', padding: '14px',
                  border: '1px solid #e5e8eb' }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  <div style={{ fontSize: '28px', lineHeight: 1, flexShrink: 0 }}>{item.emoji}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px',
                      marginBottom: '3px' }}>
                      <span style={{ fontSize: '14px', fontWeight: 800, color: '#191f28' }}>
                        {item.title}
                      </span>
                      <span style={{ fontSize: '9px', fontWeight: 800,
                        background: item.tagColor, color: '#fff',
                        padding: '2px 6px', borderRadius: '4px', flexShrink: 0 }}>
                        {item.tag}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#8b95a1', lineHeight: 1.6,
                      whiteSpace: 'pre-line', marginBottom: '10px' }}>
                      {item.desc}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center',
                      justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '17px', fontWeight: 900, color: '#3182f6' }}>
                        {item.price.toLocaleString()}P
                      </span>
                      <button onClick={() => handleBuy(item)} disabled={isBusy}
                        style={{ height: '34px', padding: '0 14px', borderRadius: '8px',
                          border: 'none', fontSize: '12px', fontWeight: 800,
                          cursor: canBuy && !isBusy ? 'pointer' : 'not-allowed',
                          fontFamily: 'inherit',
                          background: canBuy ? '#3182f6' : '#f2f4f6',
                          color: canBuy ? '#fff' : '#8b95a1' }}>
                        {isBusy ? '...' : !user ? '로그인' : !canBuy ? '부족' : '다운로드'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* 포인트 적립 */}
        <div style={{ borderRadius: '12px', padding: '14px', background: '#fff',
          border: '1px solid #e5e8eb' }}>
          <div style={{ fontSize: '12px', fontWeight: 800, color: '#191f28', marginBottom: '10px' }}>
            💡 포인트 무료로 모으는 방법
          </div>
          {[
            ['📅', '매일 출석 체크', '+10P'],
            ['✍️', '족보 게시글 등록', '+25P'],
            ['🎁', '신규 가입 보너스', '+100P'],
            ['🏆', '챌린지 우승', '+상금'],
          ].map(([icon, label, pt]) => (
            <div key={label as string}
              style={{ display: 'flex', justifyContent: 'space-between',
                padding: '7px 0', borderBottom: '1px solid #f2f4f6', fontSize: '13px' }}>
              <span style={{ color: '#4e5968' }}>{icon} {label}</span>
              <span style={{ fontWeight: 700, color: '#059669' }}>{pt}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
