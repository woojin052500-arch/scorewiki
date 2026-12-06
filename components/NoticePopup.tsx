'use client'
import React, { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { P, R, SHADOW } from '@/lib/theme'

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
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(17,24,39,0.46)',
      zIndex: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
    }}>
      <div style={{
        background: P.surface, borderRadius: '18px', padding: '24px',
        width: '100%', maxWidth: '372px', boxShadow: SHADOW.pop,
      }}>

        {/* 헤더 */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '14px' }}>
          <span style={{
            fontSize: '9.5px', fontWeight: 700, letterSpacing: '0.08em',
            padding: '3px 7px', background: P.ink, color: '#fff',
            borderRadius: '5px', marginTop: '2px', flexShrink: 0,
          }}>
            공지
          </span>
          <span style={{
            fontSize: '14px', fontWeight: 700, color: P.ink, flex: 1,
            lineHeight: 1.45, letterSpacing: '-0.2px',
          }}>
            {notice.title}
          </span>
          {notices.length > 1 && (
            <span style={{
              fontSize: '11px', color: P.mute, flexShrink: 0, marginTop: '3px',
              fontVariantNumeric: 'tabular-nums',
            }}>
              {current + 1}/{notices.length}
            </span>
          )}
        </div>

        {/* 내용 */}
        <div style={{
          fontSize: '12.5px', color: P.body, lineHeight: 1.8,
          whiteSpace: 'pre-wrap', marginBottom: '18px',
          padding: '14px', background: P.fill, borderRadius: R.md,
        }}>
          {notice.content}
        </div>

        {/* 버튼 */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={handleHideToday}
            style={{
              flex: 1, height: '42px', background: P.surface, color: P.sub,
              border: `1px solid ${P.line}`, borderRadius: R.md, fontSize: '12px', fontWeight: 600,
              cursor: 'pointer', fontFamily: 'inherit',
            }}>
            오늘 안 보기
          </button>
          {notices.length > 1 && current < notices.length - 1 && (
            <button onClick={() => setCurrent(c => c + 1)}
              style={{
                flex: 1, height: '42px', background: P.surface, color: P.body,
                border: `1px solid ${P.line}`, borderRadius: R.md, fontSize: '12px', fontWeight: 600,
                cursor: 'pointer', fontFamily: 'inherit',
              }}>
              다음 공지
            </button>
          )}
          <button onClick={handleClose}
            style={{
              flex: 1, height: '42px', background: P.ink, color: '#fff',
              border: 'none', borderRadius: R.md, fontSize: '12.5px', fontWeight: 700,
              cursor: 'pointer', fontFamily: 'inherit',
            }}>
            확인
          </button>
        </div>
      </div>
    </div>
  )
}
