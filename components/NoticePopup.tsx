'use client'
import React, { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

interface Notice {
  id: number
  title: string
  content: string
}

export default function NoticePopup() {
  const [notices, setNotices] = useState<Notice[]>([])
  const [current, setCurrent] = useState(0)
  const [closed, setClosed] = useState(false)

  useEffect(() => {
    const hidden = localStorage.getItem('notice_hidden_until')
    if (hidden && new Date(hidden) > new Date()) {
      setClosed(true)
      return
    }

    const fetch = async () => {
      const { data } = await supabase
        .from('notices')
        .select('id, title, content')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
      if (data && data.length > 0) setNotices(data)
    }
    fetch()
  }, [])

  const handleClose = () => setClosed(true)

  const handleHideToday = () => {
    const tomorrow = new Date()
    tomorrow.setHours(23, 59, 59, 999)
    localStorage.setItem('notice_hidden_until', tomorrow.toISOString())
    setClosed(true)
  }

  if (closed || notices.length === 0) return null

  const notice = notices[current]

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
      zIndex: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div style={{ background: '#fff', borderRadius: '20px', padding: '28px',
        width: '100%', maxWidth: '380px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>

        {/* 헤더 */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
          <span style={{ fontSize: '11px', fontWeight: 700, padding: '3px 8px',
            background: '#3182f6', color: '#fff', borderRadius: '99px', marginRight: '8px' }}>
            공지
          </span>
          <span style={{ fontSize: '15px', fontWeight: 800, color: '#191f28', flex: 1 }}>
            {notice.title}
          </span>
          {notices.length > 1 && (
            <span style={{ fontSize: '11px', color: '#8b95a1' }}>
              {current + 1}/{notices.length}
            </span>
          )}
        </div>

        {/* 내용 */}
        <div style={{ fontSize: '13px', color: '#4e5968', lineHeight: 1.8,
          whiteSpace: 'pre-wrap', marginBottom: '20px',
          padding: '14px', background: '#f8f9fa', borderRadius: '10px' }}>
          {notice.content}
        </div>

        {/* 버튼 */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={handleHideToday}
            style={{ flex: 1, height: '42px', background: '#f2f4f6', color: '#8b95a1',
              border: 'none', borderRadius: '10px', fontSize: '12px', fontWeight: 600,
              cursor: 'pointer', fontFamily: 'inherit' }}>
            오늘 안 보기
          </button>
          {notices.length > 1 && current < notices.length - 1 && (
            <button onClick={() => setCurrent(c => c + 1)}
              style={{ flex: 1, height: '42px', background: '#f2f4f6', color: '#4e5968',
                border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: 600,
                cursor: 'pointer', fontFamily: 'inherit' }}>
              다음 공지
            </button>
          )}
          <button onClick={handleClose}
            style={{ flex: 1, height: '42px', background: '#3182f6', color: '#fff',
              border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: 700,
              cursor: 'pointer', fontFamily: 'inherit' }}>
            확인
          </button>
        </div>
      </div>
    </div>
  )
}
