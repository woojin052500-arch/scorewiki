'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

const BANNER_HEIGHT = 80

const ITEMS = [
  {
    id: 'wrong_note',
    emoji: '📒',
    title: '오답노트 템플릿',
    desc: '에빙하우스 망각곡선 기반 복습 양식\nA4 인쇄용 PDF',
    price: 300,
    tag: 'PDF',
    tagColor: '#3182f6',
    action: 'download',
  },
  {
    id: 'ai_interview',
    emoji: '🎤',
    title: 'AI 예상 면접 질문 10선',
    desc: '자소서 붙여넣으면 Claude AI가\n예상 질문 10개 즉시 생성',
    price: 1000,
    tag: 'AI',
    tagColor: '#8b5cf6',
    action: 'interview',
  },
  {
    id: 'secret_report',
    emoji: '📊',
    title: '학교별 지원자 통계',
    desc: '합격선 분포·자소서 분석\n시크릿 리포트',
    price: 500,
    tag: '준비중',
    tagColor: '#8b95a1',
    action: 'soon',
  },
]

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
    if (item.action === 'soon') { showMsg('준비 중이에요.', false); return }
    if (item.action === 'interview') { router.push('/shop/interview'); return }
    if (myPoints < item.price) {
      showMsg(`포인트 부족 (${myPoints}P / 필요 ${item.price}P)`, false); return
    }
    setBusy(item.id)
    const res = await fetch('/api/shop/download', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, itemId: item.id, price: item.price }),
    })
    if (!res.ok) {
      const e = await res.json()
      showMsg(e.message ?? '오류가 발생했어요.', false)
      setBusy(null); return
    }
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'scorewiki_wrong_note.pdf'; a.click()
    URL.revokeObjectURL(url)
    setMyPoints(p => p - item.price)
    showMsg('다운로드 완료! 인쇄해서 사용하세요 📒', true)
    setBusy(null)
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
            포인트로 입시에 도움이 되는 도구를 구매하세요
          </div>
          <div style={{ marginTop: '10px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {['출석 +10P', '글 등록 +25P', '가입 +100P'].map(t => (
              <span key={t} style={{ fontSize: '10px', fontWeight: 700,
                background: 'rgba(255,255,255,0.15)', padding: '3px 8px',
                borderRadius: '99px', color: 'rgba(255,255,255,0.8)' }}>{t}</span>
            ))}
          </div>
        </div>

        {/* 포인트 부족 */}
        {user && myPoints < 300 && (
          <div onClick={() => router.push('/points')}
            style={{ marginBottom: '12px', borderRadius: '12px', padding: '12px 14px',
              background: '#fff', border: '1px solid #bfdbfe', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#1e40af' }}>포인트 충전하기</div>
              <div style={{ fontSize: '11px', color: '#8b95a1' }}>현재 {myPoints}P</div>
            </div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#3182f6',
              background: '#eff6ff', padding: '5px 12px', borderRadius: '8px',
              border: '1px solid #bfdbfe' }}>충전하기</div>
          </div>
        )}

        {/* 아이템 목록 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {ITEMS.map(item => {
            const isBusy = busy === item.id
            const disabled = !user || myPoints < item.price || item.action === 'soon' || isBusy
            return (
              <div key={item.id}
                style={{ background: '#fff', borderRadius: '14px', padding: '16px',
                  border: '1px solid #e5e8eb' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <div style={{ fontSize: '32px', lineHeight: 1, flexShrink: 0 }}>
                    {item.emoji}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px',
                      marginBottom: '4px' }}>
                      <span style={{ fontSize: '15px', fontWeight: 800, color: '#191f28' }}>
                        {item.title}
                      </span>
                      <span style={{ fontSize: '9px', fontWeight: 800,
                        background: item.tagColor, color: '#fff',
                        padding: '2px 6px', borderRadius: '4px', flexShrink: 0 }}>
                        {item.tag}
                      </span>
                    </div>
                    <div style={{ fontSize: '12px', color: '#8b95a1', lineHeight: 1.6,
                      whiteSpace: 'pre-line', marginBottom: '12px' }}>
                      {item.desc}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center',
                      justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '18px', fontWeight: 900, color: '#3182f6' }}>
                        {item.price.toLocaleString()}P
                      </span>
                      <button onClick={() => handleBuy(item)}
                        disabled={isBusy || item.action === 'soon'}
                        style={{ height: '36px', padding: '0 16px', borderRadius: '8px',
                          border: 'none', fontSize: '13px', fontWeight: 800,
                          cursor: disabled ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
                          background: item.action === 'soon' ? '#f2f4f6'
                            : !user || myPoints < item.price ? '#f2f4f6'
                            : '#191f28',
                          color: item.action === 'soon' ? '#8b95a1'
                            : !user || myPoints < item.price ? '#8b95a1'
                            : '#fff' }}>
                        {isBusy ? '...' :
                          item.action === 'soon' ? '준비중' :
                          !user ? '로그인' :
                          myPoints < item.price ? '포인트 부족' :
                          item.action === 'download' ? '다운로드' : '이용하기'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* 포인트 적립 안내 */}
        <div style={{ marginTop: '20px', borderRadius: '12px', padding: '16px',
          background: '#fff', border: '1px solid #e5e8eb' }}>
          <div style={{ fontSize: '12px', fontWeight: 800, color: '#191f28', marginBottom: '10px' }}>
            💡 포인트 무료로 모으는 방법
          </div>
          {[
            ['📅', '매일 출석 체크', '+10P'],
            ['✍️', '족보 게시글 등록', '+25P'],
            ['🎁', '신규 가입 보너스', '+100P'],
            ['🏆', '챌린지 우승', '+상금 포인트'],
          ].map(([icon, label, pt]) => (
            <div key={label as string}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '8px 0', borderBottom: '1px solid #f2f4f6', fontSize: '13px' }}>
              <span style={{ color: '#4e5968' }}>{icon} {label}</span>
              <span style={{ fontWeight: 700, color: '#059669' }}>{pt}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
