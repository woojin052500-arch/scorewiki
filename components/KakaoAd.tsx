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
  const loaded = useRef(false)

  useEffect(() => {
    if (!ref.current || loaded.current) return
    loaded.current = true

    const ins = document.createElement('ins')
    ins.className = 'kakao_ad_area'
    ins.style.display = 'none'
    ins.setAttribute('data-ad-unit', adUnit)
    ins.setAttribute('data-ad-width', String(width))
    ins.setAttribute('data-ad-height', String(height))
    ref.current.appendChild(ins)

    const script = document.createElement('script')
    script.type = 'text/javascript'
    script.src = 'https://t1.daumcdn.net/kas/static/ba.min.js'
    script.async = true
    ref.current.appendChild(script)
  }, [])

  return (
    <div ref={ref} style={{ display: 'flex', justifyContent: 'center', width: '100%', minHeight: `${height}px`, ...style }} />
  )
}
