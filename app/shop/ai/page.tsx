'use client'
import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'

const BANNER_HEIGHT = 80

const CONFIG: Record<string, {
  emoji: string; title: string; price: number;
  inputLabel: string; inputLabel2?: string;
  placeholder: string; placeholder2?: string;
  minLen: number; buttonLabel: string;
  resultLabel: string;
}> = {
  interview: {
    emoji: '🎤', title: 'AI 예상 면접 질문', price: 1000,
    inputLabel: '지원 학교 (선택)', inputLabel2: '자기소개서 *',
    placeholder: '예: 한국과학영재학교',
    placeholder2: '자기소개서를 붙여넣어 주세요. (100자 이상)',
    minLen: 100, buttonLabel: '질문 생성하기', resultLabel: '예상 면접 질문 10선',
  },
  essay_check: {
    emoji: '✍️', title: 'AI 자소서 첨삭', price: 1500,
    inputLabel: '자기소개서 *',
    placeholder: '첨삭받을 자소서를 붙여넣어 주세요. (100자 이상)',
    minLen: 100, buttonLabel: '첨삭 시작', resultLabel: 'AI 첨삭 결과',
  },
  study_plan: {
    emoji: '📅', title: 'AI 학습 플랜', price: 800,
    inputLabel: '시험까지 남은 기간 & 과목별 현재 수준 *',
    placeholder: '예: 시험 D-60, 수학 중상, 영어 중, 과학 하\n취약 단원: 수학 확통, 과학 화학',
    minLen: 20, buttonLabel: '플랜 생성하기', resultLabel: 'AI 맞춤 학습 플랜',
  },
  report: {
    emoji: '📊', title: '합격생 자소서 분석', price: 500,
    inputLabel: '내 자기소개서 *',
    placeholder: '내 자소서를 붙여넣으면 합격생 패턴과 비교 분석해드려요. (50자 이상)',
    minLen: 50, buttonLabel: '분석 시작', resultLabel: '합격생 패턴 비교 리포트',
  },
  wrongnote: {
    emoji: '🔍', title: '오답노트 AI 분석', price: 1200,
    inputLabel: '틀린 문제 목록 *',
    placeholder: '예:\n수학: 확률 조건부확률, 수열 점화식\n영어: 빈칸추론 3문제, 순서배열\n과학: 화학반응식, 전기회로',
    minLen: 20, buttonLabel: '취약점 분석하기', resultLabel: '취약점 분석 & 학습 전략',
  },
}

function AIPageInner() {
  const router = useRouter()
  const params = useSearchParams()
  const type = params.get('type') ?? 'interview'
  const itemId = params.get('id') ?? 'ai_interview'
  const price = Number(params.get('price') ?? 1000)

  const cfg = CONFIG[type] ?? CONFIG.interview

  const [user, setUser] = useState<any>(null)
  const [myPoints, setMyPoints] = useState(0)
  const [input1, setInput1] = useState('')
  const [input2, setInput2] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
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

  // 타입 바뀌면 초기화
  useEffect(() => { setInput1(''); setInput2(''); setResult(null); setError('') }, [type])

  const mainInput = cfg.inputLabel2 ? input2 : input1

  const handleSubmit = async () => {
    setError('')
    if (mainInput.trim().length < cfg.minLen) {
      setError(`${cfg.minLen}자 이상 입력해주세요.`); return
    }
    if (myPoints < price) {
      setError(`포인트 부족 (보유 ${myPoints}P / 필요 ${price}P)`); return
    }
    if (!confirm(`${price}P를 사용할까요?`)) return

    setLoading(true); setResult(null)

    const res = await fetch('/api/shop/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: user.id,
        type,
        itemId,
        price,
        input: mainInput,
        extra: input1, // school or extra info
      }),
    })

    setLoading(false)

    if (!res.ok) {
      const e = await res.json()
      setError(e.message ?? '오류가 발생했어요.'); return
    }

    const data = await res.json()
    setResult(data.result)
    setMyPoints(p => p - price)
  }

  const copyResult = () => {
    const text = typeof result === 'string'
      ? result
      : Array.isArray(result)
        ? result.map((q: any, i: number) => `Q${i+1}. ${q.question}\n💡 ${q.tip}`).join('\n\n')
        : JSON.stringify(result, null, 2)
    navigator.clipboard.writeText(text).then(() => alert('복사됐어요!'))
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
          {cfg.emoji} {cfg.title}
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

        {!result ? (
          <>
            {/* 헤더 */}
            <div style={{ background: 'linear-gradient(135deg, #4c1d95, #6d28d9)',
              borderRadius: '16px', padding: '20px', marginBottom: '16px', color: '#fff' }}>
              <div style={{ fontSize: '20px', fontWeight: 900, marginBottom: '4px' }}>
                {cfg.emoji} {cfg.title}
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center',
                background: 'rgba(255,255,255,0.15)', padding: '4px 12px',
                borderRadius: '99px', fontSize: '12px', fontWeight: 800, marginTop: '8px' }}>
                1회 = {price.toLocaleString()}P
              </div>
            </div>

            {/* 첫 번째 입력 (선택/보조) */}
            {cfg.inputLabel2 && (
              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#191f28',
                  marginBottom: '6px' }}>{cfg.inputLabel}</div>
                <input value={input1} onChange={e => setInput1(e.target.value)}
                  placeholder={cfg.placeholder}
                  style={{ width: '100%', boxSizing: 'border-box', height: '46px',
                    borderRadius: '10px', padding: '0 14px', border: '1.5px solid #e5e8eb',
                    fontSize: '14px', color: '#191f28', fontFamily: 'inherit',
                    outline: 'none', background: '#fff' }} />
              </div>
            )}

            {/* 메인 입력 */}
            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#191f28',
                marginBottom: '6px' }}>
                {cfg.inputLabel2 ?? cfg.inputLabel}
                <span style={{ fontSize: '11px', fontWeight: 400, color: '#8b95a1',
                  marginLeft: '6px' }}>({mainInput.length}자)</span>
              </div>
              <textarea
                value={cfg.inputLabel2 ? input2 : input1}
                onChange={e => cfg.inputLabel2 ? setInput2(e.target.value) : setInput1(e.target.value)}
                placeholder={cfg.placeholder2 ?? cfg.placeholder}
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

            <button onClick={handleSubmit} disabled={loading}
              style={{ width: '100%', height: '52px', borderRadius: '14px', border: 'none',
                background: loading ? '#f2f4f6' : 'linear-gradient(135deg, #6d28d9, #8b5cf6)',
                color: loading ? '#8b95a1' : '#fff', fontSize: '15px', fontWeight: 800,
                cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
                boxShadow: loading ? 'none' : '0 4px 16px rgba(109,40,217,0.3)' }}>
              {loading ? `🤖 AI 분석 중...` : `${cfg.emoji} ${cfg.buttonLabel} (${price.toLocaleString()}P)`}
            </button>

            <div style={{ marginTop: '10px', fontSize: '11px', color: '#8b95a1',
              textAlign: 'center' }}>
              결과를 꼭 복사해 두세요 · 포인트는 생성 시 차감됩니다
            </div>
          </>
        ) : (
          <>
            {/* 성공 */}
            <div style={{ background: '#f0fdf4', borderRadius: '12px',
              padding: '12px 14px', border: '1px solid #86efac', marginBottom: '14px',
              display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '20px' }}>✅</span>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#166534' }}>
                  {cfg.resultLabel} 완료!
                </div>
                <div style={{ fontSize: '11px', color: '#8b95a1' }}>
                  잔여 포인트: {myPoints.toLocaleString()}P
                </div>
              </div>
            </div>

            {/* 결과 렌더링 */}
            <div style={{ background: '#fff', borderRadius: '14px', padding: '16px',
              border: '1px solid #e5e8eb', marginBottom: '14px' }}>
              <div style={{ fontSize: '13px', fontWeight: 800, color: '#191f28',
                marginBottom: '12px' }}>{cfg.resultLabel}</div>

              {/* 면접 질문: 배열 형태 */}
              {Array.isArray(result) ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {result.map((q: any, i: number) => (
                    <div key={i} style={{ background: '#f8fafc', borderRadius: '10px',
                      padding: '12px' }}>
                      <div style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
                        <div style={{ width: '22px', height: '22px', borderRadius: '6px',
                          background: '#6d28d9', color: '#fff', fontSize: '11px', fontWeight: 800,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          flexShrink: 0 }}>{i+1}</div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: '#191f28',
                          lineHeight: 1.6 }}>{q.question}</div>
                      </div>
                      {q.tip && (
                        <div style={{ marginLeft: '30px', padding: '6px 10px', borderRadius: '8px',
                          background: '#fef3c7', border: '1px solid #fde68a',
                          fontSize: '12px', color: '#92400e', lineHeight: 1.6 }}>
                          💡 {q.tip}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                // 텍스트 형태 (첨삭, 플랜, 분석 등)
                <div style={{ fontSize: '13px', color: '#191f28', lineHeight: 1.9,
                  whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {typeof result === 'string' ? result : JSON.stringify(result, null, 2)}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={copyResult}
                style={{ flex: 1, height: '46px', borderRadius: '10px',
                  border: '1px solid #e5e8eb', background: '#fff',
                  color: '#191f28', fontSize: '13px', fontWeight: 700,
                  cursor: 'pointer', fontFamily: 'inherit' }}>
                📋 전체 복사
              </button>
              <button onClick={() => { setResult(null); setInput1(''); setInput2('') }}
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

export default function AIPage() {
  return (
    <Suspense fallback={<div style={{ padding: '40px', textAlign: 'center', color: '#8b95a1' }}>
      로딩 중...
    </div>}>
      <AIPageInner />
    </Suspense>
  )
}
