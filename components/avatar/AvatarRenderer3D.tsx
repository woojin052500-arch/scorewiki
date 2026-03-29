'use client'
/**
 * AvatarRenderer3D.tsx
 * Pure Canvas 2D Procedural Renderer with FULL CUSTOMIZATION
 * Automatically maps Korean/English UI states to the correct hairstyles and outfits.
 */

import { useEffect, useRef } from 'react'
import type { AvatarConfig } from './AvatarConfig'

interface Props {
  config: AvatarConfig
  size?: number
  showBg?: boolean
  autoRotate?: boolean
}

// ── Color Utilities ───────────────────────────────────────────
function hexToRgb(h?: string) {
  if (!h || typeof h !== 'string') return { r: 255, g: 235, b: 225 } // Soft skin default
  h = h.replace('#', '')
  if (h.length === 3) h = h.split('').map(c => c + c).join('')
  return {
    r: parseInt(h.slice(0, 2), 16) || 0,
    g: parseInt(h.slice(2, 4), 16) || 0,
    b: parseInt(h.slice(4, 6), 16) || 0
  }
}

function rgba(h: string, a: number) {
  const { r, g, b } = hexToRgb(h)
  return `rgba(${r},${g},${b},${a})`
}

function lighten(h: string, n: number) {
  const { r, g, b } = hexToRgb(h)
  return `rgb(${Math.min(255, r + n)},${Math.min(255, g + n)},${Math.min(255, b + n)})`
}

function darken(h: string, n: number) {
  const { r, g, b } = hexToRgb(h)
  return `rgb(${Math.max(0, r - n)},${Math.max(0, g - n)},${Math.max(0, b - n)})`
}

// ── Main Render Pipeline ──────────────────────────────────────
function drawAvatar(ctx: CanvasRenderingContext2D, W: number, H: number, showBg: boolean, config: AvatarConfig) {
  ctx.clearRect(0, 0, W, H)

  const s = W / 400
  const cx = W / 2
  const fcy = H * 0.45 // Face center Y

  // 1. Extract Colors
  const sk = config.skin_color || '#ffe3d4'
  const hc = config.hair_color || '#3b2824'
  const ec = config.eye_color || '#2b1b19'
  const lc = config.lip_color || '#ff8599'
  const oc = config.outfit_color || '#1e1e24'
  
  // 2. Extract Styles with Smart Mapping (Supports both English and Korean DB values)
  const rawHair = String((config as any).hair_style || (config as any).hairStyle || 'wave').toLowerCase()
  let hairStyle = 'wave'
  // Smart mapper for hair
  if (rawHair.includes('단발') || rawHair.includes('short')) {
    hairStyle = 'short'
  } else if (rawHair.includes('생머리') || rawHair.includes('straight')) {
    hairStyle = 'straight'
  }

  const rawOutfit = String((config as any).outfit_style || 'hoodie').toLowerCase()
  let outfitStyle = 'hoodie'
  // Smart mapper for outfits
  if (rawOutfit.includes('티셔츠') || rawOutfit.includes('tshirt') || rawOutfit.includes('t-shirt')) {
    outfitStyle = 'tshirt'
  }

  const browStyle = config.eyebrow_style || 'default'
  const hasBeanie = !!(config as any).has_beanie
  
  // 3. Draw Background
  if (showBg) {
    const bgG = ctx.createLinearGradient(0, 0, 0, H)
    bgG.addColorStop(0, '#f2f4f8')
    bgG.addColorStop(1, '#e2e6ed')
    ctx.fillStyle = bgG
    ctx.fillRect(0, 0, W, H)
  }

  // 4. Draw Sequence (Z-Index from bottom to top)
  drawBackHair(ctx, cx, fcy, s, hc, H, hairStyle)
  
  drawNeck(ctx, cx, fcy, s, sk)
  drawOutfit(ctx, cx, fcy, s, oc, H, outfitStyle)
  
  drawFace(ctx, cx, fcy, s, sk)
  drawEars(ctx, cx, fcy, s, sk)
  
  drawEyebrows(ctx, cx, fcy, s, hc, browStyle)
  drawEyes(ctx, cx, fcy, s, ec)
  drawCuteNoseAndBlush(ctx, cx, fcy, s)
  drawLips(ctx, cx, fcy, s, lc)
  
  drawFrontBangs(ctx, cx, fcy, s, hc, hairStyle)
  
  // 5. Conditionally draw Beanie
  if (hasBeanie) {
    drawBeanie(ctx, cx, fcy, s, oc)
  }
}

// ── Customization Modules ─────────────────────────────────────

function drawBackHair(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, hc: string, H: number, style: string) {
  const bot = H + 20 * s
  ctx.fillStyle = darken(hc, 15) // Darker back hair for depth
  ctx.beginPath()
  
  if (style === 'straight') {
    // Long Straight Hair (긴 생머리)
    ctx.moveTo(cx, fcy - 100 * s)
    ctx.lineTo(cx - 110 * s, bot)
    ctx.lineTo(cx + 110 * s, bot)
    ctx.lineTo(cx, fcy - 100 * s)
  } else if (style === 'short') {
    // Short Bob Hair (단발 머리)
    ctx.moveTo(cx, fcy - 100 * s)
    ctx.bezierCurveTo(cx - 150 * s, fcy - 50 * s, cx - 140 * s, fcy + 80 * s, cx - 80 * s, fcy + 130 * s)
    ctx.lineTo(cx + 80 * s, fcy + 130 * s)
    ctx.bezierCurveTo(cx + 140 * s, fcy + 80 * s, cx + 150 * s, fcy - 50 * s, cx, fcy - 100 * s)
  } else {
    // Default Wave Hair (웨이브)
    ctx.moveTo(cx, fcy - 100 * s)
    ctx.bezierCurveTo(cx - 160 * s, fcy - 50 * s, cx - 180 * s, fcy + 120 * s, cx - 110 * s, bot)
    ctx.lineTo(cx + 110 * s, bot)
    ctx.bezierCurveTo(cx + 180 * s, fcy + 120 * s, cx + 160 * s, fcy - 50 * s, cx, fcy - 100 * s)
  }
  ctx.fill()
}

function drawNeck(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  ctx.fillStyle = darken(sk, 20)
  ctx.beginPath()
  ctx.rect(cx - 18 * s, fcy + 50 * s, 36 * s, 60 * s)
  ctx.fill()
  
  // Neck shadow
  ctx.fillStyle = rgba(darken(sk, 40), 0.3)
  ctx.beginPath()
  ctx.ellipse(cx, fcy + 60 * s, 18 * s, 10 * s, 0, 0, Math.PI * 2)
  ctx.fill()
}

function drawOutfit(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, oc: string, H: number, style: string) {
  const bt = fcy + 100 * s
  ctx.fillStyle = oc
  
  ctx.beginPath()
  if (style === 'tshirt') {
    // Basic T-Shirt
    ctx.moveTo(cx - 120 * s, H)
    ctx.bezierCurveTo(cx - 110 * s, bt + 40 * s, cx - 60 * s, bt + 10 * s, cx - 25 * s, bt + 20 * s)
    ctx.bezierCurveTo(cx, bt + 40 * s, cx, bt + 40 * s, cx + 25 * s, bt + 20 * s) // Round neck
    ctx.bezierCurveTo(cx + 60 * s, bt + 10 * s, cx + 110 * s, bt + 40 * s, cx + 120 * s, H)
  } else {
    // Default Hoodie
    ctx.moveTo(cx - 150 * s, H)
    ctx.bezierCurveTo(cx - 130 * s, bt + 30 * s, cx - 70 * s, bt, cx - 25 * s, bt + 20 * s)
    ctx.lineTo(cx, bt + 60 * s) // V-neck zipper line
    ctx.lineTo(cx + 25 * s, bt + 20 * s)
    ctx.bezierCurveTo(cx + 70 * s, bt, cx + 130 * s, bt + 30 * s, cx + 150 * s, H)
  }
  ctx.fill()

  if (style === 'hoodie') {
    // Inner shirt for hoodie
    ctx.fillStyle = '#111'
    ctx.beginPath()
    ctx.moveTo(cx - 25 * s, bt + 20 * s)
    ctx.lineTo(cx, bt + 60 * s)
    ctx.lineTo(cx + 25 * s, bt + 20 * s)
    ctx.fill()
  }
}

function drawFace(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  const faceGrad = ctx.createRadialGradient(cx, fcy + 10 * s, 10 * s, cx, fcy, 90 * s)
  faceGrad.addColorStop(0, lighten(sk, 10))
  faceGrad.addColorStop(1, darken(sk, 10))

  ctx.fillStyle = faceGrad
  ctx.beginPath()
  ctx.moveTo(cx - 65 * s, fcy - 30 * s)
  ctx.bezierCurveTo(cx - 65 * s, fcy + 50 * s, cx - 35 * s, fcy + 85 * s, cx, fcy + 95 * s)
  ctx.bezierCurveTo(cx + 35 * s, fcy + 85 * s, cx + 65 * s, fcy + 50 * s, cx + 65 * s, fcy - 30 * s)
  ctx.bezierCurveTo(cx + 65 * s, fcy - 80 * s, cx - 65 * s, fcy - 80 * s, cx - 65 * s, fcy - 30 * s)
  ctx.fill()
}

function drawEars(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  ctx.fillStyle = darken(sk, 15)
  ;[-1, 1].forEach(dir => {
    ctx.beginPath()
    ctx.ellipse(cx + dir * 65 * s, fcy + 10 * s, 8 * s, 15 * s, dir * 0.2, 0, Math.PI * 2)
    ctx.fill()
  })
}

function drawEyebrows(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, hc: string, style: string) {
  ctx.strokeStyle = darken(hc, 10)
  ctx.lineCap = 'round'
  
  let thick = 4 * s
  let archOffset = 0
  
  if (style === 'thick') thick = 6 * s
  if (style === 'thin') thick = 2 * s
  if (style === 'arch') archOffset = 6 * s

  ctx.lineWidth = thick
  
  ;[-1, 1].forEach(dir => {
    ctx.beginPath()
    const bx = cx + dir * 30 * s
    const by = fcy - 25 * s
    ctx.moveTo(bx - dir * 18 * s, by)
    ctx.bezierCurveTo(bx, by - 6 * s - archOffset, bx + dir * 10 * s, by - 6 * s - archOffset, bx + dir * 20 * s, by + 2 * s)
    ctx.stroke()
  })
}

function drawEyes(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, ec: string) {
  ;[-1, 1].forEach(dir => {
    const ex = cx + dir * 32 * s
    const ey = fcy + 5 * s
    const ew = 16 * s

    // Sclera
    ctx.fillStyle = '#ffffff'
    ctx.beginPath(); ctx.ellipse(ex, ey, ew, 11 * s, 0, 0, Math.PI * 2); ctx.fill()

    // Iris
    ctx.fillStyle = ec
    ctx.beginPath(); ctx.arc(ex + dir * 2 * s, ey, 9 * s, 0, Math.PI * 2); ctx.fill()

    // Pupil
    ctx.fillStyle = '#000000'
    ctx.beginPath(); ctx.arc(ex + dir * 2 * s, ey, 4 * s, 0, Math.PI * 2); ctx.fill()

    // Catchlights
    ctx.fillStyle = '#ffffff'
    ctx.beginPath(); ctx.arc(ex - dir * 2 * s, ey - 3 * s, 3 * s, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.arc(ex + dir * 4 * s, ey + 4 * s, 1.5 * s, 0, Math.PI * 2); ctx.fill()

    // Eyeliner
    ctx.strokeStyle = '#1a1a1a'
    ctx.lineWidth = 4.5 * s
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(ex - dir * 18 * s, ey + 2 * s)
    ctx.bezierCurveTo(ex - dir * 10 * s, ey - 14 * s, ex + dir * 10 * s, ey - 14 * s, ex + dir * 18 * s, ey + 4 * s)
    ctx.stroke()

    // Double eyelid
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 1.5 * s
    ctx.beginPath(); ctx.moveTo(ex - dir * 12 * s, ey - 10 * s)
    ctx.bezierCurveTo(ex, ey - 16 * s, ex + dir * 12 * s, ey - 10 * s, ex + dir * 16 * s, ey - 2 * s); ctx.stroke()
  })
}

function drawCuteNoseAndBlush(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number) {
  const blushGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 15 * s)
  blushGrad.addColorStop(0, 'rgba(255, 120, 140, 0.4)')
  blushGrad.addColorStop(1, 'rgba(255, 120, 140, 0)')
  
  ;[-1, 1].forEach(dir => {
    ctx.save(); ctx.translate(cx + dir * 40 * s, fcy + 25 * s); ctx.fillStyle = blushGrad
    ctx.beginPath(); ctx.ellipse(0, 0, 20 * s, 12 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore()
  })

  // Nose
  ctx.fillStyle = 'rgba(200, 100, 100, 0.3)'
  ctx.beginPath(); ctx.arc(cx, fcy + 35 * s, 2 * s, 0, Math.PI * 2); ctx.fill()
}

function drawLips(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, lc: string) {
  const ly = fcy + 60 * s
  ctx.fillStyle = lc
  ctx.beginPath()
  ctx.moveTo(cx - 12 * s, ly)
  ctx.bezierCurveTo(cx - 5 * s, ly - 6 * s, cx + 5 * s, ly - 6 * s, cx + 12 * s, ly)
  ctx.bezierCurveTo(cx + 8 * s, ly + 8 * s, cx - 8 * s, ly + 8 * s, cx - 12 * s, ly)
  ctx.fill()

  ctx.strokeStyle = darken(lc, 30); ctx.lineWidth = 1.5 * s
  ctx.beginPath(); ctx.moveTo(cx - 12 * s, ly); ctx.lineTo(cx + 12 * s, ly); ctx.stroke()

  ctx.fillStyle = 'rgba(255,255,255,0.6)'
  ctx.beginPath(); ctx.ellipse(cx, ly + 3 * s, 4 * s, 1.5 * s, 0, 0, Math.PI * 2); ctx.fill()
}

function drawFrontBangs(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, hc: string, style: string) {
  const ht = fcy - 60 * s
  ctx.fillStyle = hc
  
  ;[-1, 1].forEach(dir => {
    ctx.beginPath()
    ctx.moveTo(cx, ht)
    if (style === 'short') {
      // Bangs for short hair
      ctx.bezierCurveTo(cx + dir * 30 * s, ht + 10 * s, cx + dir * 50 * s, fcy - 10 * s, cx + dir * 55 * s, fcy + 20 * s)
      ctx.bezierCurveTo(cx + dir * 60 * s, ht, cx + dir * 30 * s, ht - 30 * s, cx, ht)
    } else if (style === 'straight') {
      // Bangs for long straight hair
      ctx.bezierCurveTo(cx + dir * 35 * s, ht + 15 * s, cx + dir * 50 * s, fcy, cx + dir * 55 * s, fcy + 50 * s)
      ctx.bezierCurveTo(cx + dir * 65 * s, ht, cx + dir * 30 * s, ht - 20 * s, cx, ht)
    } else { 
      // Bangs for wave hair
      ctx.bezierCurveTo(cx + dir * 40 * s, ht + 10 * s, cx + dir * 60 * s, fcy, cx + dir * 75 * s, fcy + 40 * s)
      ctx.bezierCurveTo(cx + dir * 80 * s, ht, cx + dir * 30 * s, ht - 30 * s, cx, ht)
    }
    ctx.fill()
  })
}

function drawBeanie(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, oc: string) {
  const hatY = fcy - 60 * s
  ctx.fillStyle = oc
  
  ctx.beginPath()
  ctx.moveTo(cx - 75 * s, hatY + 10 * s)
  ctx.bezierCurveTo(cx - 80 * s, hatY - 70 * s, cx - 40 * s, hatY - 100 * s, cx, hatY - 100 * s)
  ctx.bezierCurveTo(cx + 40 * s, hatY - 100 * s, cx + 80 * s, hatY - 70 * s, cx + 75 * s, hatY + 10 * s)
  ctx.fill()

  ctx.fillStyle = lighten(oc, 10)
  ctx.beginPath()
  ctx.moveTo(cx - 80 * s, hatY)
  ctx.bezierCurveTo(cx - 30 * s, hatY - 15 * s, cx + 30 * s, hatY - 15 * s, cx + 80 * s, hatY)
  ctx.lineTo(cx + 82 * s, hatY + 25 * s)
  ctx.bezierCurveTo(cx + 30 * s, hatY + 10 * s, cx - 30 * s, hatY + 10 * s, cx - 82 * s, hatY + 25 * s)
  ctx.fill()
}

// ── React Component ───────────────────────────────────────────
export default function AvatarRenderer3D({
  config,
  size = 320,
  showBg = true,
  autoRotate = true,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    const W = size
    const H = Math.round(size * 1.3)

    canvas.width = W * dpr
    canvas.height = H * dpr
    canvas.style.width = `${W}px`
    canvas.style.height = `${H}px`
    
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.scale(dpr, dpr)

    cancelAnimationFrame(rafRef.current)

    if (autoRotate) {
      let time = 0
      const loop = () => {
        time += 0.05
        ctx.save()
        // Breathing animation
        ctx.translate(0, Math.sin(time) * 1.5)
        drawAvatar(ctx, W, H, showBg, config)
        ctx.restore()
        rafRef.current = requestAnimationFrame(loop)
      }
      loop()
    } else {
      drawAvatar(ctx, W, H, showBg, config)
    }

    return () => cancelAnimationFrame(rafRef.current)
  }, [config, size, showBg, autoRotate])

  return (
    <canvas
      ref={canvasRef}
      style={{
        display: 'block',
        borderRadius: size * 0.04,
        imageRendering: 'auto',
        boxShadow: showBg ? '0 10px 25px rgba(0,0,0,0.08)' : 'none'
      }}
    />
  )
}
