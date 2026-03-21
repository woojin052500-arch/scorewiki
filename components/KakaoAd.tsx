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

    ref.current.innerHTML = `
      <ins class="kakao_ad_area" style="display:none;"
        data-ad-unit="${adUnit}"
        data-ad-width="${width}"
        data-ad-height="${height}">
      </ins>
    `

    // 기존 스크립트 제거 후 새로 로드
    const old = document.querySelector('script[src*="ba.min.js"]')
    if (old) old.remove()

    const script = document.createElement('script')
    script.type = 'text/javascript'
    script.src = 'https://t1.daumcdn.net/kas/static/ba.min.js'
    script.async = true
    document.head.appendChild(script)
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
