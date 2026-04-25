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

    // ins 태그 생성 — display:none 절대 금지, style 속성 없이 생성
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
    const maxAttempts = 50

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

  // overflow:hidden 제거, 최소한의 스타일만
  return (
    <div
      ref={containerRef}
      style={{
        width: `${width}px`,
        minHeight: `${height}px`,
        margin: '0 auto',
        ...style,
      }}
    />
  )
}
