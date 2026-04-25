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

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // 완전히 초기화
    container.innerHTML = ''

    // AdFit 원본 스크립트 코드를 그대로 동적 삽입
    // ins 태그 — style 없이 (display:none 금지)
    const ins = document.createElement('ins')
    ins.className = 'kakao_ad_area'
    ins.setAttribute('data-ad-unit', adUnitId)
    ins.setAttribute('data-ad-width', String(width))
    ins.setAttribute('data-ad-height', String(height))
    container.appendChild(ins)

    // ba.min.js 스크립트를 매번 새로 삽입 (adfit.run() 자동 실행됨)
    const script = document.createElement('script')
    script.type = 'text/javascript'
    script.src = '//t1.daumcdn.net/kas/static/ba.min.js'
    script.async = true
    container.appendChild(script)

    return () => {
      container.innerHTML = ''
    }
  }, [adUnitId, width, height])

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
