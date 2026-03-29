'use client'
/**
 * AvatarRenderer3D.tsx
 * Asset-based 2D Canvas Compositor.
 * Fixed Vercel Build Error: Accurately typed to receive `config`, `size`, `showBg`, `autoRotate`.
 */

import { useEffect, useRef, useState } from 'react'

// 부모 컴포넌트(AvatarRenderer.tsx)와 타입을 완벽하게 일치시킵니다.
import type { AvatarConfig } from './AvatarConfig'

interface Props {
  config: AvatarConfig
  size?: number
  showBg?: boolean
  autoRotate?: boolean
}

// 외부 이미지를 Canvas에 그리기 위해 CORS 에러를 방지하며 불러오는 유틸리티
const loadImage = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous' // 매우 중요: 외부 URL 이미지 합성 시 필수
    img.onload = () => resolve(img)
    img.onerror = (err) => reject(new Error(`Failed to load image: ${src}`))
    img.src = src
  })
}

export default function AvatarRenderer3D({
  config,
  size = 320,
  showBg = true,
  autoRotate = true,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isLoading, setIsLoading] = useState(true)
  const rafRef = useRef<number>(0)

  // 실제 작동하는 투명 PNG 플레이스홀더 URL입니다. (이후 디자이너가 작업한 3D 파츠 URL로 교체하세요)
  const assets = {
    bg: showBg ? 'https://placehold.co/400x520/f0f2f5/f0f2f5.png' : undefined,
    hairBack: 'https://placehold.co/400x520/transparent/3e2723.png?text=Back+Hair',
    body: 'https://placehold.co/400x520/transparent/ffccaa.png?text=Body+Base',
    face: 'https://placehold.co/400x520/transparent/ff6b6b.png?text=Face+Makeup',
    clothes: 'https://placehold.co/400x520/transparent/1a1a1c.png?text=Black+Hoodie',
    hairFront: 'https://placehold.co/400x520/transparent/3e2723.png?text=Front+Wave',
    hat: 'https://placehold.co/400x520/transparent/111111.png?text=Beanie+Heart',
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let isMounted = true

    const render = async () => {
      setIsLoading(true)
      try {
        const dpr = window.devicePixelRatio || 1
        const W = size
        const H = Math.round(size * 1.3)

        canvas.width = W * dpr
        canvas.height = H * dpr
        canvas.style.width = `${W}px`
        canvas.style.height = `${H}px`
        ctx.scale(dpr, dpr)

        // 합쳐질 레이어의 순서 (Z-Index: 아래에서 위로)
        const layers = [
          assets.bg,
          assets.hairBack,
          assets.body,
          assets.face,
          assets.clothes,
          assets.hairFront,
          assets.hat,
        ]

        // URL이 존재하는 이미지만 필터링하여 병렬 로딩
        const validUrls = layers.filter((url): url is string => !!url)
        const images = await Promise.all(validUrls.map(loadImage))

        if (!isMounted) return

        // 화면에 그리는 함수
        const drawFrame = (offsetY: number = 0) => {
          ctx.clearRect(0, 0, W, H)
          
          images.forEach((img, index) => {
            // 배경(bg)이 첫 번째 이미지라면 움직이지 않도록 고정, 나머지는 호흡 애니메이션 적용
            const isBackground = showBg && index === 0
            const yPos = isBackground ? 0 : offsetY
            ctx.drawImage(img, 0, yPos, W, H)
          })
        }

        // 애니메이션 설정
        cancelAnimationFrame(rafRef.current)
        if (autoRotate) {
          let time = 0
          const animate = () => {
            time += 0.04
            const breathing = Math.sin(time) * 2 // 캐릭터가 숨을 쉬듯 위아래로 2px씩 움직임
            drawFrame(breathing)
            rafRef.current = requestAnimationFrame(animate)
          }
          animate()
        } else {
          drawFrame(0)
        }

      } catch (err) {
        console.error('Avatar Render Error:', err)
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    render()

    return () => {
      isMounted = false
      cancelAnimationFrame(rafRef.current)
    }
  }, [config, size, showBg, autoRotate]) // 의존성 배열에 props 완벽 매칭

  return (
    <div style={{ position: 'relative', width: size, height: Math.round(size * 1.3) }}>
      {/* 로딩 인디케이터 */}
      {isLoading && (
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
          justifyContent: 'center', backgroundColor: showBg ? '#f8f9fa' : 'transparent', 
          borderRadius: size * 0.04, zIndex: 10
        }}>
          <span style={{ fontSize: '14px', color: '#666', fontWeight: 500 }}>로딩중...</span>
        </div>
      )}
      
      {/* 메인 캔버스 */}
      <canvas
        ref={canvasRef}
        style={{ 
          display: 'block', 
          borderRadius: size * 0.04, 
          imageRendering: 'auto',
          boxShadow: showBg ? '0 10px 25px rgba(0,0,0,0.08)' : 'none'
        }}
      />
    </div>
  )
}
