'use client'
import { useEffect, useRef } from 'react'

interface Props {
  adUnitId: string
  width: number
  height: number
  style?: React.CSSProperties
}

// Module-level flag to prevent duplicate script injection
let scriptInjected = false

export default function KakaoAdFit({ adUnitId, width, height, style }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const insRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // Clean up previous ad instance on re-render
    if (insRef.current) {
      insRef.current.remove()
      insRef.current = null
    }

    // Create ins element dynamically to avoid SSR/hydration mismatch
    const ins = document.createElement('ins')
    ins.className = 'kakao_ad_area'
    ins.style.display = 'none'
    ins.setAttribute('data-ad-unit', adUnitId)
    ins.setAttribute('data-ad-width', String(width))
    ins.setAttribute('data-ad-height', String(height))
    containerRef.current.appendChild(ins)
    insRef.current = ins

    // Inject script only once per page lifecycle
    if (!scriptInjected) {
      scriptInjected = true
      const script = document.createElement('script')
      script.type = 'text/javascript'
      script.src = 'https://t1.daumcdn.net/kas/static/ba.min.js'
      script.async = true
      document.head.appendChild(script)
    } else {
      // If script already loaded, manually trigger ad rendering
      try {
        const w = window as any
        if (w.adfit && typeof w.adfit.run === 'function') {
          w.adfit.run()
        }
      } catch (e) {
        // Silently fail - ad will render when script loads
      }
    }

    // Cleanup on unmount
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