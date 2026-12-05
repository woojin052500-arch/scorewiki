'use client'
import React, { useEffect, useState } from 'react'
import { CalendarDays, Plus } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { P, R } from '@/lib/theme'

interface Dday {
  id: number
  user_id: string
  title: string
  target_date: string
  is_public: boolean
}

interface Props {
  user: any
}

export default function DdayWidget({ user }: Props) {
  const [ddays, setDdays] = useState<Dday[]>([])
  const [adding, setAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')

  useEffect(() => {
    fetchDdays()
  }, [user])

  const fetchDdays = async () => {
    const { data: publicDdays } = await supabase
      .from('ddays')
      .select('*')
      .eq('is_public', true)
      .order('target_date', { ascending: true })
      .limit(5)
    if (publicDdays) setDdays(publicDdays)
  }

  const handleAdd = async () => {
    if (!title.trim() || !date) return
    await supabase.from('ddays').insert({
      user_id: user.id, title: title.trim(),
      target_date: date, is_public: true
    })
    setTitle(''); setDate(''); setAdding(false)
    fetchDdays()
  }

  const getDiff = (targetDate: string) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const target = new Date(targetDate)
    const diff = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return diff
  }

  if (ddays.length === 0 && !user) return null

  return (
    <section style={{
      background: P.surface, borderRadius: R.xl, padding: '20px',
      marginBottom: '16px', border: `1px solid ${P.line}`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
        <span style={{
          display: 'flex', alignItems: 'center', gap: '7px',
          fontSize: '13.5px', fontWeight: 700, color: P.ink, letterSpacing: '-0.2px',
        }}>
          <CalendarDays size={15} strokeWidth={1.7} />
          입시 D-day
        </span>
        {user && (
          <button onClick={() => setAdding(v => !v)}
            style={{
              display: 'flex', alignItems: 'center', gap: '3px',
              height: '26px', padding: '0 9px', border: `1px solid ${P.line}`,
              background: 'transparent', borderRadius: '7px', fontSize: '11px',
              color: P.sub, cursor: 'pointer', fontFamily: 'inherit',
            }}>
            {adding ? '취소' : <><Plus size={11} strokeWidth={2} />추가</>}
          </button>
        )}
      </div>

      {adding && (
        <div style={{ display: 'flex', gap: '6px', marginBottom: '14px', flexWrap: 'wrap' }}>
          <input value={title} onChange={e => setTitle(e.target.value)}
            placeholder="예) 한성과학고 면접"
            style={{
              flex: 1, minWidth: '120px', height: '34px', padding: '0 10px',
              border: `1px solid ${P.line}`, borderRadius: '8px', fontSize: '12px',
              outline: 'none', fontFamily: 'inherit', background: P.fill, color: P.ink,
            }} />
          <input type="date" value={date} onChange={e => setDate(e.target.value)}
            style={{
              height: '34px', padding: '0 8px', border: `1px solid ${P.line}`,
              borderRadius: '8px', fontSize: '12px', outline: 'none', fontFamily: 'inherit',
              background: P.fill, color: P.ink,
            }} />
          <button onClick={handleAdd}
            style={{
              height: '34px', padding: '0 13px', background: P.ink, color: '#fff',
              border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 600,
              cursor: 'pointer', fontFamily: 'inherit',
            }}>등록</button>
        </div>
      )}

      {ddays.length === 0 ? (
        <div style={{ fontSize: '12px', color: P.mute, padding: '6px 0' }}>
          등록된 D-day가 없어요.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {ddays.map((d, i) => {
            const diff = getDiff(d.target_date)
            const isToday = diff === 0
            const isPast = diff < 0
            return (
              <div key={d.id} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                gap: '12px', padding: '11px 0',
                borderTop: i === 0 ? 'none' : `1px solid ${P.hairline}`,
              }}>
                <span style={{
                  fontSize: '12.5px', color: isPast ? P.mute : P.body, fontWeight: 500,
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                }}>
                  {d.title}
                </span>
                <span style={{
                  fontSize: '12px', fontWeight: 700, flexShrink: 0,
                  fontVariantNumeric: 'tabular-nums',
                  color: isToday ? P.ink : isPast ? P.faint : P.sub,
                }}>
                  {isToday ? 'D-DAY' : isPast ? `${Math.abs(diff)}일 지남` : `D-${diff}`}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
