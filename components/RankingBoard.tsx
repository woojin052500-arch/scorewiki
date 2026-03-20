'use client'
import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'

interface RankItem {
  school_name: string
  post_count: number
}

interface Props {
  onPostClick: () => void
}

const MEDAL = [
  { bg: 'linear-gradient(135deg, #FFD700, #FFA500)', color: '#7A4F00', label: '🥇' },
  { bg: 'linear-gradient(135deg, #C0C0C0, #A0A0A0)', color: '#4A4A4A', label: '🥈' },
  { bg: 'linear-gradient(135deg, #CD7F32, #A0522D)', color: '#fff', label: '🥉' },
]

function CountUp({ target }: { target: number }) {
  const [count, setCount] = useState(0)
  const ref = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (target === 0) return
    let current = 0
    const step = Math.ceil(target / 30)
    ref.current = setInterval(() => {
      current += step
      if (current >= target) { setCount(target); clearInterval(ref.current!) }
      else setCount(current)
    }, 30)
    return () => clearInterval(ref.current!)
  }, [target])

  return <span>{count}</span>
}

export default function RankingBoard({ onPostClick }: Props) {
  const [ranking, setRanking] = useState<RankItem[]>([])
  const [loading, setLoading] = useState(true)
  const [updated, setUpdated] = useState('')

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.rpc('get_school_ranking')
      if (data) setRanking(data)
      setLoading(false)
      const now = new Date()
      setUpdated(`${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')} 업데이트`)
    }
    load()
    const interval = setInterval(load, 60000)
    return () => clearInterval(interval)
  }, [])

  const top3 = ranking.slice(0, 3)
  const rest = ranking.slice(3)

  return (
    <div style={{
      background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
      borderRadius: '20px',
      padding: '24px',
      marginBottom: '20px',
      color: '#fff',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* 배경 장식 */}
      <div style={{
        position: 'absolute', top: '-40px', right: '-40px',
        width: '200px', height: '200px', borderRadius: '50%',
        background: 'rgba(49,130,246,0.15)', pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute', bottom: '-60px', left: '-30px',
        width: '160px', height: '160px', borderRadius: '50%',
        background: 'rgba(139,92,246,0.1)', pointerEvents: 'none'
      }} />

      {/* 헤더 */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '18px' }}>🏆</span>
            <span style={{ fontSize: '16px', fontWeight: 800, letterSpacing: '-0.5px' }}>
              실시간 학교 대항전
            </span>
            <span style={{
              background: 'rgba(49,130,246,0.3)', color: '#93c5fd',
              fontSize: '10px', fontWeight: 700, padding: '2px 8px',
              borderRadius: '99px', border: '1px solid rgba(49,130,246,0.4)'
            }}>LIVE</span>
          </div>
          <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '3px' }}>
            {updated || '로딩 중...'}
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {[1,2,3].map(i => (
            <div key={i} style={{ height: '52px', background: 'rgba(255,255,255,0.05)',
              borderRadius: '12px' }} />
          ))}
        </div>
      ) : ranking.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '20px', color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>
          아직 등록된 족보가 없어요
        </div>
      ) : (
        <>
          {/* TOP 3 */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
            {top3.map((item, i) => (
              <div key={item.school_name} style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                background: 'rgba(255,255,255,0.07)',
                borderRadius: '14px', padding: '12px 14px',
                border: i === 0 ? '1px solid rgba(255,215,0,0.3)' : '1px solid rgba(255,255,255,0.05)',
                transition: 'all .2s',
              }}>
                {/* 메달 */}
                <div style={{
                  width: '36px', height: '36px', borderRadius: '10px',
                  background: MEDAL[i].bg, display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: '18px', flexShrink: 0,
                  boxShadow: i === 0 ? '0 4px 15px rgba(255,215,0,0.4)' : 'none'
                }}>
                  {MEDAL[i].label}
                </div>

                {/* 학교명 */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 700,
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.school_name}
                  </div>
                  {i === 0 && (
                    <div style={{ fontSize: '10px', color: '#FCD34D', marginTop: '2px' }}>
                      👑 현재 1위
                    </div>
                  )}
                </div>

                {/* 게시글 수 */}
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: '18px', fontWeight: 800,
                    color: i === 0 ? '#FCD34D' : '#fff' }}>
                    <CountUp target={Number(item.post_count)} />
                  </div>
                  <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)' }}>개의 족보</div>
                </div>
              </div>
            ))}
          </div>

          {/* 4~10위 */}
          {rest.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '16px' }}>
              {rest.map((item, i) => (
                <div key={item.school_name} style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '8px 10px', borderRadius: '10px',
                  background: 'rgba(255,255,255,0.03)',
                }}>
                  <span style={{ width: '20px', textAlign: 'center',
                    fontSize: '12px', color: 'rgba(255,255,255,0.4)', fontWeight: 700 }}>
                    {i + 4}
                  </span>
                  <span style={{ flex: 1, fontSize: '12px', color: 'rgba(255,255,255,0.7)',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.school_name}
                  </span>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'rgba(255,255,255,0.6)' }}>
                    {item.post_count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* CTA 버튼 */}
      <button onClick={onPostClick} style={{
        width: '100%', height: '46px',
        background: 'linear-gradient(135deg, #3182f6, #8b5cf6)',
        border: 'none', borderRadius: '12px',
        color: '#fff', fontSize: '13px', fontWeight: 700,
        cursor: 'pointer', fontFamily: 'inherit',
        boxShadow: '0 4px 20px rgba(49,130,246,0.4)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
      }}>
        🚀 우리 학교 족보 올리고 순위 올리기
      </button>
    </div>
  )
}