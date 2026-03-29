'use client'
/**
 * AvatarRenderer3D.tsx
 * Zepeto-style 3D-like Canvas 2D Avatar Renderer
 * Highly detailed styling based on the provided reference image:
 * V-line face, detailed glossy lips, deep eyes with aegyosal, wavy hair, and a beanie.
 * Scale-based coordinate system (Base: W=400, H=520 -> s = W/400)
 */

import { useEffect, useRef } from 'react'

// You might need to adjust the import path based on your project structure
// import type { AvatarConfig } from './AvatarConfig'

export interface AvatarConfig {
  skin_color?: string
  hair_color?: string
  hair_highlight?: string
  eye_color?: string
  eyeshadow_color?: string
  lip_color?: string
  blush_color?: string
  outfit_color?: string
  bg_value?: string
  eyebrow_style?: 'thin' | 'normal' | 'thick'
}

interface Props {
  config: AvatarConfig
  size?: number
  showBg?: boolean
  autoRotate?: boolean
}

// ── Color Utilities (Robust error prevention) ─────────────────
function hexRgb(h?: string) {
  if (!h || typeof h !== 'string') return { r: 255, g: 220, b: 200 } // fallback skin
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

  const s = W / 400          // Scale multiplier
  const cx = W / 2           // Center X
  const fcy = H * 0.45       // Face Center Y (Pushed down slightly for the beanie)

  // Default Zepeto-style palettes if none provided
  const sk = cfg.skin_color || '#ffe2d4'
  const hc = cfg.hair_color || '#3b251b' // Dark brown wave
  const hl = cfg.hair_highlight || '#5c3a21'
  const ec = cfg.eye_color || '#2b1b15'
  const sh = cfg.eyeshadow_color || '#d1948c'
  const lc = cfg.lip_color || '#df7b82'
  const bc = cfg.blush_color || '#f1a6ad'
  const oc = cfg.outfit_color || '#1a1a1c' // Black jacket

  // Background
  if (showBg) {
    const bgG = ctx.createLinearGradient(0, 0, 0, H)
    bgG.addColorStop(0, cfg.bg_value || '#f0f0f5')
    bgG.addColorStop(1, '#e0e0e5')
    ctx.fillStyle = bgG
    ctx.fillRect(0, 0, W, H)
  }

  // Rendering Layers (Order is crucial for overlapping)
  drawBackHairWave(ctx, cx, fcy, s, hc, hl, H)
  drawNeckAndShoulders(ctx, cx, fcy, s, sk)
  drawOversizedJacket(ctx, cx, fcy, s, oc, H)
  drawVLineFace(ctx, cx, fcy, s, sk)
  drawEars(ctx, cx, fcy, s, sk)
  
  // Facial Features
  drawEyebrows(ctx, cx, fcy, s, hc)
  draw3DEyes(ctx, cx, fcy, s, ec, sh, sk)
  draw3DNose(ctx, cx, fcy, s, sk)
  drawBlush(ctx, cx, fcy, s, bc)
  drawGlossyLips(ctx, cx, fcy, s, lc)
  
  // Forefront Elements
  drawFrontHairWave(ctx, cx, fcy, s, hc, hl)
  drawBeanie(ctx, cx, fcy, s)
}

// ══════════════════════════════════════════════════════════
// 1. Back Hair (Wavy)
// ══════════════════════════════════════════════════════════
function drawBackHairWave(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, hc: string, hl: string, H: number) {
  const bot = H + 20 * s
  
  // Left side huge waves
  const lgL = ctx.createLinearGradient(cx - 150 * s, fcy, cx - 40 * s, bot)
  lgL.addColorStop(0, lighten(hc, 10)); lgL.addColorStop(0.5, hc); lgL.addColorStop(1, darken(hc, 30))
  
  ctx.fillStyle = lgL
  ctx.beginPath()
  ctx.moveTo(cx - 40 * s, fcy - 120 * s)
  // Outer wavy curve
  ctx.bezierCurveTo(cx - 140 * s, fcy - 80 * s, cx - 180 * s, fcy + 50 * s, cx - 140 * s, fcy + 120 * s)
  ctx.bezierCurveTo(cx - 110 * s, fcy + 170 * s, cx - 160 * s, fcy + 220 * s, cx - 120 * s, bot)
  // Inner boundary
  ctx.lineTo(cx - 40 * s, bot)
  ctx.lineTo(cx - 40 * s, fcy - 120 * s)
  ctx.fill()

  // Right side huge waves
  const lgR = ctx.createLinearGradient(cx + 40 * s, fcy, cx + 150 * s, bot)
  lgR.addColorStop(0, lighten(hc, 15)); lgR.addColorStop(0.5, hc); lgR.addColorStop(1, darken(hc, 35))
  
  ctx.fillStyle = lgR
  ctx.beginPath()
  ctx.moveTo(cx + 40 * s, fcy - 120 * s)
  // Outer wavy curve
  ctx.bezierCurveTo(cx + 140 * s, fcy - 80 * s, cx + 170 * s, fcy + 40 * s, cx + 130 * s, fcy + 110 * s)
  ctx.bezierCurveTo(cx + 100 * s, fcy + 160 * s, cx + 150 * s, fcy + 210 * s, cx + 110 * s, bot)
  ctx.lineTo(cx + 40 * s, bot)
  ctx.lineTo(cx + 40 * s, fcy - 120 * s)
  ctx.fill()
}

// ══════════════════════════════════════════════════════════
// 2. Neck & Shoulders (Skin)
// ══════════════════════════════════════════════════════════
function drawNeckAndShoulders(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  const nt = fcy + 60 * s
  const nb = fcy + 140 * s
  
  // Neck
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

  // Cast shadow from jaw
  const shadow = ctx.createLinearGradient(0, nt, 0, nt + 30 * s)
  shadow.addColorStop(0, rgba(darken(sk, 60), 0.6)); shadow.addColorStop(1, rgba(darken(sk, 60), 0))
  ctx.fillStyle = shadow
  ctx.beginPath()
  ctx.moveTo(cx - 22 * s, nt); ctx.lineTo(cx + 22 * s, nt)
  ctx.lineTo(cx + 26 * s, nt + 30 * s); ctx.lineTo(cx - 26 * s, nt + 30 * s)
  ctx.fill()
}

// ══════════════════════════════════════════════════════════
// 3. Oversized Jacket (Outfit)
// ══════════════════════════════════════════════════════════
function drawOversizedJacket(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, oc: string, H: number) {
  const bt = fcy + 120 * s
  
  // Main jacket base
  const og = ctx.createLinearGradient(cx - 150 * s, bt, cx + 150 * s, H)
  og.addColorStop(0, lighten(oc, 20)); og.addColorStop(0.3, oc)
  og.addColorStop(0.8, darken(oc, 10)); og.addColorStop(1, darken(oc, 30))
  
  ctx.fillStyle = og
  ctx.beginPath()
  ctx.moveTo(cx - 150 * s, H)
  // Left shoulder
  ctx.bezierCurveTo(cx - 140 * s, bt + 40 * s, cx - 90 * s, bt, cx - 40 * s, bt + 20 * s)
  // Collar area
  ctx.lineTo(cx, bt + 60 * s)
  ctx.lineTo(cx + 40 * s, bt + 20 * s)
  // Right shoulder
  ctx.bezierCurveTo(cx + 90 * s, bt, cx + 140 * s, bt + 40 * s, cx + 150 * s, H)
  ctx.fill()

  // Collar details & folds
  ctx.strokeStyle = rgba('#000', 0.4)
  ctx.lineWidth = 2 * s
  ctx.beginPath()
  ctx.moveTo(cx - 40 * s, bt + 20 * s); ctx.lineTo(cx - 20 * s, H)
  ctx.moveTo(cx + 40 * s, bt + 20 * s); ctx.lineTo(cx + 20 * s, H)
  ctx.stroke()
}

// ══════════════════════════════════════════════════════════
// 4. Face (V-Line 3D shape)
// ══════════════════════════════════════════════════════════
function drawVLineFace(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  // 3D Skin gradient
  const sg = ctx.createRadialGradient(cx - 10 * s, fcy - 20 * s, 10 * s, cx, fcy, 100 * s)
  sg.addColorStop(0, lighten(sk, 20)) // T-zone highlight
  sg.addColorStop(0.4, sk)
  sg.addColorStop(0.8, darken(sk, 15))
  sg.addColorStop(1, darken(sk, 35)) // Jaw shadow

  ctx.fillStyle = sg
  ctx.beginPath()
  // Top forehead
  ctx.moveTo(cx - 65 * s, fcy - 50 * s)
  ctx.bezierCurveTo(cx - 40 * s, fcy - 80 * s, cx + 40 * s, fcy - 80 * s, cx + 65 * s, fcy - 50 * s)
  // Right cheek and jaw (V-line)
  ctx.bezierCurveTo(cx + 70 * s, fcy + 20 * s, cx + 45 * s, fcy + 85 * s, cx, fcy + 105 * s)
  // Left cheek and jaw
  ctx.bezierCurveTo(cx - 45 * s, fcy + 85 * s, cx - 70 * s, fcy + 20 * s, cx - 65 * s, fcy - 50 * s)
  ctx.closePath()
  ctx.fill()
}

// ══════════════════════════════════════════════════════════
// 5. Ears
// ══════════════════════════════════════════════════════════
function drawEars(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  ;[-1, 1].forEach(side => {
    const ex = cx + side * 68 * s
    const ey = fcy + 10 * s
    
    const eg = ctx.createRadialGradient(ex + side * 2 * s, ey, 2 * s, ex, ey, 15 * s)
    eg.addColorStop(0, lighten(sk, 10))
    eg.addColorStop(1, darken(sk, 30))
    
    ctx.fillStyle = eg
    ctx.beginPath()
    ctx.ellipse(ex, ey, 9 * s, 18 * s, side * 0.15, 0, Math.PI * 2)
    ctx.fill()
    
    // Inner ear shadow
    ctx.fillStyle = rgba(darken(sk, 50), 0.3)
    ctx.beginPath()
    ctx.ellipse(ex + side * 2 * s, ey + 2 * s, 4 * s, 9 * s, side * 0.2, 0, Math.PI * 2)
    ctx.fill()
  })
}

// ══════════════════════════════════════════════════════════
// 6. Eyebrows
// ══════════════════════════════════════════════════════════
function drawEyebrows(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, hc: string) {
  const bc = darken(hc, 20)
  const browY = fcy - 38 * s
  
  ;[-1, 1].forEach(side => {
    const bx = cx + side * 35 * s
    const bg = ctx.createLinearGradient(bx - 20 * s, 0, bx + 25 * s, 0)
    bg.addColorStop(0, rgba(bc, 0.2)); bg.addColorStop(0.3, bc)
    bg.addColorStop(0.7, bc); bg.addColorStop(1, rgba(bc, 0.1))
    
    ctx.strokeStyle = bg
    ctx.lineWidth = 4 * s
    ctx.lineCap = 'round'
    
    ctx.beginPath()
    // Soft curve typical for Zepeto avatars
    ctx.moveTo(bx - side * 22 * s, browY + 2 * s)
    ctx.bezierCurveTo(bx - side * 10 * s, browY - 4 * s, bx + side * 10 * s, browY - 5 * s, bx + side * 25 * s, browY + 5 * s)
    ctx.stroke()
  })
}

// ══════════════════════════════════════════════════════════
// 7. 3D Eyes (Highly Detailed with Aegyosal)
// ══════════════════════════════════════════════════════════
function draw3DEyes(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, ec: string, sh: string, sk: string) {
  ;[-1, 1].forEach(side => {
    const ex = cx + side * 34 * s
    const ey = fcy - 8 * s
    const ew = 18 * s
    const eh = 10 * s

    // 1. Aegyosal (Under-eye fat - key for Korean 3D avatars)
    const aegyoShadow = ctx.createLinearGradient(0, ey + 12 * s, 0, ey + 20 * s)
    aegyoShadow.addColorStop(0, rgba(darken(sk, 30), 0.4))
    aegyoShadow.addColorStop(1, rgba(darken(sk, 30), 0))
    ctx.fillStyle = aegyoShadow
    ctx.beginPath()
    ctx.ellipse(ex, ey + 14 * s, ew * 0.9, 3 * s, 0, 0, Math.PI * 2)
    ctx.fill()
    
    // Aegyosal Highlight
    const aegyoHL = ctx.createRadialGradient(ex, ey + 10 * s, 1 * s, ex, ey + 10 * s, 12 * s)
    aegyoHL.addColorStop(0, rgba('#ffffff', 0.5)); aegyoHL.addColorStop(1, rgba('#ffffff', 0))
    ctx.fillStyle = aegyoHL
    ctx.beginPath()
    ctx.ellipse(ex, ey + 10 * s, ew * 0.8, 3 * s, 0, 0, Math.PI * 2)
    ctx.fill()

    // 2. Eyeshadow (Top & Outer corner)
    const esg = ctx.createRadialGradient(ex, ey - 4 * s, 2 * s, ex, ey, 25 * s)
    esg.addColorStop(0, rgba(sh, 0.7)); esg.addColorStop(1, rgba(sh, 0))
    ctx.fillStyle = esg
    ctx.beginPath()
    ctx.ellipse(ex + side * 5 * s, ey - 5 * s, ew * 1.5, eh * 2, 0, 0, Math.PI * 2)
    ctx.fill()

    // Eye shape path
    function buildEyePath() {
      ctx.beginPath()
      ctx.moveTo(ex - side * ew, ey) // Inner/Outer corner
      // Top curve
      ctx.bezierCurveTo(ex - side * ew * 0.5, ey - eh * 1.5, ex + side * ew * 0.5, ey - eh * 1.5, ex + side * ew, ey)
      // Bottom curve
      ctx.bezierCurveTo(ex + side * ew * 0.5, ey + eh * 0.8, ex - side * ew * 0.5, ey + eh * 0.5, ex - side * ew, ey)
      ctx.closePath()
    }

    // 3. Sclera (White part with depth)
    const scg = ctx.createRadialGradient(ex, ey, 2 * s, ex, ey, ew)
    scg.addColorStop(0, '#ffffff')
    scg.addColorStop(0.8, '#f0ebf5')
    scg.addColorStop(1, '#d8cadd')
    ctx.save()
    buildEyePath()
    ctx.fillStyle = scg
    ctx.fill()
    ctx.clip()

    // 4. Iris (Large and detailed)
    const ir = 9.5 * s
    const ix = ex + side * 2 * s // Slightly crossed inward for focus
    
    const ig = ctx.createRadialGradient(ix, ey + 2 * s, 1 * s, ix, ey, ir)
    ig.addColorStop(0, lighten(ec, 40)); ig.addColorStop(0.4, ec)
    ig.addColorStop(0.8, darken(ec, 30)); ig.addColorStop(1, '#000000')
    
    ctx.fillStyle = ig
    ctx.beginPath()
    ctx.arc(ix, ey, ir, 0, Math.PI * 2)
    ctx.fill()

    // Pupil
    ctx.fillStyle = '#0a0505'
    ctx.beginPath()
    ctx.arc(ix, ey, 4 * s, 0, Math.PI * 2)
    ctx.fill()

    // Gorgeous Catchlights (Reflections)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.beginPath()
    ctx.arc(ix - side * 4 * s, ey - 3 * s, 2.5 * s, 0, Math.PI * 2)
    ctx.fill()
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
    ctx.beginPath()
    ctx.arc(ix + side * 3 * s, ey + 4 * s, 1.5 * s, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore() // Remove clip

    // 5. Thick Eyeliner & Lashes
    ctx.strokeStyle = '#1a0b12'
    ctx.lineWidth = 3.5 * s
    ctx.lineCap = 'round'
    ctx.beginPath()
    // Top liner
    ctx.moveTo(ex - side * ew * 1.1, ey + 1 * s)
    ctx.bezierCurveTo(ex - side * ew * 0.5, ey - eh * 1.6, ex + side * ew * 0.5, ey - eh * 1.6, ex + side * ew * 1.2, ey + 2 * s)
    ctx.stroke()

    // 6. Double Eyelid Line
    ctx.strokeStyle = rgba(darken(sk, 40), 0.5)
    ctx.lineWidth = 1 * s
    ctx.beginPath()
    ctx.moveTo(ex - side * ew * 0.8, ey - eh * 1.4)
    ctx.bezierCurveTo(ex, ey - eh * 1.9, ex + side * ew * 0.8, ey - eh * 1.4, ex + side * ew * 1.1, ey - eh * 0.5)
    ctx.stroke()
  })
}

// ══════════════════════════════════════════════════════════
// 8. 3D Nose (Soft Shading)
// ══════════════════════════════════════════════════════════
function draw3DNose(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  const ny = fcy + 30 * s
  
  // Tip highlight
  const nlg = ctx.createRadialGradient(cx, ny - 2 * s, 0, cx, ny, 6 * s)
  nlg.addColorStop(0, rgba('#ffffff', 0.6)); nlg.addColorStop(1, rgba('#ffffff', 0))
  ctx.fillStyle = nlg
  ctx.beginPath()
  ctx.arc(cx, ny - 2 * s, 6 * s, 0, Math.PI * 2)
  ctx.fill()

  // Bridge highlight
  const bridge = ctx.createLinearGradient(cx, fcy - 10 * s, cx, ny - 5 * s)
  bridge.addColorStop(0, rgba('#ffffff', 0)); bridge.addColorStop(0.5, rgba('#ffffff', 0.3)); bridge.addColorStop(1, rgba('#ffffff', 0))
  ctx.fillStyle = bridge
  ctx.fillRect(cx - 3 * s, fcy - 10 * s, 6 * s, 35 * s)

  // Nostril shadows (Very subtle)
  ctx.fillStyle = rgba(darken(sk, 45), 0.4)
  ;[-1, 1].forEach(side => {
    ctx.beginPath()
    ctx.ellipse(cx + side * 7 * s, ny + 3 * s, 2.5 * s, 1.5 * s, side * 0.3, 0, Math.PI * 2)
    ctx.fill()
  })
}

// ══════════════════════════════════════════════════════════
// 9. Blush
// ══════════════════════════════════════════════════════════
function drawBlush(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, bc: string) {
  ;[-1, 1].forEach(side => {
    const bx = cx + side * 45 * s
    const by = fcy + 22 * s
    const bg = ctx.createRadialGradient(bx, by, 2 * s, bx, by, 28 * s)
    bg.addColorStop(0, rgba(bc, 0.4)); bg.addColorStop(0.5, rgba(bc, 0.15)); bg.addColorStop(1, rgba(bc, 0))
    
    ctx.fillStyle = bg
    ctx.beginPath()
    ctx.ellipse(bx, by, 25 * s, 15 * s, side * -0.1, 0, Math.PI * 2)
    ctx.fill()
  })
}

// ══════════════════════════════════════════════════════════
// 10. Glossy Lips (Plump & 3D)
// ══════════════════════════════════════════════════════════
function drawGlossyLips(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, lc: string) {
  const ly = fcy + 55 * s
  
  // Base lip gradient
  const log = ctx.createLinearGradient(cx, ly - 8 * s, cx, ly + 12 * s)
  log.addColorStop(0, darken(lc, 10)); log.addColorStop(0.4, lc); log.addColorStop(1, darken(lc, 25))
  
  ctx.fillStyle = log
  
  // Upper Lip
  ctx.beginPath()
  ctx.moveTo(cx - 20 * s, ly)
  ctx.bezierCurveTo(cx - 10 * s, ly - 8 * s, cx - 5 * s, ly - 10 * s, cx, ly - 4 * s) // Cupid's bow
  ctx.bezierCurveTo(cx + 5 * s, ly - 10 * s, cx + 10 * s, ly - 8 * s, cx + 20 * s, ly)
  ctx.bezierCurveTo(cx + 10 * s, ly + 2 * s, cx - 10 * s, ly + 2 * s, cx - 20 * s, ly)
  ctx.fill()

  // Lower Lip (Plumper)
  ctx.beginPath()
  ctx.moveTo(cx - 20 * s, ly)
  ctx.bezierCurveTo(cx - 15 * s, ly + 14 * s, cx + 15 * s, ly + 14 * s, cx + 20 * s, ly)
  ctx.bezierCurveTo(cx + 10 * s, ly + 4 * s, cx - 10 * s, ly + 4 * s, cx - 20 * s, ly)
  ctx.fill()

  // Center Parting Line
  ctx.strokeStyle = rgba(darken(lc, 40), 0.7)
  ctx.lineWidth = 1 * s
  ctx.beginPath()
  ctx.moveTo(cx - 20 * s, ly)
  ctx.bezierCurveTo(cx - 10 * s, ly + 3 * s, cx + 10 * s, ly + 3 * s, cx + 20 * s, ly)
  ctx.stroke()

  // Gloss Highlight (Bottom lip center)
  const gloss = ctx.createRadialGradient(cx, ly + 6 * s, 0, cx, ly + 6 * s, 8 * s)
  gloss.addColorStop(0, rgba('#ffffff', 0.8)); gloss.addColorStop(1, rgba('#ffffff', 0))
  ctx.fillStyle = gloss
  ctx.beginPath()
  ctx.ellipse(cx, ly + 6 * s, 8 * s, 3 * s, 0, 0, Math.PI * 2)
  ctx.fill()
}

// ══════════════════════════════════════════════════════════
// 11. Front Hair (Bangs & Framing)
// ══════════════════════════════════════════════════════════
function drawFrontHairWave(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, hc: string, hl: string) {
  const ht = fcy - 70 * s // Hairline under beanie

  const bg = ctx.createLinearGradient(cx - 80 * s, ht, cx + 80 * s, fcy + 100 * s)
  bg.addColorStop(0, lighten(hc, 10)); bg.addColorStop(0.5, hc); bg.addColorStop(1, darken(hc, 30))
  
  ctx.fillStyle = bg
  
  // Left framing bang
  ctx.beginPath()
  ctx.moveTo(cx - 30 * s, ht)
  ctx.bezierCurveTo(cx - 60 * s, ht + 20 * s, cx - 80 * s, fcy + 60 * s, cx - 50 * s, fcy + 150 * s)
  ctx.bezierCurveTo(cx - 80 * s, fcy + 100 * s, cx - 90 * s, fcy, cx - 30 * s, ht)
  ctx.fill()

  // Right framing bang
  ctx.beginPath()
  ctx.moveTo(cx + 30 * s, ht)
  ctx.bezierCurveTo(cx + 60 * s, ht + 20 * s, cx + 80 * s, fcy + 60 * s, cx + 50 * s, fcy + 150 * s)
  ctx.bezierCurveTo(cx + 80 * s, fcy + 100 * s, cx + 90 * s, fcy, cx + 30 * s, ht)
  ctx.fill()

  // Wispy bangs across forehead
  ctx.strokeStyle = hc
  ctx.lineWidth = 3 * s
  ctx.lineCap = 'round'
  ;[-20, -10, 0, 15, 25].forEach(offsetX => {
    ctx.beginPath()
    ctx.moveTo(cx + offsetX * s, ht)
    ctx.bezierCurveTo(cx + (offsetX - 10) * s, ht + 20 * s, cx + (offsetX - 5) * s, ht + 40 * s, cx + (offsetX - 15) * s, ht + 50 * s)
    ctx.stroke()
  })
}

// ══════════════════════════════════════════════════════════
// 12. Beanie (Hat from the reference)
// ══════════════════════════════════════════════════════════
function drawBeanie(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number) {
  const hatY = fcy - 70 * s
  
  const hatGrad = ctx.createLinearGradient(cx - 80 * s, hatY - 60 * s, cx + 80 * s, hatY)
  hatGrad.addColorStop(0, '#2a2a2c')
  hatGrad.addColorStop(0.5, '#1a1a1c')
  hatGrad.addColorStop(1, '#0a0a0c')
  
  ctx.fillStyle = hatGrad
  
  // Main beanie shape
  ctx.beginPath()
  ctx.moveTo(cx - 85 * s, hatY + 10 * s)
  ctx.bezierCurveTo(cx - 90 * s, hatY - 50 * s, cx - 40 * s, hatY - 90 * s, cx, hatY - 90 * s)
  ctx.bezierCurveTo(cx + 40 * s, hatY - 90 * s, cx + 90 * s, hatY - 50 * s, cx + 85 * s, hatY + 10 * s)
  // Folded edge curve
  ctx.bezierCurveTo(cx + 40 * s, hatY - 10 * s, cx - 40 * s, hatY - 10 * s, cx - 85 * s, hatY + 10 * s)
  ctx.fill()

  // Folded brim
  const brimGrad = ctx.createLinearGradient(cx, hatY - 15 * s, cx, hatY + 15 * s)
  brimGrad.addColorStop(0, '#333336'); brimGrad.addColorStop(1, '#111113')
  ctx.fillStyle = brimGrad
  
  ctx.beginPath()
  ctx.moveTo(cx - 88 * s, hatY + 12 * s)
  ctx.bezierCurveTo(cx - 40 * s, hatY - 12 * s, cx + 40 * s, hatY - 12 * s, cx + 88 * s, hatY + 12 * s)
  ctx.lineTo(cx + 85 * s, hatY + 25 * s)
  ctx.bezierCurveTo(cx + 40 * s, hatY + 5 * s, cx - 40 * s, hatY + 5 * s, cx - 85 * s, hatY + 25 * s)
  ctx.closePath()
  ctx.fill()

  // Knit texture lines (subtle)
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'
  ctx.lineWidth = 1.5 * s
  for (let i = -70; i <= 70; i += 10) {
    ctx.beginPath()
    ctx.moveTo(cx + i * s, hatY - 80 * s)
    ctx.lineTo(cx + (i * 1.1) * s, hatY - 5 * s)
    ctx.stroke()
  }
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
      const H = Math.round(size * 1.3) // 400:520 ratio

      canvas.width = W * dpr
      canvas.height = H * dpr
      canvas.style.width = `${W}px`
      canvas.style.height = `${H}px`
      
      // Reset transform before scaling to prevent cumulative scaling on re-renders
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.scale(dpr, dpr)

      cancelAnimationFrame(rafRef.current)

      if (autoRotate) {
        let t = 0
        const loop = () => {
          t += 0.015
          ctx.save()
          // Idle breathing/floating animation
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
