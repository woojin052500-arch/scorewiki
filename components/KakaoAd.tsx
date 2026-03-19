'use client'
import React, { useEffect, useRef } from 'react'

interface Props {
  adUnit: string
  width: number
  height: number
  style?: React.CSSProperties
}

export default function KakaoAd({ adUnit, width, height, style }: Props) {
  const loaded = useRef(false)

  useEffect(() => {
    if (loaded.current) return
    loaded.current = true
    const script = document.createElement('script')
    script.src = '//t1.daumcdn.net/kas/static/ba.min.js'
    script.async = true
    document.head.appendChild(script)
  }, [])

  return (
    <div style={{ display: 'flex', justifyContent: 'center', ...style }}>
      <ins
        className="kakao_ad_area"
        style={{ display: 'none' }}
        data-ad-unit={adUnit}
        data-ad-width={String(width)}
        data-ad-height={String(height)}
      />
    </div>
  )
}