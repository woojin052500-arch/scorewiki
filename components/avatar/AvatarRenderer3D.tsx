'use client'
/**
 * AvatarRenderer3D.tsx
 * Zepeto-style 3D-like Canvas 2D Avatar Renderer
 * Fully Customizable: Colors and styles adapt dynamically based on config.
 */

import { useEffect, useRef } from 'react'

// Import the official config to fix Vercel Type Error
import type { AvatarConfig } from './AvatarConfig'

interface Props {
  config: AvatarConfig
  size?: number
  showBg?: boolean
  autoRotate?: boolean
}

// ── Color Utilities (Robust error prevention) ─────────────────
function hexRgb(h?: string) {
  if (!h || typeof h !== 'string') return { r: 255, g: 220, b: 200 }
  h = h.replace('#', '')
  if (h.length === 3) h = h.split('').map(c => c + c).join('')
  const r = parseInt(h.slice(0, 2), 16) || 0
  const g = parseInt(h.slice(2, 4), 16) || 0
  const b = parseInt(h.slice(4, 6), 16) || 0
  return { r, g, b }
}

function rgba(h: string, a: number) {
  const { r, g, b } = hexRgb(h)
  return `rgba(${r},${g},${b},${a})`
}

function lighten(h: string, n: number) {
  const { r, g, b } = hexRgb(h)
  return `rgb(${Math.min(255, r + n)},${Math.min(255, g + n)},${Math.min(255, b + n)})`
}

function darken(h: string, n: number) {
  const { r, g, b } = hexRgb(h)
  return `rgb(${Math.max(0, r - n)},${Math.max(0, g - n)},${Math.max(0, b - n)})`
}

// ── Main Render Function ─────────────────────────────────────
function drawAvatar(ctx: CanvasRenderingContext2D, cfg: AvatarConfig, W: number, H: number, showBg: boolean) {
  ctx.clearRect(0, 0, W, H)

  const s = W / 400
  const cx = W / 2
  const fcy = H * 0.45

  // Map configuration colors with fallbacks
  const sk = cfg.skin_color || '#ffe2d4'
  const hc = cfg.hair_color || '#3b251b' 
  const hl = cfg.hair_highlight || lighten(hc, 30)
  const ec = cfg.eye_color || '#2b1b15'
  const sh = cfg.eyeshadow_color || '#d1948c'
  const lc = cfg.lip_color || '#df7b82'
  const bc = cfg.blush_color || '#f1a6ad'
  const oc = cfg.outfit_color || '#1a1a1c' 
  const ebStyle = cfg.eyebrow_style || 'default'

  // 1. Background
  if (showBg) {
    const bgG = ctx.createLinearGradient(0, 0, 0, H)
    bgG.addColorStop(0, cfg.bg_value || '#f0f0f5')
    bgG.addColorStop(1, darken(cfg.bg_value || '#f0f0f5', 10))
    ctx.fillStyle = bgG
    ctx.fillRect(0, 0, W, H)
  }

  // 2. Base Layers
  drawBackHairWave(ctx, cx, fcy, s, hc, hl, H)
  drawNeckAndShoulders(ctx, cx, fcy, s, sk)
  drawOversizedJacket(ctx, cx, fcy, s, oc, H)
  
  // 3. Face & Features
  drawVLineFace(ctx, cx, fcy, s, sk)
  drawEars(ctx, cx, fcy, s, sk)
  drawEyebrows(ctx, cx, fcy, s, hc, ebStyle)
  draw3DEyes(ctx, cx, fcy, s, ec, sh, sk)
  draw3DNose(ctx, cx, fcy, s, sk)
  drawBlush(ctx, cx, fcy, s, bc)
  drawGlossyLips(ctx, cx, fcy, s, lc)
  
  // 4. Forefront Layers
  drawFrontHairWave(ctx, cx, fcy, s, hc, hl)
  drawBeanie(ctx, cx, fcy, s, oc) // Assuming beanie matches outfit vibe
}

// ══════════════════════════════════════════════════════════
// Render Modules (With dynamic color adjustments)
// ══════════════════════════════════════════════════════════

function drawBackHairWave(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, hc: string, hl: string, H: number) {
  const bot = H + 20 * s
  const renderSide = (isLeft: boolean) => {
    const dir = isLeft ? -1 : 1
    const lg = ctx.createLinearGradient(cx + dir * 40 * s, fcy, cx + dir * 150 * s, bot)
    lg.addColorStop(0, lighten(hc, 15)); lg.addColorStop(0.5, hc); lg.addColorStop(1, darken(hc, 35))
    
    ctx.fillStyle = lg
    ctx.beginPath()
    ctx.moveTo(cx + dir * 40 * s, fcy - 120 * s)
    ctx.bezierCurveTo(cx + dir * 140 * s, fcy - 80 * s, cx + dir * 180 * s, fcy + 50 * s, cx + dir * 140 * s, fcy + 120 * s)
    ctx.bezierCurveTo(cx + dir * 110 * s, fcy + 170 * s, cx + dir * 160 * s, fcy + 220 * s, cx + dir * 120 * s, bot)
    ctx.lineTo(cx + dir * 40 * s, bot)
    ctx.lineTo(cx + dir * 40 * s, fcy - 120 * s)
    ctx.fill()
  }
  renderSide(true)
  renderSide(false)
}

function drawNeckAndShoulders(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  const nt = fcy + 60 * s, nb = fcy + 140 * s
  const ng = ctx.createLinearGradient(cx - 30 * s, 0, cx + 30 * s, 0)
  ng.addColorStop(0, darken(sk, 30)); ng.addColorStop(0.3, sk)
  ng.addColorStop(0.7, lighten(sk, 10)); ng.addColorStop(1, darken(sk, 40))
  
  ctx.fillStyle = ng
  ctx.beginPath()
  ctx.moveTo(cx - 22 * s, nt)
  ctx.bezierCurveTo(cx - 24 * s, nt + 20 * s, cx - 28 * s, nb - 20 * s, cx - 35 * s, nb)
  ctx.lineTo(cx + 35 * s, nb)
  ctx.bezierCurveTo(cx + 28 * s, nb - 20 * s, cx + 24 * s, nt + 20 * s, cx + 22 * s, nt)
  ctx.fill()
}

function drawOversizedJacket(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, oc: string, H: number) {
  const bt = fcy + 120 * s
  const og = ctx.createLinearGradient(cx - 150 * s, bt, cx + 150 * s, H)
  og.addColorStop(0, lighten(oc, 20)); og.addColorStop(0.3, oc)
  og.addColorStop(0.8, darken(oc, 10)); og.addColorStop(1, darken(oc, 30))
  
  ctx.fillStyle = og
  ctx.beginPath()
  ctx.moveTo(cx - 150 * s, H)
  ctx.bezierCurveTo(cx - 140 * s, bt + 40 * s, cx - 90 * s, bt, cx - 40 * s, bt + 20 * s)
  ctx.lineTo(cx, bt + 60 * s)
  ctx.lineTo(cx + 40 * s, bt + 20 * s)
  ctx.bezierCurveTo(cx + 90 * s, bt, cx + 140 * s, bt + 40 * s, cx + 150 * s, H)
  ctx.fill()
}

function drawVLineFace(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  const sg = ctx.createRadialGradient(cx - 10 * s, fcy - 20 * s, 10 * s, cx, fcy, 100 * s)
  sg.addColorStop(0, lighten(sk, 20)); sg.addColorStop(0.4, sk)
  sg.addColorStop(0.8, darken(sk, 15)); sg.addColorStop(1, darken(sk, 35))

  ctx.fillStyle = sg
  ctx.beginPath()
  ctx.moveTo(cx - 65 * s, fcy - 50 * s)
  ctx.bezierCurveTo(cx - 40 * s, fcy - 80 * s, cx + 40 * s, fcy - 80 * s, cx + 65 * s, fcy - 50 * s)
  ctx.bezierCurveTo(cx + 70 * s, fcy + 20 * s, cx + 45 * s, fcy + 85 * s, cx, fcy + 105 * s)
  ctx.bezierCurveTo(cx - 45 * s, fcy + 85 * s, cx - 70 * s, fcy + 20 * s, cx - 65 * s, fcy - 50 * s)
  ctx.fill()
}

function drawEars(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  ;[-1, 1].forEach(side => {
    const ex = cx + side * 68 * s, ey = fcy + 10 * s
    const eg = ctx.createRadialGradient(ex + side * 2 * s, ey, 2 * s, ex, ey, 15 * s)
    eg.addColorStop(0, lighten(sk, 10)); eg.addColorStop(1, darken(sk, 30))
    ctx.fillStyle = eg
    ctx.beginPath(); ctx.ellipse(ex, ey, 9 * s, 18 * s, side * 0.15, 0, Math.PI * 2); ctx.fill()
  })
}

// Fixed function: Handles 'default' | 'thick' | 'thin' | 'arch' smoothly
function drawEyebrows(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, hc: string, style: string) {
  const bc = darken(hc, 20)
  const browY = fcy - 38 * s
  
  // Customization logic based on eyebrow style
  let thick = 3.5 * s
  let archOffset = 0
  
  if (style === 'thick') thick = 5 * s
  if (style === 'thin') thick = 1.8 * s
  if (style === 'arch') archOffset = 8 * s
  
  ;[-1, 1].forEach(side => {
    const bx = cx + side * 35 * s
    const bg = ctx.createLinearGradient(bx - 20 * s, 0, bx + 25 * s, 0)
    bg.addColorStop(0, rgba(bc, 0.2)); bg.addColorStop(0.3, bc)
    bg.addColorStop(0.7, bc); bg.addColorStop(1, rgba(bc, 0.1))
    
    ctx.strokeStyle = bg
    ctx.lineWidth = thick
    ctx.lineCap = 'round'
    
    ctx.beginPath()
    ctx.moveTo(bx - side * 22 * s, browY + 2 * s)
    // Apply archOffset to the control point to lift the brow up for "arch"
    ctx.bezierCurveTo(
      bx - side * 10 * s, browY - 4 * s - archOffset, 
      bx + side * 10 * s, browY - 5 * s - archOffset, 
      bx + side * 25 * s, browY + 5 * s
    )
    ctx.stroke()
  })
}

function draw3DEyes(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, ec: string, sh: string, sk: string) {
  ;[-1, 1].forEach(side => {
    const ex = cx + side * 34 * s, ey = fcy - 8 * s
    const ew = 18 * s, eh = 10 * s

    // Eyeshadow
    const esg = ctx.createRadialGradient(ex, ey - 4 * s, 2 * s, ex, ey, 25 * s)
    esg.addColorStop(0, rgba(sh, 0.6)); esg.addColorStop(1, rgba(sh, 0))
    ctx.fillStyle = esg
    ctx.beginPath(); ctx.ellipse(ex + side * 5 * s, ey - 5 * s, ew * 1.5, eh * 2, 0, 0, Math.PI * 2); ctx.fill()

    function buildEyePath() {
      ctx.beginPath(); ctx.moveTo(ex - side * ew, ey)
      ctx.bezierCurveTo(ex - side * ew * 0.5, ey - eh * 1.5, ex + side * ew * 0.5, ey - eh * 1.5, ex + side * ew, ey)
      ctx.bezierCurveTo(ex + side * ew * 0.5, ey + eh * 0.8, ex - side * ew * 0.5, ey + eh * 0.5, ex - side * ew, ey)
      ctx.closePath()
    }

    // Sclera
    ctx.save(); buildEyePath(); ctx.fillStyle = '#f0ebf5'; ctx.fill(); ctx.clip()

    // Iris (Dynamic color)
    const ir = 9.5 * s, ix = ex + side * 2 * s
    const ig = ctx.createRadialGradient(ix, ey + 2 * s, 1 * s, ix, ey, ir)
    ig.addColorStop(0, lighten(ec, 40)); ig.addColorStop(0.4, ec); ig.addColorStop(1, '#000000')
    ctx.fillStyle = ig
    ctx.beginPath(); ctx.arc(ix, ey, ir, 0, Math.PI * 2); ctx.fill()

    ctx.fillStyle = '#0a0505'; ctx.beginPath(); ctx.arc(ix, ey, 4 * s, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'; ctx.beginPath(); ctx.arc(ix - side * 4 * s, ey - 3 * s, 2.5 * s, 0, Math.PI * 2); ctx.fill()
    ctx.restore()

    // Eyelashes
    ctx.strokeStyle = '#1a0b12'; ctx.lineWidth = 3.5 * s; ctx.lineCap = 'round'
    ctx.beginPath(); ctx.moveTo(ex - side * ew * 1.1, ey + 1 * s)
    ctx.bezierCurveTo(ex - side * ew * 0.5, ey - eh * 1.6, ex + side * ew * 0.5, ey - eh * 1.6, ex + side * ew * 1.2, ey + 2 * s)
    ctx.stroke()
  })
}

function draw3DNose(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  const ny = fcy + 30 * s
  const nlg = ctx.createRadialGradient(cx, ny - 2 * s, 0, cx, ny, 6 * s)
  nlg.addColorStop(0, rgba('#ffffff', 0.6)); nlg.addColorStop(1, rgba('#ffffff', 0))
  ctx.fillStyle = nlg; ctx.beginPath(); ctx.arc(cx, ny - 2 * s, 6 * s, 0, Math.PI * 2); ctx.fill()
}

function drawBlush(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, bc: string) {
  ;[-1, 1].forEach(side => {
    const bx = cx + side * 45 * s, by = fcy + 22 * s
    const bg = ctx.createRadialGradient(bx, by, 2 * s, bx, by, 28 * s)
    bg.addColorStop(0, rgba(bc, 0.4)); bg.addColorStop(1, rgba(bc, 0))
    ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(bx, by, 25 * s, 15 * s, side * -0.1, 0, Math.PI * 2); ctx.fill()
  })
}

function drawGlossyLips(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, lc: string) {
  const ly = fcy + 55 * s
  const log = ctx.createLinearGradient(cx, ly - 8 * s, cx, ly + 12 * s)
  log.addColorStop(0, darken(lc, 10)); log.addColorStop(0.4, lc); log.addColorStop(1, darken(lc, 25))
  
  ctx.fillStyle = log
  // Upper Lip
  ctx.beginPath(); ctx.moveTo(cx - 20 * s, ly)
  ctx.bezierCurveTo(cx - 10 * s, ly - 8 * s, cx - 5 * s, ly - 10 * s, cx, ly - 4 * s)
  ctx.bezierCurveTo(cx + 5 * s, ly - 10 * s, cx + 10 * s, ly - 8 * s, cx + 20 * s, ly)
  ctx.bezierCurveTo(cx + 10 * s, ly + 2 * s, cx - 10 * s, ly + 2 * s, cx - 20 * s, ly); ctx.fill()
  
  // Lower Lip
  ctx.beginPath(); ctx.moveTo(cx - 20 * s, ly)
  ctx.bezierCurveTo(cx - 15 * s, ly + 14 * s, cx + 15 * s, ly + 14 * s, cx + 20 * s, ly)
  ctx.bezierCurveTo(cx + 10 * s, ly + 4 * s, cx - 10 * s, ly + 4 * s, cx - 20 * s, ly); ctx.fill()
  
  // Center
  ctx.strokeStyle = rgba(darken(lc, 40), 0.7); ctx.lineWidth = 1 * s
  ctx.beginPath(); ctx.moveTo(cx - 20 * s, ly)
  ctx.bezierCurveTo(cx - 10 * s, ly + 3 * s, cx + 10 * s, ly + 3 * s, cx + 20 * s, ly); ctx.stroke()
}

function drawFrontHairWave(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, hc: string, hl: string) {
  const ht = fcy - 70 * s
  const bg = ctx.createLinearGradient(cx - 80 * s, ht, cx + 80 * s, fcy + 100 * s)
  bg.addColorStop(0, lighten(hc, 10)); bg.addColorStop(0.5, hc); bg.addColorStop(1, darken(hc, 30))
  
  ctx.fillStyle = bg
  ;[-1, 1].forEach(dir => {
    ctx.beginPath(); ctx.moveTo(cx + dir * -30 * s, ht)
    ctx.bezierCurveTo(cx + dir * -60 * s, ht + 20 * s, cx + dir * -80 * s, fcy + 60 * s, cx + dir * -50 * s, fcy + 150 * s)
    ctx.bezierCurveTo(cx + dir * -80 * s, fcy + 100 * s, cx + dir * -90 * s, fcy, cx + dir * -30 * s, ht); ctx.fill()
  })
}

function drawBeanie(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, baseColor: string) {
  const hatY = fcy - 70 * s
  const hatGrad = ctx.createLinearGradient(cx - 80 * s, hatY - 60 * s, cx + 80 * s, hatY)
  
  // Adapt beanie color based on outfit color to maintain aesthetics
  const hcDark = darken(baseColor, 20)
  const hcMid = baseColor
  
  hatGrad.addColorStop(0, lighten(hcMid, 10))
  hatGrad.addColorStop(0.5, hcMid)
  hatGrad.addColorStop(1, hcDark)
  
  ctx.fillStyle = hatGrad
  ctx.beginPath(); ctx.moveTo(cx - 85 * s, hatY + 10 * s)
  ctx.bezierCurveTo(cx - 90 * s, hatY - 50 * s, cx - 40 * s, hatY - 90 * s, cx, hatY - 90 * s)
  ctx.bezierCurveTo(cx + 40 * s, hatY - 90 * s, cx + 90 * s, hatY - 50 * s, cx + 85 * s, hatY + 10 * s)
  ctx.bezierCurveTo(cx + 40 * s, hatY - 10 * s, cx - 40 * s, hatY - 10 * s, cx - 85 * s, hatY + 10 * s); ctx.fill()
}

// ══════════════════════════════════════════════════════════
// React Component
// ══════════════════════════════════════════════════════════
export default function AvatarRenderer3D({
  config,
  size = 320,
  showBg = true,
  autoRotate = false,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rafRef = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    try {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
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
        let t = 0
        const loop = () => {
          t += 0.015
          ctx.save()
          ctx.translate(Math.sin(t) * 1.5, Math.cos(t * 0.8) * 1.5)
          drawAvatar(ctx, config, W, H, showBg)
          ctx.restore()
          rafRef.current = requestAnimationFrame(loop)
        }
        loop()
      } else {
        drawAvatar(ctx, config, W, H, showBg)
      }

      return () => cancelAnimationFrame(rafRef.current)
    } catch (e) {
      console.error('AvatarRenderer3D rendering error:', e)
    }
  }, [config, size, autoRotate, showBg])

  return (
    <canvas
      ref={canvasRef}
      style={{
        display: 'block',
        borderRadius: size * 0.04,
        imageRendering: 'auto',
        boxShadow: showBg ? '0 10px 30px rgba(0,0,0,0.1)' : 'none'
      }}
    />
  )
}
