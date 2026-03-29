'use client'
/**
 * AvatarRenderer3D.tsx
 * Ultra-High Fidelity Canvas 2D Avatar (Pushing 2D limits to simulate 3D)
 * Includes fix for 'autoRotate' Vercel build error and extreme styling details
 * (e.g., Beanie heart pin, hair strands, glossy 3D lips, Aegyosal).
 */

import { useEffect, useRef } from 'react'
import type { AvatarConfig } from './AvatarConfig'

// [FIX] Added autoRotate to match your AvatarRenderer.tsx wrapper
interface Props {
  config: AvatarConfig
  size?: number
  showBg?: boolean
  autoRotate?: boolean 
}

// ── Color Utilities ───────────────────────────────────────────
function hexToRgb(h?: string) {
  if (!h || typeof h !== 'string') return { r: 255, g: 240, b: 236 }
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
  const fcy = H * 0.42 

  // Hardcoded Palette based on exact reference image vibe
  const sk = '#fff2ef' // Very pale, slightly pinkish skin
  const hc = '#2a1a15' // Deep espresso brown hair
  const ec = '#120b0a' // Deep dark eyes
  const lc = '#f26a79' // Vivid glossy cherry lips
  const oc = '#161618' // Black hoodie/beanie
  const blush = '#ffb3ba'

  if (showBg) {
    const bgG = ctx.createLinearGradient(0, 0, 0, H)
    bgG.addColorStop(0, '#f5f6f8')
    bgG.addColorStop(1, '#e4e6eb')
    ctx.fillStyle = bgG
    ctx.fillRect(0, 0, W, H)
  }

  // Render Pipeline (Bottom to Top)
  drawLongWavyHair(ctx, cx, fcy, s, hc, H)
  drawNeck(ctx, cx, fcy, s, sk)
  drawBlackHoodie(ctx, cx, fcy, s, oc, H)
  drawVLineFace(ctx, cx, fcy, s, sk)
  drawEars(ctx, cx, fcy, s, sk)
  
  // Features
  drawEyebrows(ctx, cx, fcy, s, hc)
  drawDetailedEyes(ctx, cx, fcy, s, ec, sk)
  drawNose(ctx, cx, fcy, s)
  drawBlush(ctx, cx, fcy, s, blush)
  drawGlossyLips(ctx, cx, fcy, s, lc)
  
  // Forefront
  drawBangs(ctx, cx, fcy, s, hc)
  drawBeanieWithHeart(ctx, cx, fcy, s, oc)
}

// ── Rendering Modules ─────────────────────────────────────────

function drawLongWavyHair(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, hc: string, H: number) {
  const bot = H + 60 * s
  
  ;[-1, 1].forEach(dir => {
    // Base hair volume
    const lg = ctx.createLinearGradient(cx + dir * 40 * s, fcy, cx + dir * 180 * s, bot)
    lg.addColorStop(0, lighten(hc, 20))
    lg.addColorStop(0.3, hc)
    lg.addColorStop(1, darken(hc, 25))
    
    ctx.fillStyle = lg
    ctx.beginPath()
    ctx.moveTo(cx + dir * 40 * s, fcy - 100 * s)
    ctx.bezierCurveTo(cx + dir * 190 * s, fcy - 60 * s, cx + dir * 170 * s, fcy + 80 * s, cx + dir * 120 * s, fcy + 160 * s)
    ctx.bezierCurveTo(cx + dir * 90 * s, fcy + 200 * s, cx + dir * 170 * s, fcy + 260 * s, cx + dir * 110 * s, bot)
    ctx.lineTo(cx + dir * 30 * s, bot)
    ctx.fill()

    // Add hair strands for 3D texture
    ctx.strokeStyle = rgba(lighten(hc, 35), 0.15)
    ctx.lineWidth = 1.5 * s
    for(let i=0; i<5; i++) {
      ctx.beginPath()
      ctx.moveTo(cx + dir * (60 + i*15) * s, fcy - 40 * s)
      ctx.bezierCurveTo(cx + dir * (120 + i*10) * s, fcy + 50 * s, cx + dir * (70 + i*5) * s, fcy + 150 * s, cx + dir * (100 + i*10) * s, bot)
      ctx.stroke()
    }
  })
}

function drawNeck(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  const nt = fcy + 60 * s, nb = fcy + 130 * s
  const ng = ctx.createLinearGradient(cx - 25 * s, 0, cx + 25 * s, 0)
  ng.addColorStop(0, darken(sk, 40)); ng.addColorStop(0.5, sk); ng.addColorStop(1, darken(sk, 45))
  
  ctx.fillStyle = ng
  ctx.beginPath()
  ctx.moveTo(cx - 18 * s, nt)
  ctx.lineTo(cx - 24 * s, nb)
  ctx.lineTo(cx + 24 * s, nb)
  ctx.lineTo(cx + 18 * s, nt)
  ctx.fill()

  // Collarbone shadow
  ctx.strokeStyle = rgba(darken(sk, 50), 0.2)
  ctx.lineWidth = 1.5 * s
  ctx.beginPath()
  ctx.moveTo(cx - 20 * s, nb - 10 * s); ctx.lineTo(cx - 5 * s, nb - 5 * s)
  ctx.moveTo(cx + 20 * s, nb - 10 * s); ctx.lineTo(cx + 5 * s, nb - 5 * s)
  ctx.stroke()
}

function drawBlackHoodie(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, oc: string, H: number) {
  const bt = fcy + 110 * s
  const og = ctx.createLinearGradient(cx - 160 * s, bt, cx + 160 * s, H)
  og.addColorStop(0, lighten(oc, 20)); og.addColorStop(0.5, oc); og.addColorStop(1, darken(oc, 15))
  
  // Add slight drop shadow behind hoodie
  ctx.shadowColor = 'rgba(0,0,0,0.4)'
  ctx.shadowBlur = 10 * s
  ctx.shadowOffsetY = 5 * s

  ctx.fillStyle = og
  ctx.beginPath()
  ctx.moveTo(cx - 180 * s, H)
  // Left shoulder & hood
  ctx.bezierCurveTo(cx - 160 * s, bt + 30 * s, cx - 80 * s, bt + 5 * s, cx - 25 * s, bt + 20 * s)
  ctx.lineTo(cx, bt + 80 * s) // Deep V-neck zipper
  ctx.lineTo(cx + 25 * s, bt + 20 * s)
  // Right shoulder
  ctx.bezierCurveTo(cx + 80 * s, bt + 5 * s, cx + 160 * s, bt + 30 * s, cx + 180 * s, H)
  ctx.fill()

  // Reset shadow
  ctx.shadowColor = 'transparent'
  ctx.shadowBlur = 0

  // Hoodie folds
  ctx.strokeStyle = '#050505'
  ctx.lineWidth = 2.5 * s
  ctx.beginPath()
  ctx.moveTo(cx - 35 * s, bt + 35 * s); ctx.bezierCurveTo(cx - 45 * s, bt + 80 * s, cx - 55 * s, H - 20 * s, cx - 65 * s, H)
  ctx.moveTo(cx + 35 * s, bt + 35 * s); ctx.bezierCurveTo(cx + 45 * s, bt + 80 * s, cx + 55 * s, H - 20 * s, cx + 65 * s, H)
  ctx.stroke()
}

function drawVLineFace(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  const sg = ctx.createRadialGradient(cx, fcy - 10 * s, 10 * s, cx, fcy, 110 * s)
  sg.addColorStop(0, lighten(sk, 15)) // Bright T-zone
  sg.addColorStop(0.5, sk)
  sg.addColorStop(1, darken(sk, 20))  // Jaw contouring

  ctx.fillStyle = sg
  ctx.beginPath()
  ctx.moveTo(cx - 62 * s, fcy - 40 * s)
  ctx.bezierCurveTo(cx - 40 * s, fcy - 75 * s, cx + 40 * s, fcy - 75 * s, cx + 62 * s, fcy - 40 * s)
  // Perfect V-line
  ctx.bezierCurveTo(cx + 65 * s, fcy + 30 * s, cx + 42 * s, fcy + 85 * s, cx, fcy + 102 * s)
  ctx.bezierCurveTo(cx - 42 * s, fcy + 85 * s, cx - 65 * s, fcy + 30 * s, cx - 62 * s, fcy - 40 * s)
  ctx.fill()
}

function drawEars(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  ;[-1, 1].forEach(dir => {
    ctx.fillStyle = darken(sk, 20)
    ctx.beginPath()
    ctx.ellipse(cx + dir * 64 * s, fcy + 5 * s, 7 * s, 14 * s, dir * 0.15, 0, Math.PI * 2)
    ctx.fill()
  })
}

function drawEyebrows(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, hc: string) {
  ;[-1, 1].forEach(dir => {
    const bg = ctx.createLinearGradient(cx + dir * 15 * s, 0, cx + dir * 45 * s, 0)
    bg.addColorStop(0, rgba(darken(hc, 20), 0.2))
    bg.addColorStop(0.5, darken(hc, 20))
    bg.addColorStop(1, rgba(darken(hc, 20), 0.1))

    ctx.strokeStyle = bg
    ctx.lineWidth = 3.5 * s
    ctx.lineCap = 'round'
    ctx.beginPath()
    const bx = cx + dir * 32 * s
    const by = fcy - 30 * s
    // Soft straight Korean-style eyebrow
    ctx.moveTo(bx - dir * 18 * s, by)
    ctx.bezierCurveTo(bx, by - 3 * s, bx + dir * 12 * s, by - 3 * s, bx + dir * 22 * s, by + 3 * s)
    ctx.stroke()
  })
}

function drawDetailedEyes(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, ec: string, sk: string) {
  ;[-1, 1].forEach(dir => {
    const ex = cx + dir * 32 * s
    const ey = fcy - 3 * s
    const ew = 16 * s
    const eh = 9 * s

    // 1. Aegyosal (Under-eye fat shadow & highlight)
    ctx.fillStyle = rgba(darken(sk, 35), 0.4)
    ctx.beginPath(); ctx.ellipse(ex, ey + 13 * s, ew * 0.85, 2 * s, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = rgba('#ffffff', 0.5)
    ctx.beginPath(); ctx.ellipse(ex, ey + 9 * s, ew * 0.7, 1.5 * s, 0, 0, Math.PI * 2); ctx.fill()

    // 2. Eyeshadow
    const es = ctx.createRadialGradient(ex, ey - 5 * s, 2 * s, ex, ey, 20 * s)
    es.addColorStop(0, rgba('#c48982', 0.5)); es.addColorStop(1, rgba('#c48982', 0))
    ctx.fillStyle = es
    ctx.beginPath(); ctx.ellipse(ex + dir * 4 * s, ey - 4 * s, ew * 1.5, eh * 2, 0, 0, Math.PI * 2); ctx.fill()

    // Eye base path
    function eyePath() {
      ctx.beginPath()
      ctx.moveTo(ex - dir * ew, ey)
      ctx.bezierCurveTo(ex - dir * ew * 0.5, ey - eh * 1.6, ex + dir * ew * 0.5, ey - eh * 1.6, ex + dir * ew, ey)
      ctx.bezierCurveTo(ex + dir * ew * 0.5, ey + eh * 0.8, ex - dir * ew * 0.5, ey + eh * 0.5, ex - dir * ew, ey)
      ctx.closePath()
    }

    // 3. Sclera
    ctx.save(); eyePath(); ctx.fillStyle = '#fcfbfa'; ctx.fill(); ctx.clip()

    // 4. Iris (Big and deep)
    const ir = 9.5 * s
    const ix = ex + dir * 1 * s
    const ig = ctx.createRadialGradient(ix, ey + 2 * s, 1 * s, ix, ey, ir)
    ig.addColorStop(0, lighten(ec, 30)); ig.addColorStop(0.6, ec); ig.addColorStop(1, '#000')
    
    ctx.fillStyle = ig
    ctx.beginPath(); ctx.arc(ix, ey, ir, 0, Math.PI * 2); ctx.fill()

    // 5. Pupil & Catchlights
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(ix, ey, 4.5 * s, 0, Math.PI * 2); ctx.fill()
    // Sharp white reflection
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ix - dir * 3.5 * s, ey - 3.5 * s, 2.2 * s, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.arc(ix + dir * 3 * s, ey + 3 * s, 1.2 * s, 0, Math.PI * 2); ctx.fill()
    ctx.restore() // End clip

    // 6. Eyeliner & Lashes
    ctx.strokeStyle = '#050202'; ctx.lineWidth = 3.5 * s; ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(ex - dir * ew * 1.1, ey + 1 * s)
    ctx.bezierCurveTo(ex - dir * ew * 0.5, ey - eh * 1.7, ex + dir * ew * 0.5, ey - eh * 1.7, ex + dir * ew * 1.25, ey + 2 * s)
    ctx.stroke()

    // Under lash line
    ctx.strokeStyle = rgba('#050202', 0.4); ctx.lineWidth = 1 * s
    ctx.beginPath()
    ctx.moveTo(ex - dir * ew * 0.8, ey + eh * 0.6)
    ctx.bezierCurveTo(ex, ey + eh * 0.9, ex + dir * ew * 0.8, ey + eh * 0.4, ex + dir * ew, ey); ctx.stroke()

    // 7. Double eyelid
    ctx.strokeStyle = rgba(darken(sk, 45), 0.5); ctx.lineWidth = 1.2 * s
    ctx.beginPath()
    ctx.moveTo(ex - dir * ew * 0.8, ey - eh * 1.4)
    ctx.bezierCurveTo(ex, ey - eh * 2.0, ex + dir * ew * 0.8, ey - eh * 1.4, ex + dir * ew * 1.1, ey - eh * 0.3)
    ctx.stroke()
  })
}

function drawNose(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number) {
  const ny = fcy + 32 * s
  // Cute button nose highlight
  ctx.fillStyle = rgba('#ffffff', 0.7)
  ctx.beginPath(); ctx.arc(cx, ny, 3.5 * s, 0, Math.PI * 2); ctx.fill()
  
  // Subtle bridge highlight
  const bg = ctx.createLinearGradient(0, fcy - 5 * s, 0, ny - 5 * s)
  bg.addColorStop(0, rgba('#fff', 0)); bg.addColorStop(0.5, rgba('#fff', 0.4)); bg.addColorStop(1, rgba('#fff', 0))
  ctx.fillStyle = bg; ctx.fillRect(cx - 2 * s, fcy - 5 * s, 4 * s, 30 * s)
}

function drawBlush(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, bc: string) {
  ;[-1, 1].forEach(dir => {
    const bg = ctx.createRadialGradient(cx + dir * 42 * s, fcy + 20 * s, 2 * s, cx + dir * 42 * s, fcy + 20 * s, 25 * s)
    bg.addColorStop(0, rgba(bc, 0.4)); bg.addColorStop(1, rgba(bc, 0))
    ctx.fillStyle = bg
    ctx.beginPath(); ctx.ellipse(cx + dir * 42 * s, fcy + 20 * s, 22 * s, 14 * s, dir * -0.1, 0, Math.PI * 2); ctx.fill()
  })
}

function drawGlossyLips(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, lc: string) {
  const ly = fcy + 58 * s
  
  // Gradient for 3D plumpness
  const log = ctx.createLinearGradient(cx, ly - 8 * s, cx, ly + 12 * s)
  log.addColorStop(0, darken(lc, 15)); log.addColorStop(0.4, lc); log.addColorStop(1, darken(lc, 30))
  ctx.fillStyle = log
  
  // Plump Upper Lip (Overlip style)
  ctx.beginPath()
  ctx.moveTo(cx - 18 * s, ly)
  ctx.bezierCurveTo(cx - 8 * s, ly - 8 * s, cx - 4 * s, ly - 9 * s, cx, ly - 4 * s) // Cupid's bow
  ctx.bezierCurveTo(cx + 4 * s, ly - 9 * s, cx + 8 * s, ly - 8 * s, cx + 18 * s, ly)
  ctx.bezierCurveTo(cx + 8 * s, ly + 1 * s, cx - 8 * s, ly + 1 * s, cx - 18 * s, ly)
  ctx.fill()

  // Plump Lower Lip
  ctx.beginPath()
  ctx.moveTo(cx - 18 * s, ly)
  ctx.bezierCurveTo(cx - 12 * s, ly + 13 * s, cx + 12 * s, ly + 13 * s, cx + 18 * s, ly)
  ctx.bezierCurveTo(cx + 8 * s, ly + 2 * s, cx - 8 * s, ly + 2 * s, cx - 18 * s, ly)
  ctx.fill()

  // Dark middle parting line
  ctx.strokeStyle = rgba(darken(lc, 40), 0.8); ctx.lineWidth = 1.2 * s
  ctx.beginPath(); ctx.moveTo(cx - 18 * s, ly)
  ctx.bezierCurveTo(cx - 6 * s, ly + 2.5 * s, cx + 6 * s, ly + 2.5 * s, cx + 18 * s, ly); ctx.stroke()

  // High gloss reflection (The Zepeto lip signature)
  ctx.fillStyle = rgba('#ffffff', 0.85)
  ctx.beginPath(); ctx.ellipse(cx, ly + 5 * s, 7 * s, 2.5 * s, 0, 0, Math.PI * 2); ctx.fill()
}

function drawBangs(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, hc: string) {
  const ht = fcy - 65 * s
  const grad = ctx.createLinearGradient(0, ht - 20 * s, 0, fcy)
  grad.addColorStop(0, lighten(hc, 15)); grad.addColorStop(1, darken(hc, 10))
  ctx.fillStyle = grad
  
  // Elegant swept bangs framing the face
  ;[-1, 1].forEach(dir => {
    ctx.beginPath()
    ctx.moveTo(cx, ht)
    ctx.bezierCurveTo(cx + dir * 35 * s, ht + 15 * s, cx + dir * 60 * s, fcy - 10 * s, cx + dir * 75 * s, fcy + 40 * s)
    ctx.bezierCurveTo(cx + dir * 85 * s, ht, cx + dir * 45 * s, ht - 25 * s, cx, ht)
    ctx.fill()
  })

  // A few stray bang strands over the forehead
  ctx.strokeStyle = hc; ctx.lineWidth = 2 * s; ctx.lineCap = 'round'
  ;[-15, 15].forEach(offset => {
    ctx.beginPath()
    ctx.moveTo(cx + offset * s, ht)
    ctx.bezierCurveTo(cx + (offset - 5) * s, ht + 20 * s, cx + (offset + 5) * s, ht + 40 * s, cx + (offset - 10) * s, ht + 50 * s)
    ctx.stroke()
  })
}

function drawBeanieWithHeart(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, oc: string) {
  const hatY = fcy - 65 * s
  
  // Deep black gradient
  const hatGrad = ctx.createLinearGradient(0, hatY - 90 * s, 0, hatY)
  hatGrad.addColorStop(0, lighten(oc, 15))
  hatGrad.addColorStop(1, darken(oc, 15))
  ctx.fillStyle = hatGrad
  
  // Beanie Dome
  ctx.beginPath()
  ctx.moveTo(cx - 80 * s, hatY + 10 * s)
  ctx.bezierCurveTo(cx - 85 * s, hatY - 70 * s, cx - 45 * s, hatY - 115 * s, cx, hatY - 115 * s)
  ctx.bezierCurveTo(cx + 45 * s, hatY - 115 * s, cx + 85 * s, hatY - 70 * s, cx + 80 * s, hatY + 10 * s)
  ctx.bezierCurveTo(cx + 30 * s, hatY - 10 * s, cx - 30 * s, hatY - 10 * s, cx - 80 * s, hatY + 10 * s)
  ctx.fill()

  // Folded brim
  const brimGrad = ctx.createLinearGradient(0, hatY - 20 * s, 0, hatY + 30 * s)
  brimGrad.addColorStop(0, lighten(oc, 20)); brimGrad.addColorStop(1, darken(oc, 20))
  ctx.fillStyle = brimGrad
  
  ctx.beginPath()
  ctx.moveTo(cx - 83 * s, hatY + 12 * s)
  ctx.bezierCurveTo(cx - 30 * s, hatY - 12 * s, cx + 30 * s, hatY - 12 * s, cx + 83 * s, hatY + 12 * s)
  ctx.lineTo(cx + 87 * s, hatY + 32 * s)
  ctx.bezierCurveTo(cx + 30 * s, hatY + 12 * s, cx - 30 * s, hatY + 12 * s, cx - 87 * s, hatY + 32 * s)
  ctx.fill()

  // Knit texture
  ctx.strokeStyle = rgba('#000', 0.5); ctx.lineWidth = 1.5 * s
  for (let i = -65; i <= 65; i += 12) {
    ctx.beginPath(); ctx.moveTo(cx + i * s, hatY - 95 * s); ctx.lineTo(cx + (i * 1.05) * s, hatY - 5 * s); ctx.stroke()
  }

  // == SILVER HEART PIN ON BEANIE ==
  const hx = cx + 60 * s // Right side
  const hy = hatY + 5 * s
  
  ctx.save()
  ctx.translate(hx, hy)
  ctx.rotate(Math.PI / 6) // Tilt slightly
  
  // Silver metallic gradient
  const silver = ctx.createLinearGradient(-10 * s, -10 * s, 10 * s, 10 * s)
  silver.addColorStop(0, '#ffffff')
  silver.addColorStop(0.5, '#b0b5b9')
  silver.addColorStop(1, '#606569')

  ctx.strokeStyle = silver
  ctx.lineWidth = 3.5 * s
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Draw Heart Path
  ctx.beginPath()
  ctx.moveTo(0, 5 * s)
  ctx.bezierCurveTo(-10 * s, -5 * s, -12 * s, -12 * s, -5 * s, -12 * s)
  ctx.bezierCurveTo(0, -12 * s, 0, -6 * s, 0, -6 * s)
  ctx.bezierCurveTo(0, -6 * s, 0, -12 * s, 5 * s, -12 * s)
  ctx.bezierCurveTo(12 * s, -12 * s, 10 * s, -5 * s, 0, 5 * s)
  ctx.stroke()
  
  ctx.restore()
}

// ── React Component ───────────────────────────────────────────
export default function AvatarRenderer3D({
  config,
  size = 320,
  showBg = true,
  autoRotate = true, // [FIX] Now properly typed and received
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

    // Animation Loop
    if (autoRotate) {
      let time = 0
      const loop = () => {
        time += 0.03
        ctx.save()
        ctx.clearRect(0, 0, W, H)
        // Gentle floating/breathing effect
        ctx.translate(0, Math.sin(time) * 2) 
        drawAvatar(ctx, W, H, showBg)
        ctx.restore()
        rafRef.current = requestAnimationFrame(loop)
      }
      loop()
    } else {
      drawAvatar(ctx, W, H, showBg)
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
