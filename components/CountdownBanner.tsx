'use client'
import { useEffect, useState } from 'react'

// ← 마감일 변경: 2026년 5월 31일
const DEADLINE = new Date(2026, 4, 31, 23, 59, 59)

export default function CountdownBanner() {
  const [timeLeft, setTimeLeft] = useState('')
  const [urgent, setUrgent] = useState(false)

  useEffect(() => {
    const calc = () => {
      const now = new Date()
      const diff = DEADLINE.getTime() - now.getTime()
      if (diff <= 0) { setTimeLeft('마감됨'); return }
      const days  = Math.floor(diff / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const mins  = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const secs  = Math.floor((diff % (1000 * 60)) / 1000)
      setUrgent(diff < 1000 * 60 * 60 * 24 * 3) // 3일 미만이면 urgent
      if (days > 0) {
        setTimeLeft(`${days}일 ${String(hours).padStart(2,'0')}:${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`)
      } else {
        setTimeLeft(`${String(hours).padStart(2,'0')}:${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`)
      }
    }
    calc()
    const interval = setInterval(calc, 1000)
    return () => clearInterval(interval)
  }, [])

  if (!timeLeft || timeLeft === '마감됨') return null

  return (
    <>
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999,
        height: '36px', display: 'flex', alignItems: 'center',
        justifyContent: 'center', gap: '10px', overflow: 'hidden',
        background: urgent ? '#fff1f2' : '#eff6ff',
        borderBottom: `1px solid ${urgent ? '#fecaca' : '#bfdbfe'}`,
        fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif",
      }}>
        <span style={{ fontSize: '12px', fontWeight: 600,
          color: urgent ? '#dc2626' : '#2563eb' }}>
          신규 가입 3배 보너스 혜택 마감까지
        </span>
        <span style={{
          fontSize: '14px', fontWeight: 900, letterSpacing: '0.05em',
          color: urgent ? '#dc2626' : '#1d4ed8',
          fontVariantNumeric: 'tabular-nums',
        }}>
          {timeLeft}
        </span>
        {urgent && (
          <span style={{ fontSize: '11px', fontWeight: 700,
            background: '#fee2e2', color: '#dc2626',
            padding: '1px 7px', borderRadius: '99px',
            border: '1px solid #fecaca' }}>
            마감 임박!
          </span>
        )}
      </div>
      <div style={{ height: '36px' }} />
    </>
  )
}
