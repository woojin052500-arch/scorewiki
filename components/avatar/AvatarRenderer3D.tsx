'use client'

/**
 * AvatarImageRenderer.tsx
 * Production-ready 2D Canvas Compositor for 3D-like Avatar Assets.
 * Replaces pure drawing with high-quality transparent PNG layering.
 */

import { useEffect, useRef, useState } from 'react'

// 1. Define the interface for your avatar parts (URLs)
export interface AvatarAssets {
  bgUrl?: string
  hairBackUrl?: string
  bodyUrl?: string
  faceFeaturesUrl?: string // Eyes, nose, lips grouped, or separate
  clothesUrl?: string
  hairFrontUrl?: string
  hatUrl?: string
}

interface Props {
  assets?: AvatarAssets
  size?: number
}

// 2. Dummy URLs for testing (Replace these with your actual S3/Storage URLs)
// Using placehold.co to generate transparent PNGs for demonstration
const DUMMY_ASSETS: AvatarAssets = {
  bgUrl: 'https://placehold.co/400x520/e9ecef/e9ecef.png', // Solid background
  hairBackUrl: 'https://placehold.co/400x520/transparent/3e2723.png?text=Back+Hair',
  bodyUrl: 'https://placehold.co/400x520/transparent/ffddcc.png?text=Base+Body',
  faceFeaturesUrl: 'https://placehold.co/400x520/transparent/ff6b6b.png?text=Face+Features',
  clothesUrl: 'https://placehold.co/400x520/transparent/1a1a1c.png?text=Black+Hoodie',
  hairFrontUrl: 'https://placehold.co/400x520/transparent/3e2723.png?text=Front+Wave+Hair',
  hatUrl: 'https://placehold.co/400x520/transparent/111111.png?text=Black+Beanie',
}

// 3. Helper to load images safely with CORS support
const loadImage = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous' // Crucial for loading external URLs into Canvas
    img.onload = () => resolve(img)
    img.onerror = (err) => reject(err)
    img.src = src
  })
}

export default function AvatarImageRenderer({ 
  assets = DUMMY_ASSETS, 
  size = 320 
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let isMounted = true
    const W = size
    const H = Math.round(size * 1.3) // 400:520 ratio

    const renderAvatar = async () => {
      setIsLoading(true)
      setError(null)

      try {
        // Setup Retina Display support
        const dpr = window.devicePixelRatio || 1
        canvas.width = W * dpr
        canvas.height = H * dpr
        canvas.style.width = `${W}px`
        canvas.style.height = `${H}px`
        
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.scale(dpr, dpr)
        ctx.clearRect(0, 0, W, H)

        // Define exact rendering order (Bottom to Top)
        const LAYERS = [
          { key: 'bg', url: assets.bgUrl },
          { key: 'hairBack', url: assets.hairBackUrl },
          { key: 'body', url: assets.bodyUrl },
          { key: 'face', url: assets.faceFeaturesUrl },
          { key: 'clothes', url: assets.clothesUrl },
          { key: 'hairFront', url: assets.hairFrontUrl },
          { key: 'hat', url: assets.hatUrl },
        ]

        // Only load layers that have URLs
        const validLayers = LAYERS.filter(layer => layer.url !== undefined)

        // Load all images in parallel
        const loadedImages = await Promise.all(
          validLayers.map(async (layer) => {
            const img = await loadImage(layer.url!)
            return { key: layer.key, img }
          })
        )

        if (!isMounted) return

        // Draw layers in the correct order
        LAYERS.forEach((layerConfig) => {
          const loaded = loadedImages.find(img => img.key === layerConfig.key)
          if (loaded) {
            ctx.drawImage(loaded.img, 0, 0, W, H)
          }
        })

      } catch (err) {
        console.error('Avatar rendering failed:', err)
        if (isMounted) setError('Failed to load avatar assets.')
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    renderAvatar()

    return () => {
      isMounted = false // Cleanup to prevent memory leaks or state updates on unmounted component
    }
  }, [assets, size])

  return (
    <div className="relative" style={{ width: size, height: Math.round(size * 1.3) }}>
      {/* Loading Indicator */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100/80 rounded-2xl z-10">
          <div className="w-8 h-8 border-4 border-gray-300 border-t-gray-800 rounded-full animate-spin" />
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-50 text-red-500 text-sm rounded-2xl z-10 text-center px-4">
          {error}
        </div>
      )}
      
      {/* Main Canvas */}
      <canvas
        ref={canvasRef}
        className="block rounded-2xl shadow-lg"
        style={{ imageRendering: 'auto' }}
      />
    </div>
  )
}
