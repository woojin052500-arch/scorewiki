'use client'
import React, { useEffect } from 'react'

interface Props {
  adUnit: string
  width: number
  height: number
  style?: React.CSSProperties
}

export default function KakaoAd({ adUnit, width, height, style }: Props) {
  useEffect(() => {
    const existing = document.querySelector('script[src="//t1.daumcdn.net/kas/static/ba.min.js"]')
    if (!existing) {
      const script = document.createElement('script')
      script.src = '//t1.daumcdn.net/kas/static/ba.min.js'
      script.async = true
      script.type = 'text/javascript'
      document.body.appendChild(script)
    }
  }, [])

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      width: '100%',
      minHeight: `${height}px`,
      overflow: 'hidden',
      borderRadius: '12px',
      background: '#f8f9fa',
      ...style
    }}>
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