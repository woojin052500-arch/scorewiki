'use client'
import React, { useEffect, useRef } from 'react'

interface Props {
  adUnit: string
  width: number
  height: number
  style?: React.CSSProperties
}

export default function KakaoAd({ adUnit, width, height, style }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!ref.current) return

    const ins = document.createElement('ins')
    ins.className = 'kakao_ad_area'
    ins.style.display = 'none'
    ins.setAttribute('data-ad-unit', adUnit)
    ins.setAttribute('data-ad-width', String(width))
    ins.setAttribute('data-ad-height', String(height))
    ref.current.appendChild(ins)

    if (!document.querySelector('script[src*="ba.min.js"]')) {
      const script = document.createElement('script')
      script.type = 'text/javascript'
      script.src = 'https://t1.daumcdn.net/kas/static/ba.min.js'
      script.async = true
      document.head.appendChild(script)
    }
  }, [adUnit, width, height])

  return (
    <div
      ref={ref}
      style={{
        display: 'flex',
        justifyContent: 'center',
        width: '100%',
        minHeight: `${height}px`,
        ...style
      }}
    />
  )
}
