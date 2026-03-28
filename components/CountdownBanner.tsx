'use client'
import { useEffect, useState } from 'react'

// 마감 시간 여기서 설정 (년, 월-1, 일, 시, 분, 초)
const DEADLINE = new Date(2026, 3, 30, 23, 59, 59) // 4월 30일 23:59:59

export default function CountdownBanner() {
  const [timeLeft, setTimeLeft] = useState('')
  const [urgent, setUrgent] = useState(false)

  useEffect(() => {
    const calc = () => {
      const now = new Date()
      const diff = DEADLINE.getTime() - now.getTime()
      if (diff <= 0) { setTimeLeft('마감됨'); return }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24))
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const secs = Math.floor((diff % (1000 * 60)) / 1000)

      setUrgent(diff < 1000 * 60 * 60 * 24) // 24시간 미만이면 긴박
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
    <div style={{
      background: urgent
        ? 'linear-gradient(90deg, #7f1d1d, #991b1b, #7f1d1d)'
        : 'linear-gradient(90deg, #1e3a5f, #1e40af, #1e3a5f)',
      borderBottom: `1px solid ${urgent ? 'rgba(252,165,165,0.3)' : 'rgba(147,197,253,0.3)'}`,
      height: '36px', display: 'flex', alignItems: 'center',
      justifyContent: 'center', gap: '10px',
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif",
      position: 'relative', overflow: 'hidden',
    }}>
      {/* 반짝임 */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.05) 50%, transparent 100%)',
        backgroundSize: '200% 100%',
        animation: 'shimmer 2.5s linear infinite',
      }} />

      {urgent && (
        <span style={{ fontSize: '13px', animation: 'pulse 1s infinite' }}>🔥</span>
      )}

      <span style={{ fontSize: '12px', fontWeight: 600,
        color: urgent ? 'rgba(252,165,165,0.9)' : 'rgba(147,197,253,0.9)' }}>
        신규 가입 3배 보너스 혜택 마감까지
      </span>

      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
        <span style={{
          fontSize: '14px', fontWeight: 900, letterSpacing: '0.05em',
          color: urgent ? '#fca5a5' : '#93c5fd',
          textShadow: urgent
            ? '0 0 10px rgba(252,165,165,0.6)'
            : '0 0 10px rgba(147,197,253,0.6)',
          fontVariantNumeric: 'tabular-nums',
        }}>
          {timeLeft}
        </span>
      </div>

      {urgent && (
        <span style={{ fontSize: '11px', fontWeight: 700,
          background: 'rgba(239,68,68,0.3)', color: '#fca5a5',
          padding: '1px 7px', borderRadius: '99px',
          border: '1px solid rgba(252,165,165,0.3)' }}>
          마감 임박!
        </span>
      )}

      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  )
}