'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

const BANNER_HEIGHT = 80
const PRICE = 1000

interface Q { num: number; question: string; tip: string }

export default function InterviewPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [myPoints, setMyPoints] = useState(0)
  const [school, setSchool] = useState('')
  const [essay, setEssay] = useState('')
  const [loading, setLoading] = useState(false)
  const [questions, setQuestions] = useState<Q[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { router.push('/wiki'); return }
      setUser(data.user)
      const { data: p } = await supabase
        .from('profiles').select('points').eq('id', data.user.id).single()
      if (p) setMyPoints(p.points ?? 0)
    })
  }, [])

  const handleGenerate = async () => {
    setError('')
    if (!essay.trim() || essay.trim().length < 100) {
      setError('자소서를 100자 이상 입력해주세요.'); return
    }
    if (myPoints < PRICE) {
      setError(`포인트 부족 (보유 ${myPoints}P / 필요 ${PRICE}P)`); return
    }
    if (!confirm(`${PRICE}P를 사용해서 면접 질문을 생성할까요?`)) return

    setLoading(true)
    setQuestions([])

    const res = await fetch('/api/shop/interview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, essay, school }),
    })

    setLoading(false)

    if (!res.ok) {
      const e = await res.json()
      setError(e.message ?? '오류가 발생했어요.'); return
    }

    const data = await res.json()
    setQuestions(data.questions)
    setMyPoints(p => p - PRICE)
  }

  const copyAll = () => {
    const text = questions.map((q, i) =>
      `Q${i+1}. ${q.question}\n💡 ${q.tip}`
    ).join('\n\n')
    navigator.clipboard.writeText(text).then(() => alert('복사됐어요!'))
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc',
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif" }}>

      {/* NAV */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', height: '56px',
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: '10px',
        position: 'sticky', top: `${BANNER_HEIGHT}px`, zIndex: 50 }}>
        <button onClick={() => router.back()}
          style={{ width: '32px', height: '32px', border: 'none', background: '#f2f4f6',
            borderRadius: '8px', cursor: 'pointer', fontSize: '16px',
            display: 'flex', alignItems: 'center', justifyContent: 'center' }}>←</button>
        <span style={{ fontSize: '16px', fontWeight: 800, color: '#191f28', flex: 1 }}>
          🎤 AI 면접 질문
        </span>
        {user && (
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#8b5cf6',
            background: '#f5f3ff', padding: '4px 10px', borderRadius: '8px',
            border: '1px solid #ddd6fe' }}>
            {myPoints.toLocaleString()}P
          </div>
        )}
      </nav>

      <div style={{ padding: '16px 14px 60px' }}>

        {questions.length === 0 ? (
          <>
            {/* 헤더 */}
            <div style={{ background: 'linear-gradient(135deg, #4c1d95, #6d28d9)',
              borderRadius: '16px', padding: '20px', marginBottom: '16px', color: '#fff' }}>
              <div style={{ fontSize: '20px', fontWeight: 900, marginBottom: '4px' }}>
                AI 예상 면접 질문 10선
              </div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.7 }}>
                자기소개서를 붙여넣으면 Claude AI가{'\n'}
                지원 학교 맞춤 예상 질문 10개를 생성해요.
              </div>
              <div style={{ marginTop: '10px', display: 'inline-flex', alignItems: 'center',
                background: 'rgba(255,255,255,0.15)', padding: '4px 12px',
                borderRadius: '99px', fontSize: '12px', fontWeight: 800 }}>
                1회 = {PRICE.toLocaleString()}P
              </div>
            </div>

            {/* 지원 학교 */}
            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#191f28',
                marginBottom: '6px' }}>지원 학교 (선택)</div>
              <input value={school} onChange={e => setSchool(e.target.value)}
                placeholder="예: 한국과학영재학교, 경기과학고..."
                style={{ width: '100%', boxSizing: 'border-box', height: '46px',
                  borderRadius: '10px', padding: '0 14px', border: '1.5px solid #e5e8eb',
                  fontSize: '14px', color: '#191f28', fontFamily: 'inherit',
                  outline: 'none', background: '#fff' }} />
            </div>

            {/* 자소서 */}
            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#191f28',
                marginBottom: '6px' }}>
                자기소개서 <span style={{ color: '#f04452' }}>*</span>
                <span style={{ fontSize: '11px', fontWeight: 400, color: '#8b95a1',
                  marginLeft: '6px' }}>({essay.length}자)</span>
              </div>
              <textarea value={essay} onChange={e => setEssay(e.target.value)}
                placeholder="자기소개서를 붙여넣어 주세요. (100자 이상)"
                rows={8}
                style={{ width: '100%', boxSizing: 'border-box', borderRadius: '10px',
                  padding: '12px 14px', border: '1.5px solid #e5e8eb',
                  fontSize: '14px', color: '#191f28', fontFamily: 'inherit',
                  outline: 'none', background: '#fff', resize: 'vertical', lineHeight: 1.7 }} />
            </div>

            {error && (
              <div style={{ marginBottom: '12px', padding: '12px 14px', borderRadius: '10px',
                background: '#fff1f2', border: '1px solid #fecaca',
                fontSize: '13px', color: '#dc2626', fontWeight: 600 }}>
                {error}
              </div>
            )}

            <button onClick={handleGenerate} disabled={loading}
              style={{ width: '100%', height: '52px', borderRadius: '14px', border: 'none',
                background: loading ? '#f2f4f6' : 'linear-gradient(135deg, #6d28d9, #8b5cf6)',
                color: loading ? '#8b95a1' : '#fff', fontSize: '15px', fontWeight: 800,
                cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
                boxShadow: loading ? 'none' : '0 4px 16px rgba(109,40,217,0.3)' }}>
              {loading ? '🤖 AI가 질문 생성 중...' : `🎤 질문 생성 (${PRICE.toLocaleString()}P)`}
            </button>

            <div style={{ marginTop: '10px', fontSize: '11px', color: '#8b95a1',
              textAlign: 'center' }}>
              생성 후 결과를 꼭 복사해 두세요 · 포인트는 생성 시 차감됩니다
            </div>
          </>
        ) : (
          <>
            {/* 성공 배너 */}
            <div style={{ background: '#f0fdf4', borderRadius: '12px',
              padding: '12px 14px', border: '1px solid #86efac', marginBottom: '16px',
              display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '20px' }}>✅</span>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#166534' }}>
                  질문 10개 생성 완료!
                </div>
                <div style={{ fontSize: '11px', color: '#8b95a1' }}>
                  잔여 포인트: {myPoints.toLocaleString()}P
                </div>
              </div>
            </div>

            {/* 질문 목록 */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px',
              marginBottom: '16px' }}>
              {questions.map((q, i) => (
                <div key={i} style={{ background: '#fff', borderRadius: '12px',
                  padding: '14px', border: '1px solid #e5e8eb' }}>
                  <div style={{ display: 'flex', gap: '10px', marginBottom: '8px' }}>
                    <div style={{ width: '24px', height: '24px', borderRadius: '6px',
                      background: '#6d28d9', color: '#fff', fontSize: '11px', fontWeight: 800,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0 }}>
                      {i + 1}
                    </div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#191f28',
                      lineHeight: 1.6 }}>
                      {q.question}
                    </div>
                  </div>
                  {q.tip && (
                    <div style={{ marginLeft: '34px', padding: '8px 10px',
                      borderRadius: '8px', background: '#fef3c7',
                      border: '1px solid #fde68a',
                      fontSize: '12px', color: '#92400e', lineHeight: 1.6 }}>
                      💡 {q.tip}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* 버튼 */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={copyAll}
                style={{ flex: 1, height: '46px', borderRadius: '10px',
                  border: '1px solid #e5e8eb', background: '#fff',
                  color: '#191f28', fontSize: '13px', fontWeight: 700,
                  cursor: 'pointer', fontFamily: 'inherit' }}>
                📋 전체 복사
              </button>
              <button onClick={() => { setQuestions([]); setEssay('') }}
                style={{ flex: 1, height: '46px', borderRadius: '10px', border: 'none',
                  background: '#6d28d9', color: '#fff', fontSize: '13px', fontWeight: 700,
                  cursor: 'pointer', fontFamily: 'inherit' }}>
                🔄 다시 생성
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
