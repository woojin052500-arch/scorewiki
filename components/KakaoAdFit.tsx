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

    // ins 태그 동적 생성
    const ins = document.createElement('ins')
    ins.className = 'kakao_ad_area'
    // ❌ ins.style.display = 'none'  ← 이게 광고 안 뜨는 원인! 절대 넣으면 안 됨
    ins.setAttribute('data-ad-unit', adUnitId)
    ins.setAttribute('data-ad-width', String(width))
    ins.setAttribute('data-ad-height', String(height))
    containerRef.current.appendChild(ins)
    insRef.current = ins

    // ba.min.js가 이미 로드된 경우 수동 트리거
    // 로드 전이면 스크립트가 자동으로 ins를 찾아서 처리
    const w = window as any
    if (w.adfit && typeof w.adfit.run === 'function') {
      try { w.adfit.run() } catch (_) {}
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
