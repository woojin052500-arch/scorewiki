'use client'
/**
 * AvatarRenderer3D.tsx
 * High-fidelity Canvas 2D Renderer for a Zepeto-style avatar.
 * Hardcoded to match the specific reference (Beanie, Long Wavy Hair, Black Hoodie).
 */

import { useEffect, useRef } from 'react'
import type { AvatarConfig } from './AvatarConfig'

interface Props {
  config: AvatarConfig
  size?: number
  showBg?: boolean
}

// ── Color Utilities ───────────────────────────────────────────
function hexToRgb(h?: string) {
  if (!h || typeof h !== 'string') return { r: 255, g: 240, b: 236 } // Pale skin default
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

// ── Main Render ───────────────────────────────────────────────
function drawAvatar(ctx: CanvasRenderingContext2D, W: number, H: number, showBg: boolean) {
  ctx.clearRect(0, 0, W, H)

  const s = W / 400
  const cx = W / 2
  const fcy = H * 0.42 // Face center slightly higher to show long hair

  // Hardcoded Palette based on reference image
  const sk = '#fff0ec' // Very pale skin
  const hc = '#3e2723' // Dark brown hair
  const ec = '#1a1110' // Deep dark eyes
  const lc = '#e57373' // Soft pink/red lips
  const oc = '#1c1c1e' // Black hoodie/beanie

  if (showBg) {
    const bgG = ctx.createLinearGradient(0, 0, 0, H)
    bgG.addColorStop(0, '#f8f9fa')
    bgG.addColorStop(1, '#e9ecef')
    ctx.fillStyle = bgG
    ctx.fillRect(0, 0, W, H)
  }

  // 1. Long Wavy Back Hair
  drawLongWavyHair(ctx, cx, fcy, s, hc, H)
  
  // 2. Neck & Body (Black Hoodie)
  drawNeck(ctx, cx, fcy, s, sk)
  drawBlackHoodie(ctx, cx, fcy, s, oc, H)
  
  // 3. Face Base
  drawVLineFace(ctx, cx, fcy, s, sk)
  drawEars(ctx, cx, fcy, s, sk)
  
  // 4. Facial Features
  drawEyebrows(ctx, cx, fcy, s, hc)
  drawDetailedEyes(ctx, cx, fcy, s, ec, sk)
  drawNose(ctx, cx, fcy, s)
  drawGlossyLips(ctx, cx, fcy, s, lc)
  
  // 5. Forefront: Bangs and Beanie
  drawBangs(ctx, cx, fcy, s, hc)
  drawBeanie(ctx, cx, fcy, s, oc)
}

// ── Rendering Modules ─────────────────────────────────────────

function drawLongWavyHair(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, hc: string, H: number) {
  const bot = H + 50 * s
  
  // Left wave
  const lgL = ctx.createLinearGradient(cx - 160 * s, fcy, cx - 40 * s, bot)
  lgL.addColorStop(0, lighten(hc, 15)); lgL.addColorStop(0.5, hc); lgL.addColorStop(1, darken(hc, 20))
  
  ctx.fillStyle = lgL
  ctx.beginPath()
  ctx.moveTo(cx - 40 * s, fcy - 100 * s)
  ctx.bezierCurveTo(cx - 180 * s, fcy - 50 * s, cx - 180 * s, fcy + 100 * s, cx - 120 * s, fcy + 150 * s)
  ctx.bezierCurveTo(cx - 80 * s, fcy + 180 * s, cx - 160 * s, fcy + 250 * s, cx - 100 * s, bot)
  ctx.lineTo(cx - 40 * s, bot)
  ctx.fill()

  // Right wave
  const lgR = ctx.createLinearGradient(cx + 40 * s, fcy, cx + 160 * s, bot)
  lgR.addColorStop(0, lighten(hc, 15)); lgR.addColorStop(0.5, hc); lgR.addColorStop(1, darken(hc, 20))
  
  ctx.fillStyle = lgR
  ctx.beginPath()
  ctx.moveTo(cx + 40 * s, fcy - 100 * s)
  ctx.bezierCurveTo(cx + 180 * s, fcy - 50 * s, cx + 180 * s, fcy + 100 * s, cx + 120 * s, fcy + 150 * s)
  ctx.bezierCurveTo(cx + 80 * s, fcy + 180 * s, cx + 160 * s, fcy + 250 * s, cx + 100 * s, bot)
  ctx.lineTo(cx + 40 * s, bot)
  ctx.fill()
}

function drawNeck(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  const nt = fcy + 60 * s, nb = fcy + 130 * s
  const ng = ctx.createLinearGradient(cx - 25 * s, 0, cx + 25 * s, 0)
  ng.addColorStop(0, darken(sk, 25)); ng.addColorStop(0.5, sk); ng.addColorStop(1, darken(sk, 30))
  
  ctx.fillStyle = ng
  ctx.beginPath()
  ctx.moveTo(cx - 20 * s, nt)
  ctx.lineTo(cx - 25 * s, nb)
  ctx.lineTo(cx + 25 * s, nb)
  ctx.lineTo(cx + 20 * s, nt)
  ctx.fill()
}

function drawBlackHoodie(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, oc: string, H: number) {
  const bt = fcy + 110 * s
  const og = ctx.createLinearGradient(cx - 160 * s, bt, cx + 160 * s, H)
  og.addColorStop(0, lighten(oc, 15)); og.addColorStop(0.4, oc); og.addColorStop(1, darken(oc, 15))
  
  ctx.fillStyle = og
  ctx.beginPath()
  ctx.moveTo(cx - 180 * s, H)
  ctx.bezierCurveTo(cx - 150 * s, bt + 40 * s, cx - 80 * s, bt + 10 * s, cx - 30 * s, bt + 20 * s)
  ctx.lineTo(cx, bt + 70 * s) // V-neck zipper line
  ctx.lineTo(cx + 30 * s, bt + 20 * s)
  ctx.bezierCurveTo(cx + 80 * s, bt + 10 * s, cx + 150 * s, bt + 40 * s, cx + 180 * s, H)
  ctx.fill()

  // Draw hoodie wrinkles/folds
  ctx.strokeStyle = '#0a0a0c'
  ctx.lineWidth = 3 * s
  ctx.beginPath()
  ctx.moveTo(cx - 40 * s, bt + 30 * s); ctx.lineTo(cx - 60 * s, H)
  ctx.moveTo(cx + 40 * s, bt + 30 * s); ctx.lineTo(cx + 60 * s, H)
  ctx.stroke()
}

function drawVLineFace(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  const sg = ctx.createRadialGradient(cx, fcy, 10 * s, cx, fcy, 110 * s)
  sg.addColorStop(0, lighten(sk, 10))
  sg.addColorStop(0.5, sk)
  sg.addColorStop(1, darken(sk, 15))

  ctx.fillStyle = sg
  ctx.beginPath()
  ctx.moveTo(cx - 60 * s, fcy - 40 * s)
  ctx.bezierCurveTo(cx - 40 * s, fcy - 70 * s, cx + 40 * s, fcy - 70 * s, cx + 60 * s, fcy - 40 * s)
  // Sharp V-line jaw
  ctx.bezierCurveTo(cx + 65 * s, fcy + 30 * s, cx + 40 * s, fcy + 85 * s, cx, fcy + 100 * s)
  ctx.bezierCurveTo(cx - 40 * s, fcy + 85 * s, cx - 65 * s, fcy + 30 * s, cx - 60 * s, fcy - 40 * s)
  ctx.fill()
}

function drawEars(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  ;[-1, 1].forEach(dir => {
    ctx.fillStyle = darken(sk, 15)
    ctx.beginPath()
    ctx.ellipse(cx + dir * 62 * s, fcy + 5 * s, 8 * s, 15 * s, dir * 0.1, 0, Math.PI * 2)
    ctx.fill()
  })
}

function drawEyebrows(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, hc: string) {
  ;[-1, 1].forEach(dir => {
    ctx.strokeStyle = darken(hc, 10)
    ctx.lineWidth = 3.5 * s
    ctx.lineCap = 'round'
    ctx.beginPath()
    const bx = cx + dir * 32 * s
    const by = fcy - 30 * s
    ctx.moveTo(bx - dir * 20 * s, by)
    ctx.bezierCurveTo(bx, by - 5 * s, bx + dir * 15 * s, by - 4 * s, bx + dir * 22 * s, by + 4 * s)
    ctx.stroke()
  })
}

function drawDetailedEyes(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, ec: string, sk: string) {
  ;[-1, 1].forEach(dir => {
    const ex = cx + dir * 32 * s
    const ey = fcy - 5 * s
    const ew = 16 * s
    const eh = 9 * s

    // Aegyosal (Under eye fat)
    ctx.fillStyle = rgba(darken(sk, 25), 0.5)
    ctx.beginPath(); ctx.ellipse(ex, ey + 12 * s, ew * 0.9, 2 * s, 0, 0, Math.PI * 2); ctx.fill()

    // Eye base path
    function eyePath() {
      ctx.beginPath()
      ctx.moveTo(ex - dir * ew, ey)
      ctx.bezierCurveTo(ex - dir * ew * 0.5, ey - eh * 1.5, ex + dir * ew * 0.5, ey - eh * 1.5, ex + dir * ew, ey)
      ctx.bezierCurveTo(ex + dir * ew * 0.5, ey + eh * 0.8, ex - dir * ew * 0.5, ey + eh * 0.5, ex - dir * ew, ey)
      ctx.closePath()
    }

    // Sclera
    ctx.save(); eyePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.clip()

    // Iris
    const ir = 9 * s
    const ix = ex + dir * 1 * s
    const ig = ctx.createRadialGradient(ix, ey + 2 * s, 1 * s, ix, ey, ir)
    ig.addColorStop(0, lighten(ec, 20)); ig.addColorStop(0.5, ec); ig.addColorStop(1, '#000')
    
    ctx.fillStyle = ig
    ctx.beginPath(); ctx.arc(ix, ey, ir, 0, Math.PI * 2); ctx.fill()

    // Pupil & Catchlights
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(ix, ey, 4 * s, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix - dir * 3 * s, ey - 3 * s, 2 * s, 0, Math.PI * 2); ctx.fill()
    ctx.restore()

    // Eyeliner & Lashes
    ctx.strokeStyle = '#111'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(ex - dir * ew * 1.1, ey)
    ctx.bezierCurveTo(ex - dir * ew * 0.5, ey - eh * 1.6, ex + dir * ew * 0.5, ey - eh * 1.6, ex + dir * ew * 1.2, ey + 2 * s)
    ctx.stroke()

    // Double eyelid
    ctx.strokeStyle = rgba(darken(sk, 30), 0.6); ctx.lineWidth = 1 * s
    ctx.beginPath()
    ctx.moveTo(ex - dir * ew * 0.8, ey - eh * 1.3)
    ctx.bezierCurveTo(ex, ey - eh * 1.8, ex + dir * ew * 0.8, ey - eh * 1.3, ex + dir * ew * 1.1, ey - eh * 0.4)
    ctx.stroke()
  })
}

function drawNose(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number) {
  const ny = fcy + 30 * s
  ctx.fillStyle = rgba('#fff', 0.5)
  ctx.beginPath(); ctx.arc(cx, ny, 4 * s, 0, Math.PI * 2); ctx.fill() // Tip highlight
}

function drawGlossyLips(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, lc: string) {
  const ly = fcy + 55 * s
  ctx.fillStyle = lc
  
  // Plump Upper Lip
  ctx.beginPath()
  ctx.moveTo(cx - 16 * s, ly)
  ctx.bezierCurveTo(cx - 8 * s, ly - 6 * s, cx - 3 * s, ly - 8 * s, cx, ly - 3 * s)
  ctx.bezierCurveTo(cx + 3 * s, ly - 8 * s, cx + 8 * s, ly - 6 * s, cx + 16 * s, ly)
  ctx.fill()

  // Plump Lower Lip
  ctx.beginPath()
  ctx.moveTo(cx - 16 * s, ly)
  ctx.bezierCurveTo(cx - 10 * s, ly + 10 * s, cx + 10 * s, ly + 10 * s, cx + 16 * s, ly)
  ctx.fill()

  // Middle parting
  ctx.strokeStyle = darken(lc, 30); ctx.lineWidth = 1.5 * s
  ctx.beginPath(); ctx.moveTo(cx - 16 * s, ly)
  ctx.bezierCurveTo(cx - 5 * s, ly + 2 * s, cx + 5 * s, ly + 2 * s, cx + 16 * s, ly); ctx.stroke()

  // Gloss
  ctx.fillStyle = rgba('#fff', 0.6)
  ctx.beginPath(); ctx.ellipse(cx, ly + 4 * s, 6 * s, 2 * s, 0, 0, Math.PI * 2); ctx.fill()
}

function drawBangs(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, hc: string) {
  const ht = fcy - 60 * s
  ctx.fillStyle = hc
  
  // Soft, swept bangs covering forehead slightly
  ;[-1, 1].forEach(dir => {
    ctx.beginPath()
    ctx.moveTo(cx, ht)
    ctx.bezierCurveTo(cx + dir * 30 * s, ht + 20 * s, cx + dir * 50 * s, fcy - 10 * s, cx + dir * 70 * s, fcy + 30 * s)
    ctx.bezierCurveTo(cx + dir * 80 * s, ht, cx + dir * 40 * s, ht - 20 * s, cx, ht)
    ctx.fill()
  })
}

function drawBeanie(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, oc: string) {
  const hatY = fcy - 60 * s
  const hatGrad = ctx.createLinearGradient(0, hatY - 80 * s, 0, hatY)
  hatGrad.addColorStop(0, lighten(oc, 10))
  hatGrad.addColorStop(1, darken(oc, 10))
  
  ctx.fillStyle = hatGrad
  
  // Beanie Top Dome
  ctx.beginPath()
  ctx.moveTo(cx - 75 * s, hatY + 10 * s)
  ctx.bezierCurveTo(cx - 80 * s, hatY - 70 * s, cx - 40 * s, hatY - 110 * s, cx, hatY - 110 * s)
  ctx.bezierCurveTo(cx + 40 * s, hatY - 110 * s, cx + 80 * s, hatY - 70 * s, cx + 75 * s, hatY + 10 * s)
  ctx.bezierCurveTo(cx + 30 * s, hatY - 10 * s, cx - 30 * s, hatY - 10 * s, cx - 75 * s, hatY + 10 * s)
  ctx.fill()

  // Folded brim
  ctx.fillStyle = darken(oc, 15)
  ctx.beginPath()
  ctx.moveTo(cx - 78 * s, hatY + 12 * s)
  ctx.bezierCurveTo(cx - 30 * s, hatY - 12 * s, cx + 30 * s, hatY - 12 * s, cx + 78 * s, hatY + 12 * s)
  ctx.lineTo(cx + 82 * s, hatY + 30 * s)
  ctx.bezierCurveTo(cx + 30 * s, hatY + 10 * s, cx - 30 * s, hatY + 10 * s, cx - 82 * s, hatY + 30 * s)
  ctx.fill()

  // Ribbed knit texture lines
  ctx.strokeStyle = rgba('#000', 0.4); ctx.lineWidth = 1.5 * s
  for (let i = -60; i <= 60; i += 12) {
    ctx.beginPath()
    ctx.moveTo(cx + i * s, hatY - 90 * s)
    ctx.lineTo(cx + (i * 1.1) * s, hatY - 5 * s)
    ctx.stroke()
  }
}

// ── React Component ───────────────────────────────────────────
export default function AvatarRenderer3D({
  config,
  size = 320,
  showBg = true,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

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

    drawAvatar(ctx, W, H, showBg)
  }, [config, size, showBg])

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
