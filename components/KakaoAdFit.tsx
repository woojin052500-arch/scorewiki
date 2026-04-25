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

    // ins 태그 동적 생성 (SSR/hydration mismatch 방지)
    const ins = document.createElement('ins')
    ins.className = 'kakao_ad_area'
    ins.style.display = 'none'
    ins.setAttribute('data-ad-unit', adUnitId)
    ins.setAttribute('data-ad-width', String(width))
    ins.setAttribute('data-ad-height', String(height))
    containerRef.current.appendChild(ins)
    insRef.current = ins

    // 스크립트는 layout.tsx의 <Script>가 담당
    // 이미 로드된 경우 adfit.run()으로 광고 수동 트리거
    try {
      const w = window as any
      if (w.adfit && typeof w.adfit.run === 'function') {
        w.adfit.run()
      }
    } catch (e) {
      // 스크립트 로드 전이면 ba.min.js가 자동으로 처리
    }

    return () => {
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
