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

    // 1. ba.min.js 스크립트 주입 (중복 방지)
    if (!document.querySelector('script[src*="ba.min.js"]')) {
      const script = document.createElement('script')
      script.src = '//t1.daumcdn.net/kas/static/ba.min.js'
      script.async = true
      document.head.appendChild(script)
    }

    // 2. 이전 광고 인스턴스 정리
    if (insRef.current) {
      insRef.current.remove()
      insRef.current = null
    }

    // 3. ins 태그 생성
    const ins = document.createElement('ins')
    ins.className = 'kakao_ad_area'
    ins.setAttribute('data-ad-unit', adUnitId)
    ins.setAttribute('data-ad-width', String(width))
    ins.setAttribute('data-ad-height', String(height))
    containerRef.current.appendChild(ins)
    insRef.current = ins

    // 4. adfit.run() — 로드 완료 후 실행
    const w = window as any
    const tryRun = () => {
      if (w.adfit && typeof w.adfit.run === 'function') {
        try { w.adfit.run() } catch (_) {}
      }
    }

    const existingScript = document.querySelector('script[src*="ba.min.js"]') as HTMLScriptElement
    if (existingScript && existingScript.dataset.loaded) {
      tryRun()
    } else if (existingScript) {
      existingScript.addEventListener('load', () => {
        existingScript.dataset.loaded = 'true'
        tryRun()
      }, { once: true })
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
