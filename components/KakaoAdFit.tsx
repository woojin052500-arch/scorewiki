'use client'
import { useEffect, useRef } from 'react'

interface Props {
  adUnitId: string
  width: number
  height: number
  style?: React.CSSProperties
}

export default function KakaoAdFit({ adUnitId, width, height, style }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const insRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // 이전 광고 인스턴스 정리
    if (insRef.current) {
      insRef.current.remove()
      insRef.current = null
    }

    // ins 태그 생성
    const ins = document.createElement('ins')
    ins.className = 'kakao_ad_area'
    ins.setAttribute('data-ad-unit', adUnitId)
    ins.setAttribute('data-ad-width', String(width))
    ins.setAttribute('data-ad-height', String(height))
    containerRef.current.appendChild(ins)
    insRef.current = ins

    // adfit.run()을 폴링으로 기다림 (최대 5초)
    const w = window as any
    let attempts = 0
    const maxAttempts = 50 // 100ms × 50 = 5초

    const interval = setInterval(() => {
      attempts++
      if (w.adfit && typeof w.adfit.run === 'function') {
        clearInterval(interval)
        try { w.adfit.run() } catch (_) {}
      } else if (attempts >= maxAttempts) {
        clearInterval(interval)
      }
    }, 100)

    return () => {
      clearInterval(interval)
      if (insRef.current) {
        insRef.current.remove()
        insRef.current = null
      }
    }
  }, [adUnitId, width, height])

  return (
    <div
      ref={containerRef}
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        minHeight: `${height}px`,
        overflow: 'hidden',
        ...style,
      }}
    />
  )
}
