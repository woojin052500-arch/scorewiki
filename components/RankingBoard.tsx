'use client'
import { useEffect, useState, useRef } from 'react'
import { supabase } from '@/lib/supabase'
import { P, R } from '@/lib/theme'

interface RankItem {
  school_name: string
  post_count: number
}

interface Props {
  onPostClick: () => void
}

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
  const max = Math.max(1, ...ranking.map(r => Number(r.post_count) || 0))

  return (
    <section style={{
      background: P.surface,
      border: `1px solid ${P.line}`,
      borderRadius: R.xl,
      padding: '20px',
      marginBottom: '16px',
    }}>
      {/* 헤더 */}
      <div style={{
        display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
        gap: '10px', marginBottom: '18px',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '14px', fontWeight: 700, color: P.ink, letterSpacing: '-0.3px' }}>
              실시간 학교 대항전
            </span>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '4px',
              fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.04em',
              color: P.sub, border: `1px solid ${P.line}`, borderRadius: '99px',
              padding: '1px 6px',
            }}>
              <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: P.ink }} />
              LIVE
            </span>
          </div>
        </div>
        <span style={{
          fontSize: '10.5px', color: P.mute, flexShrink: 0,
          fontVariantNumeric: 'tabular-nums',
        }}>
          {updated || '불러오는 중'}
        </span>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {[1, 2, 3].map(i => (
            <div key={i} style={{ height: '16px', background: P.fill, borderRadius: '99px' }} />
          ))}
        </div>
      ) : ranking.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '20px 0', color: P.mute, fontSize: '12px' }}>
          아직 등록된 족보가 없어요
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: rest.length ? '18px' : 0 }}>
            {top3.map((item, i) => {
              const count = Number(item.post_count) || 0
              return (
                <div key={item.school_name}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '6px' }}>
                    <span style={{
                      fontSize: '11px', fontWeight: 700, color: i === 0 ? P.ink : P.mute,
                      width: '16px', flexShrink: 0,
                      fontVariantNumeric: 'tabular-nums',
                    }}>
                      0{i + 1}
                    </span>
                    <span style={{
                      flex: 1, minWidth: 0, fontSize: '13px',
                      fontWeight: i === 0 ? 700 : 600,
                      color: i === 0 ? P.ink : P.body,
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                      {item.school_name}
                    </span>
                    <span style={{
                      fontSize: '12px', fontWeight: 700, color: i === 0 ? P.ink : P.sub,
                      flexShrink: 0, fontVariantNumeric: 'tabular-nums',
                    }}>
                      <CountUp target={count} />
                      <span style={{ fontSize: '10px', fontWeight: 600, color: P.mute, marginLeft: '2px' }}>개</span>
                    </span>
                  </div>
                  <div style={{ height: '3px', background: P.fill, borderRadius: '99px', overflow: 'hidden', marginLeft: '26px' }}>
                    <div style={{
                      height: '100%', width: `${Math.max(4, (count / max) * 100)}%`,
                      background: i === 0 ? P.ink : P.faint, borderRadius: '99px',
                    }} />
                  </div>
                </div>
              )
            })}
          </div>

          {rest.length > 0 && (
            <div style={{
              borderTop: `1px solid ${P.hairline}`,
              paddingTop: '10px', marginBottom: '18px',
              display: 'flex', flexDirection: 'column',
            }}>
              {rest.map((item, i) => (
                <div key={item.school_name} style={{
                  display: 'flex', alignItems: 'center', gap: '10px', padding: '5px 0',
                }}>
                  <span style={{
                    width: '16px', textAlign: 'left', fontSize: '11px', color: P.mute,
                    fontVariantNumeric: 'tabular-nums', flexShrink: 0,
                  }}>
                    {i + 4}
                  </span>
                  <span style={{
                    flex: 1, fontSize: '12px', color: P.sub,
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {item.school_name}
                  </span>
                  <span style={{
                    fontSize: '11.5px', fontWeight: 600, color: P.mute,
                    fontVariantNumeric: 'tabular-nums',
                  }}>
                    {item.post_count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <button onClick={onPostClick} style={{
        width: '100%', height: '42px',
        background: P.ink, border: 'none', borderRadius: R.md,
        color: '#fff', fontSize: '12.5px', fontWeight: 700,
        cursor: 'pointer', fontFamily: 'inherit',
        marginTop: ranking.length === 0 ? '16px' : 0,
      }}>
        우리 학교 족보 올리고 순위 올리기
      </button>
    </section>
  )
}
