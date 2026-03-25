'use client'
import React, { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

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
    <div style={{ background: '#fff', borderRadius: '16px', padding: '16px',
      marginBottom: '16px', border: '1px solid #e5e8eb' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
        <span style={{ fontSize: '13px', fontWeight: 700, color: '#191f28' }}>📅 입시 D-day</span>
        {user && (
          <button onClick={() => setAdding(v => !v)}
            style={{ height: '26px', padding: '0 10px', border: '1px solid #e5e8eb',
              background: 'transparent', borderRadius: '6px', fontSize: '11px',
              color: '#8b95a1', cursor: 'pointer', fontFamily: 'inherit' }}>
            {adding ? '취소' : '+ 추가'}
          </button>
        )}
      </div>

      {adding && (
        <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', flexWrap: 'wrap' }}>
          <input value={title} onChange={e => setTitle(e.target.value)}
            placeholder="예) 한성과학고 면접"
            style={{ flex: 1, minWidth: '120px', height: '34px', padding: '0 10px',
              border: '1.5px solid #e5e8eb', borderRadius: '8px', fontSize: '12px',
              outline: 'none', fontFamily: 'inherit', background: '#f2f4f6' }} />
          <input type="date" value={date} onChange={e => setDate(e.target.value)}
            style={{ height: '34px', padding: '0 8px', border: '1.5px solid #e5e8eb',
              borderRadius: '8px', fontSize: '12px', outline: 'none', fontFamily: 'inherit',
              background: '#f2f4f6' }} />
          <button onClick={handleAdd}
            style={{ height: '34px', padding: '0 12px', background: '#3182f6', color: '#fff',
              border: 'none', borderRadius: '8px', fontSize: '12px', fontWeight: 600,
              cursor: 'pointer', fontFamily: 'inherit' }}>등록</button>
        </div>
      )}

      {ddays.length === 0 ? (
        <div style={{ fontSize: '12px', color: '#8b95a1', textAlign: 'center', padding: '8px' }}>
          D-day를 등록해보세요!
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {ddays.map(d => {
            const diff = getDiff(d.target_date)
            const isToday = diff === 0
            const isPast = diff < 0
            return (
              <div key={d.id} style={{ display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', padding: '8px 10px',
                background: isToday ? '#ebf3fe' : '#f8f9fa', borderRadius: '8px' }}>
                <span style={{ fontSize: '12px', color: '#191f28', fontWeight: 500 }}>{d.title}</span>
                <span style={{ fontSize: '12px', fontWeight: 800,
                  color: isToday ? '#3182f6' : isPast ? '#8b95a1' : '#f04452' }}>
                  {isToday ? 'D-Day!' : isPast ? `+${Math.abs(diff)}` : `D-${diff}`}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}