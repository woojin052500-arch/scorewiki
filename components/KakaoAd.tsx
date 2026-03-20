'use client'
import React, { useEffect, useRef } from 'react'

interface Props {
  adUnit: string
  width: number
  height: number
  style?: React.CSSProperties
}

export default function KakaoAd({ adUnit, width, height, style }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // ins 태그 동적 생성
    const ins = document.createElement('ins')
    ins.className = 'kakao_ad_area'
    ins.style.display = 'none'
    ins.setAttribute('data-ad-unit', adUnit)
    ins.setAttribute('data-ad-width', String(width))
    ins.setAttribute('data-ad-height', String(height))
    containerRef.current.appendChild(ins)

    // 스크립트 로드
    const existing = document.querySelector('script[src="//t1.daumcdn.net/kas/static/ba.min.js"]')
    if (!existing) {
      const script = document.createElement('script')
      script.src = '//t1.daumcdn.net/kas/static/ba.min.js'
      script.async = true
      script.type = 'text/javascript'
      document.body.appendChild(script)
    }
  }, [adUnit, width, height])

  return (
    <div
      ref={containerRef}
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        minHeight: `${height}px`,
        ...style
      }}
    />
  )
}