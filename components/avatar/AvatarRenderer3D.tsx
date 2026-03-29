'use client'

/**
 * AvatarRenderer3D.tsx
 * Asset-based High-Fidelity 2D Canvas Compositor.
 * Resolved all Vercel build type errors (config, autoRotate).
 * Layers transparent PNGs to achieve realistic 3D-like rendering.
 */

import { useEffect, useRef, useState } from 'react'
import type { AvatarConfig } from './AvatarConfig'

interface Props {
  config: AvatarConfig
  size?: number
  showBg?: boolean
  autoRotate?: boolean
}

// ── Utility: Async Image Loader with CORS support ─────────────
const loadImage = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous' // Crucial for external image layering
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`))
    img.src = src
  })
}

// ── Main Component ────────────────────────────────────────────
export default function AvatarRenderer3D({
  config,
  size = 320,
  showBg = true,
  autoRotate = true,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<boolean>(false)
  const rafRef = useRef<number>(0)

  // NOTE: These are placeholder URLs so the code runs without breaking.
  // Replace these with your actual transparent PNG assets based on the `config`.
  // Example: hairBack: config.hair_style === 'wave' ? '/assets/hair_wave_back.png' : '/assets/hair_straight.png'
  const assetUrls = {
    bg: showBg ? 'https://placehold.co/400x520/f0f2f5/f0f2f5.png' : undefined,
    hairBack: 'https://placehold.co/400x520/transparent/3e2723.png?text=Back+Hair',
    body: 'https://placehold.co/400x520/transparent/ffccaa.png?text=Body+Base',
    face: 'https://placehold.co/400x520/transparent/ff6b6b.png?text=Face+Features',
    clothes: 'https://placehold.co/400x520/transparent/1a1a1c.png?text=Hoodie',
    hairFront: 'https://placehold.co/400x520/transparent/3e2723.png?text=Front+Hair',
    hat: 'https://placehold.co/400x520/transparent/111111.png?text=Beanie',
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let isMounted = true

    const renderCompositor = async () => {
      setIsLoading(true)
      setError(false)

      try {
        const dpr = window.devicePixelRatio || 1
        const W = size
        const H = Math.round(size * 1.3)

        // Setup Canvas
        canvas.width = W * dpr
        canvas.height = H * dpr
        canvas.style.width = `${W}px`
        canvas.style.height = `${H}px`
        ctx.scale(dpr, dpr)

        // Define Z-Index layer rendering order (bottom to top)
        const renderOrder = [
          assetUrls.bg,
          assetUrls.hairBack,
          assetUrls.body,
          assetUrls.face,
          assetUrls.clothes,
          assetUrls.hairFront,
          assetUrls.hat,
        ]

        // Filter valid URLs and load them in parallel
        const validUrls = renderOrder.filter((url): url is string => !!url)
        const images = await Promise.all(validUrls.map(loadImage))

        if (!isMounted) return

        // Render Function
        const drawFrame = (offsetY: number = 0) => {
          ctx.clearRect(0, 0, W, H)
          
          images.forEach((img, index) => {
            // Keep background static, apply animation offset to avatar layers
            const isBackground = showBg && index === 0
            const yPos = isBackground ? 0 : offsetY
            ctx.drawImage(img, 0, yPos, W, H)
          })
        }

        // Animation Handling
        cancelAnimationFrame(rafRef.current)
        if (autoRotate) {
          let time = 0
          const animate = () => {
            time += 0.05
            const breathingOffset = Math.sin(time) * 1.5 // Smooth up/down breathing effect
            drawFrame(breathingOffset)
            rafRef.current = requestAnimationFrame(animate)
          }
          animate()
        } else {
          drawFrame(0) // Static render
        }

      } catch (err) {
        console.error('Avatar rendering failed:', err)
        if (isMounted) setError(true)
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    renderCompositor()

    // Cleanup on unmount or prop change
    return () => {
      isMounted = false
      cancelAnimationFrame(rafRef.current)
    }
  }, [config, size, showBg, autoRotate])

  return (
    <div style={{ position: 'relative', width: size, height: Math.round(size * 1.3) }}>
      {/* Loading Overlay */}
      {isLoading && !error && (
        <div 
          style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
            justifyContent: 'center', backgroundColor: showBg ? '#f8f9fa' : 'transparent', 
            borderRadius: size * 0.04, zIndex: 10
          }}
        >
          <span style={{ fontSize: '0.875rem', color: '#6b7280', fontWeight: 500 }}>Loading...</span>
        </div>
      )}

      {/* Error Overlay */}
      {error && (
        <div 
          style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
            justifyContent: 'center', backgroundColor: '#fee2e2', borderRadius: size * 0.04, zIndex: 10
          }}
        >
          <span style={{ fontSize: '0.875rem', color: '#ef4444', fontWeight: 500 }}>Render Error</span>
        </div>
      )}
      
      {/* Render Canvas */}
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
