'use client'
/**
 * AvatarRenderer3D.tsx — ZEPETO급 2.5D 일러스트 아바타
 * Canvas 2D API + 베지어 곡선 + 레이어드 그라디언트
 * Three.js 프리미티브 방식 → Canvas 2D 일러스트 방식으로 전면 재작성
 */

import { useEffect, useRef } from 'react'
import type { AvatarConfig } from './AvatarConfig'

interface Props {
  config: AvatarConfig
  size?: number
  showBg?: boolean
  autoRotate?: boolean
}

// ── 색상 유틸 ──────────────────────────────────────────────────────────────
function hexToRgb(hex: string) {
  const h = hex.replace('#', '')
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  }
}
function rgba(hex: string, a: number) {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r},${g},${b},${a})`
}
function lighten(hex: string, amt: number) {
  const { r, g, b } = hexToRgb(hex)
  return `rgb(${Math.min(255, r + amt)},${Math.min(255, g + amt)},${Math.min(255, b + amt)})`
}
function darken(hex: string, amt: number) {
  const { r, g, b } = hexToRgb(hex)
  return `rgb(${Math.max(0, r - amt)},${Math.max(0, g - amt)},${Math.max(0, b - amt)})`
}

// ── 메인 드로우 ──────────────────────────────────────────────────────────────
function drawAvatar(ctx: CanvasRenderingContext2D, cfg: AvatarConfig, W: number, H: number, time: number) {
  ctx.clearRect(0, 0, W, H)
  const cx = W / 2
  const fcy = H * 0.40   // 얼굴 중심 Y
  const s = W / 400      // 스케일 (기준 400px)

  // ── 배경 ──────────────────────────────────────────────────────────────────
  if (cfg.bg_type === 'gradient') {
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, cfg.bg_value)
    bg.addColorStop(1, '#ffffff')
    ctx.fillStyle = bg
  } else {
    ctx.fillStyle = cfg.bg_value || '#f2f0f7'
  }
  ctx.fillRect(0, 0, W, H)

  // 미세 흔들림
  const sway = Math.sin(time) * 3 * s
  ctx.save()
  ctx.translate(sway * 0.25, Math.sin(time * 0.7) * 1.5 * s)

  drawBackHair(ctx, cfg, cx, fcy, s)
  drawNeckCollar(ctx, cfg, cx, fcy, s)
  drawOutfit(ctx, cfg, cx, fcy, s)
  drawFace(ctx, cfg, cx, fcy, s)
  drawEars(ctx, cfg, cx, fcy, s)
  drawEyebrows(ctx, cfg, cx, fcy, s)
  drawEyes(ctx, cfg, cx, fcy, s)
  drawNose(ctx, cfg, cx, fcy, s)
  drawBlush(ctx, cfg, cx, fcy, s)
  drawLips(ctx, cfg, cx, fcy, s)
  drawFrontHair(ctx, cfg, cx, fcy, s)
  drawNecklace(ctx, cfg, cx, fcy, s)

  ctx.restore()
}

// ─────────────────────────────────────────────────────────────────────────────
// 뒷머리
// ─────────────────────────────────────────────────────────────────────────────
function drawBackHair(ctx: CanvasRenderingContext2D, cfg: AvatarConfig, cx: number, fcy: number, s: number) {
  const hc = cfg.hair_color
  const hl = cfg.hair_highlight || '#c8935a'
  ctx.save()

  if (cfg.hair_style === 'long' || cfg.hair_style === 'wavy') {
    // 왼쪽
    const lgL = ctx.createLinearGradient(cx - 160*s, fcy - 180*s, cx - 60*s, fcy + 320*s)
    lgL.addColorStop(0, lighten(hc, 18))
    lgL.addColorStop(0.3, hc)
    lgL.addColorStop(0.7, darken(hc, 25))
    lgL.addColorStop(1, darken(hc, 45))
    ctx.fillStyle = lgL
    ctx.beginPath()
    ctx.moveTo(cx - 48*s, fcy - 188*s)
    ctx.bezierCurveTo(cx - 125*s, fcy - 162*s, cx - 158*s, fcy - 72*s, cx - 152*s, fcy + 22*s)
    ctx.bezierCurveTo(cx - 148*s, fcy + 125*s, cx - 142*s, fcy + 225*s, cx - 125*s, fcy + 325*s)
    ctx.lineTo(cx - 75*s, fcy + 325*s)
    ctx.bezierCurveTo(cx - 88*s, fcy + 182*s, cx - 95*s, fcy + 55*s, cx - 80*s, fcy - 22*s)
    ctx.closePath()
    ctx.fill()

    // 오른쪽
    const lgR = ctx.createLinearGradient(cx + 60*s, fcy - 180*s, cx + 160*s, fcy + 320*s)
    lgR.addColorStop(0, lighten(hc, 18))
    lgR.addColorStop(0.3, hc)
    lgR.addColorStop(0.7, darken(hc, 25))
    lgR.addColorStop(1, darken(hc, 45))
    ctx.fillStyle = lgR
    ctx.beginPath()
    ctx.moveTo(cx + 48*s, fcy - 188*s)
    ctx.bezierCurveTo(cx + 125*s, fcy - 162*s, cx + 158*s, fcy - 72*s, cx + 152*s, fcy + 22*s)
    ctx.bezierCurveTo(cx + 148*s, fcy + 125*s, cx + 142*s, fcy + 225*s, cx + 125*s, fcy + 325*s)
    ctx.lineTo(cx + 75*s, fcy + 325*s)
    ctx.bezierCurveTo(cx + 88*s, fcy + 182*s, cx + 95*s, fcy + 55*s, cx + 80*s, fcy - 22*s)
    ctx.closePath()
    ctx.fill()

    // 하이라이트 스트랜드
    ;[-1, 1].forEach(side => {
      for (let i = 0; i < 3; i++) {
        const ox = (side < 0 ? -1 : 1) * (120 + i * 7) * s
        const hlG = ctx.createLinearGradient(cx + ox, fcy - 100*s, cx + ox, fcy + 220*s)
        hlG.addColorStop(0, rgba(hl, 0))
        hlG.addColorStop(0.2, rgba(hl, 0.50))
        hlG.addColorStop(0.6, rgba(hl, 0.28))
        hlG.addColorStop(1, rgba(hl, 0))
        ctx.strokeStyle = hlG
        ctx.lineWidth = 3.5*s
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(cx + ox, fcy - 100*s)
        ctx.bezierCurveTo(cx + ox + side*8*s, fcy, cx + ox + side*10*s, fcy + 100*s, cx + ox + side*5*s, fcy + 230*s)
        ctx.stroke()
      }
    })

  } else if (cfg.hair_style === 'bob') {
    const lg = ctx.createLinearGradient(cx, fcy - 160*s, cx, fcy + 115*s)
    lg.addColorStop(0, lighten(hc, 15))
    lg.addColorStop(1, darken(hc, 30))
    ctx.fillStyle = lg
    ctx.beginPath()
    ctx.moveTo(cx - 52*s, fcy - 182*s)
    ctx.bezierCurveTo(cx - 118*s, fcy - 148*s, cx - 132*s, fcy - 58*s, cx - 122*s, fcy + 62*s)
    ctx.bezierCurveTo(cx - 118*s, fcy + 102*s, cx - 88*s, fcy + 112*s, cx - 48*s, fcy + 110*s)
    ctx.lineTo(cx + 48*s, fcy + 110*s)
    ctx.bezierCurveTo(cx + 88*s, fcy + 112*s, cx + 118*s, fcy + 102*s, cx + 122*s, fcy + 62*s)
    ctx.bezierCurveTo(cx + 132*s, fcy - 58*s, cx + 118*s, fcy - 148*s, cx + 52*s, fcy - 182*s)
    ctx.closePath()
    ctx.fill()

  } else if (cfg.hair_style === 'ponytail') {
    const lg = ctx.createLinearGradient(cx + 30*s, fcy - 180*s, cx + 65*s, fcy + 285*s)
    lg.addColorStop(0, lighten(hc, 15))
    lg.addColorStop(1, darken(hc, 38))
    ctx.fillStyle = lg
    ctx.beginPath()
    ctx.moveTo(cx + 28*s, fcy - 100*s)
    ctx.bezierCurveTo(cx + 72*s, fcy - 78*s, cx + 82*s, fcy + 85*s, cx + 55*s, fcy + 282*s)
    ctx.lineTo(cx + 28*s, fcy + 282*s)
    ctx.bezierCurveTo(cx + 52*s, fcy + 82*s, cx + 48*s, fcy - 58*s, cx + 8*s, fcy - 100*s)
    ctx.closePath()
    ctx.fill()

  } else if (cfg.hair_style === 'twintail') {
    ;[-1, 1].forEach(side => {
      const lg = ctx.createLinearGradient(cx + side*70*s, fcy - 100*s, cx + side*92*s, fcy + 225*s)
      lg.addColorStop(0, lighten(hc, 15))
      lg.addColorStop(1, darken(hc, 38))
      ctx.fillStyle = lg
      ctx.beginPath()
      ctx.moveTo(cx + side*42*s, fcy - 80*s)
      ctx.bezierCurveTo(cx + side*102*s, fcy - 68*s, cx + side*118*s, fcy + 62*s, cx + side*92*s, fcy + 225*s)
      ctx.lineTo(cx + side*68*s, fcy + 225*s)
      ctx.bezierCurveTo(cx + side*90*s, fcy + 62*s, cx + side*80*s, fcy - 50*s, cx + side*34*s, fcy - 80*s)
      ctx.closePath()
      ctx.fill()
    })

  } else if (cfg.hair_style === 'bun') {
    const bunGrad = ctx.createRadialGradient(cx - 12*s, fcy - 228*s, 5*s, cx, fcy - 218*s, 54*s)
    bunGrad.addColorStop(0, lighten(hc, 28))
    bunGrad.addColorStop(1, darken(hc, 20))
    ctx.fillStyle = bunGrad
    ctx.beginPath()
    ctx.ellipse(cx, fcy - 220*s, 50*s, 44*s, 0, 0, Math.PI * 2)
    ctx.fill()
    // 헤어타이
    ctx.strokeStyle = darken(hc, 45)
    ctx.lineWidth = 4*s
    ctx.beginPath()
    ctx.ellipse(cx, fcy - 175*s, 28*s, 8*s, 0, 0, Math.PI * 2)
    ctx.stroke()
  }

  ctx.restore()
}

// ─────────────────────────────────────────────────────────────────────────────
// 목 + 쇄골
// ─────────────────────────────────────────────────────────────────────────────
function drawNeckCollar(ctx: CanvasRenderingContext2D, cfg: AvatarConfig, cx: number, fcy: number, s: number) {
  const sk = cfg.skin_color
  const neckTop = fcy + 125*s
  const neckBot = fcy + 215*s

  const ng = ctx.createLinearGradient(cx - 38*s, 0, cx + 38*s, 0)
  ng.addColorStop(0, darken(sk, 20))
  ng.addColorStop(0.28, sk)
  ng.addColorStop(0.62, lighten(sk, 14))
  ng.addColorStop(1, darken(sk, 24))
  ctx.fillStyle = ng
  ctx.beginPath()
  ctx.moveTo(cx - 30*s, neckTop)
  ctx.bezierCurveTo(cx - 32*s, neckTop + 32*s, cx - 35*s, neckBot - 18*s, cx - 40*s, neckBot)
  ctx.lineTo(cx + 40*s, neckBot)
  ctx.bezierCurveTo(cx + 35*s, neckBot - 18*s, cx + 32*s, neckTop + 32*s, cx + 30*s, neckTop)
  ctx.closePath()
  ctx.fill()

  // 목 그림자
  const ns = ctx.createLinearGradient(cx - 40*s, 0, cx - 15*s, 0)
  ns.addColorStop(0, rgba(darken(sk, 45), 0.50))
  ns.addColorStop(1, rgba(darken(sk, 45), 0))
  ctx.fillStyle = ns
  ctx.beginPath()
  ctx.moveTo(cx - 30*s, neckTop)
  ctx.bezierCurveTo(cx - 32*s, neckTop + 32*s, cx - 35*s, neckBot - 18*s, cx - 40*s, neckBot)
  ctx.lineTo(cx - 18*s, neckBot)
  ctx.lineTo(cx - 14*s, neckTop)
  ctx.closePath()
  ctx.fill()

  // 쇄골
  ctx.strokeStyle = rgba(darken(sk, 38), 0.38)
  ctx.lineWidth = 1.8*s
  ctx.lineCap = 'round'
  ;[-1, 1].forEach(side => {
    ctx.beginPath()
    ctx.moveTo(cx + side*40*s, neckBot - 4*s)
    ctx.bezierCurveTo(cx + side*70*s, neckBot + 9*s, cx + side*96*s, neckBot + 23*s, cx + side*118*s, neckBot + 13*s)
    ctx.stroke()
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// 의상
// ─────────────────────────────────────────────────────────────────────────────
function drawBow(ctx: CanvasRenderingContext2D, cx: number, y: number, s: number) {
  ctx.save()
  ctx.fillStyle = '#f4f4f4'
  ctx.strokeStyle = '#d8d8d8'
  ctx.lineWidth = 0.8*s
  ;[-1, 1].forEach(side => {
    ctx.beginPath()
    ctx.moveTo(cx, y)
    ctx.bezierCurveTo(cx + side*24*s, y - 11*s, cx + side*30*s, y - 4*s, cx + side*20*s, y + 6*s)
    ctx.bezierCurveTo(cx + side*26*s, y + 9*s, cx + side*20*s, y + 15*s, cx, y)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  })
  ctx.fillStyle = '#eaeaea'
  ctx.beginPath()
  ctx.ellipse(cx, y + 2*s, 5.5*s, 5.5*s, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawOutfit(ctx: CanvasRenderingContext2D, cfg: AvatarConfig, cx: number, fcy: number, s: number) {
  const oc = cfg.outfit_color
  const sk = cfg.skin_color
  const bodyTop = fcy + 215*s
  const bodyBot = fcy + 395*s

  ctx.save()

  if (cfg.outfit_top === 'off_shoulder') {
    // 어깨 피부
    const sg = ctx.createLinearGradient(cx, bodyTop, cx, bodyTop + 45*s)
    sg.addColorStop(0, sk)
    sg.addColorStop(1, darken(sk, 18))
    ctx.fillStyle = sg
    ctx.beginPath()
    ctx.moveTo(cx - 132*s, bodyTop + 12*s)
    ctx.bezierCurveTo(cx - 102*s, bodyTop - 4*s, cx - 50*s, bodyTop + 2*s, cx, bodyTop + 6*s)
    ctx.bezierCurveTo(cx + 50*s, bodyTop + 2*s, cx + 102*s, bodyTop - 4*s, cx + 132*s, bodyTop + 12*s)
    ctx.lineTo(cx + 136*s, bodyTop + 52*s)
    ctx.lineTo(cx - 136*s, bodyTop + 52*s)
    ctx.closePath()
    ctx.fill()

    // 가슴 피부
    const cg = ctx.createRadialGradient(cx, bodyTop + 28*s, 8*s, cx, bodyTop + 28*s, 88*s)
    cg.addColorStop(0, lighten(sk, 10))
    cg.addColorStop(1, darken(sk, 22))
    ctx.fillStyle = cg
    ctx.beginPath()
    ctx.moveTo(cx - 82*s, bodyTop + 8*s)
    ctx.bezierCurveTo(cx - 50*s, bodyTop - 2*s, cx - 20*s, bodyTop + 4*s, cx, bodyTop + 12*s)
    ctx.bezierCurveTo(cx + 20*s, bodyTop + 4*s, cx + 50*s, bodyTop - 2*s, cx + 82*s, bodyTop + 8*s)
    ctx.bezierCurveTo(cx + 62*s, bodyTop + 64*s, cx + 32*s, bodyTop + 70*s, cx, bodyTop + 70*s)
    ctx.bezierCurveTo(cx - 32*s, bodyTop + 70*s, cx - 62*s, bodyTop + 64*s, cx - 82*s, bodyTop + 8*s)
    ctx.closePath()
    ctx.fill()

    // 의상
    const og = ctx.createLinearGradient(cx - 128*s, bodyTop + 52*s, cx + 128*s, bodyBot)
    og.addColorStop(0, lighten(oc, 22))
    og.addColorStop(0.18, oc)
    og.addColorStop(0.72, darken(oc, 28))
    og.addColorStop(1, darken(oc, 48))
    ctx.fillStyle = og
    ctx.beginPath()
    ctx.moveTo(cx - 132*s, bodyTop + 52*s)
    ctx.bezierCurveTo(cx - 142*s, bodyTop + 105*s, cx - 128*s, bodyBot - 28*s, cx - 112*s, bodyBot)
    ctx.lineTo(cx + 112*s, bodyBot)
    ctx.bezierCurveTo(cx + 128*s, bodyBot - 28*s, cx + 142*s, bodyTop + 105*s, cx + 132*s, bodyTop + 52*s)
    ctx.closePath()
    ctx.fill()

    // 의상 하이라이트
    const oHL = ctx.createLinearGradient(cx - 132*s, bodyTop + 52*s, cx - 60*s, bodyBot)
    oHL.addColorStop(0, rgba(lighten(oc, 65), 0.28))
    oHL.addColorStop(1, rgba(lighten(oc, 65), 0))
    ctx.fillStyle = oHL
    ctx.beginPath()
    ctx.moveTo(cx - 132*s, bodyTop + 52*s)
    ctx.bezierCurveTo(cx - 102*s, bodyTop + 82*s, cx - 82*s, bodyBot - 52*s, cx - 92*s, bodyBot)
    ctx.lineTo(cx - 112*s, bodyBot)
    ctx.bezierCurveTo(cx - 128*s, bodyBot - 28*s, cx - 142*s, bodyTop + 105*s, cx - 132*s, bodyTop + 52*s)
    ctx.closePath()
    ctx.fill()

    // 네크라인
    ctx.strokeStyle = darken(oc, 32)
    ctx.lineWidth = 2.2*s
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(cx - 84*s, bodyTop + 8*s)
    ctx.bezierCurveTo(cx - 62*s, bodyTop + 66*s, cx - 30*s, bodyTop + 72*s, cx, bodyTop + 72*s)
    ctx.bezierCurveTo(cx + 30*s, bodyTop + 72*s, cx + 62*s, bodyTop + 66*s, cx + 84*s, bodyTop + 8*s)
    ctx.stroke()

    drawBow(ctx, cx, bodyTop + 72*s, s)

  } else if (cfg.outfit_top === 'hoodie') {
    const hg = ctx.createLinearGradient(cx - 142*s, bodyTop, cx + 142*s, bodyBot)
    hg.addColorStop(0, lighten(oc, 28))
    hg.addColorStop(0.5, oc)
    hg.addColorStop(1, darken(oc, 42))
    ctx.fillStyle = hg
    ctx.beginPath()
    ctx.moveTo(cx - 58*s, bodyTop - 22*s)
    ctx.bezierCurveTo(cx - 142*s, bodyTop + 22*s, cx - 148*s, bodyTop + 82*s, cx - 132*s, bodyBot)
    ctx.lineTo(cx + 132*s, bodyBot)
    ctx.bezierCurveTo(cx + 148*s, bodyTop + 82*s, cx + 142*s, bodyTop + 22*s, cx + 58*s, bodyTop - 22*s)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = darken(oc, 22)
    ctx.beginPath()
    if (ctx.roundRect) ctx.roundRect(cx - 52*s, bodyBot - 82*s, 104*s, 58*s, 8*s)
    else ctx.rect(cx - 52*s, bodyBot - 82*s, 104*s, 58*s)
    ctx.fill()

  } else if (cfg.outfit_top === 'uniform') {
    const jg = ctx.createLinearGradient(cx - 132*s, bodyTop, cx + 132*s, bodyBot)
    jg.addColorStop(0, '#2d56b2')
    jg.addColorStop(1, '#1a2e70')
    ctx.fillStyle = jg
    ctx.beginPath()
    ctx.moveTo(cx - 68*s, bodyTop)
    ctx.bezierCurveTo(cx - 142*s, bodyTop + 32*s, cx - 148*s, bodyTop + 92*s, cx - 132*s, bodyBot)
    ctx.lineTo(cx + 132*s, bodyBot)
    ctx.bezierCurveTo(cx + 148*s, bodyTop + 92*s, cx + 142*s, bodyTop + 32*s, cx + 68*s, bodyTop)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#f8fafc'
    ctx.fillRect(cx - 18*s, bodyTop, 36*s, bodyBot - bodyTop)
    drawBow(ctx, cx, bodyTop + 28*s, s * 0.75)

  } else {
    const bg = ctx.createLinearGradient(cx - 132*s, bodyTop, cx + 132*s, bodyBot)
    bg.addColorStop(0, lighten(oc, 22))
    bg.addColorStop(1, darken(oc, 32))
    ctx.fillStyle = bg
    ctx.beginPath()
    ctx.moveTo(cx - 68*s, bodyTop)
    ctx.bezierCurveTo(cx - 142*s, bodyTop + 32*s, cx - 142*s, bodyTop + 92*s, cx - 122*s, bodyBot)
    ctx.lineTo(cx + 122*s, bodyBot)
    ctx.bezierCurveTo(cx + 142*s, bodyTop + 92*s, cx + 142*s, bodyTop + 32*s, cx + 68*s, bodyTop)
    ctx.closePath()
    ctx.fill()
  }

  ctx.restore()
}

// ─────────────────────────────────────────────────────────────────────────────
// 얼굴형
// ─────────────────────────────────────────────────────────────────────────────
function drawFace(ctx: CanvasRenderingContext2D, cfg: AvatarConfig, cx: number, fcy: number, s: number) {
  const sk = cfg.skin_color
  const isOval = cfg.face_shape === 'oval'
  const isHeart = cfg.face_shape === 'heart'
  const fw = (isHeart ? 86 : isOval ? 82 : 88) * s
  const fh = (isOval ? 116 : isHeart ? 110 : 105) * s

  // 피부 기본
  const sg = ctx.createRadialGradient(cx - 22*s, fcy - 32*s, 8*s, cx, fcy, 145*s)
  sg.addColorStop(0, lighten(sk, 30))
  sg.addColorStop(0.32, lighten(sk, 14))
  sg.addColorStop(0.62, sk)
  sg.addColorStop(0.88, darken(sk, 16))
  sg.addColorStop(1, darken(sk, 38))

  ctx.save()
  ctx.beginPath()
  if (isHeart) {
    ctx.moveTo(cx, fcy - fh)
    ctx.bezierCurveTo(cx - fw*0.5, fcy - fh, cx - fw, fcy - fh*0.5, cx - fw, fcy)
    ctx.bezierCurveTo(cx - fw, fcy + fh*0.42, cx - fw*0.5, fcy + fh*0.72, cx, fcy + fh)
    ctx.bezierCurveTo(cx + fw*0.5, fcy + fh*0.72, cx + fw, fcy + fh*0.42, cx + fw, fcy)
    ctx.bezierCurveTo(cx + fw, fcy - fh*0.5, cx + fw*0.5, fcy - fh, cx, fcy - fh)
  } else {
    ctx.ellipse(cx, fcy, fw, fh, 0, 0, Math.PI * 2)
  }
  ctx.fillStyle = sg
  ctx.fill()

  // 미묘한 윤곽선
  ctx.strokeStyle = rgba(darken(sk, 52), 0.15)
  ctx.lineWidth = 2*s
  ctx.stroke()

  // 이마 하이라이트
  const iHL = ctx.createRadialGradient(cx, fcy - fh*0.55, 4*s, cx, fcy - fh*0.55, 65*s)
  iHL.addColorStop(0, rgba('#ffffff', 0.24))
  iHL.addColorStop(1, rgba('#ffffff', 0))
  ctx.fillStyle = iHL
  ctx.fill()

  // 양볼 쉐도우
  ;[-1, 1].forEach(side => {
    const sg2 = ctx.createLinearGradient(cx + side*fw*0.58, fcy, cx + side*fw, fcy)
    sg2.addColorStop(0, rgba(darken(sk, 32), 0))
    sg2.addColorStop(1, rgba(darken(sk, 52), 0.42))
    ctx.fillStyle = sg2
    ctx.fill()
  })

  ctx.restore()
}

// ─────────────────────────────────────────────────────────────────────────────
// 귀
// ─────────────────────────────────────────────────────────────────────────────
function drawEars(ctx: CanvasRenderingContext2D, cfg: AvatarConfig, cx: number, fcy: number, s: number) {
  const sk = cfg.skin_color
  const fw = (cfg.face_shape === 'oval' ? 82 : 88) * s
  ;[-1, 1].forEach(side => {
    const ex = cx + side*fw
    const ey = fcy + 12*s
    const eg = ctx.createRadialGradient(ex + side*7*s, ey, 3*s, ex, ey, 19*s)
    eg.addColorStop(0, lighten(sk, 10))
    eg.addColorStop(1, darken(sk, 24))
    ctx.fillStyle = eg
    ctx.beginPath()
    ctx.ellipse(ex, ey, 14*s, 21*s, side*0.15, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = rgba(darken(sk, 38), 0.32)
    ctx.beginPath()
    ctx.ellipse(ex, ey, 7.5*s, 12.5*s, side*0.15, 0, Math.PI * 2)
    ctx.fill()
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// 눈썹
// ─────────────────────────────────────────────────────────────────────────────
function drawEyebrows(ctx: CanvasRenderingContext2D, cfg: AvatarConfig, cx: number, fcy: number, s: number) {
  const browColor = darken(cfg.hair_color, 14)
  const eyeY = fcy - 18*s
  const browY = eyeY - 36*s

  ctx.save()
  const isArch = cfg.eyebrow_style === 'arch'
  const thick = cfg.eyebrow_style === 'thick' ? 7*s : cfg.eyebrow_style === 'thin' ? 2.8*s : 4.8*s

  ;[-1, 1].forEach(side => {
    const bx = cx + side*50*s
    const bg = ctx.createLinearGradient(bx - 32*s, 0, bx + 32*s, 0)
    bg.addColorStop(0, rgba(browColor, 0.35))
    bg.addColorStop(0.3, browColor)
    bg.addColorStop(0.7, browColor)
    bg.addColorStop(1, rgba(browColor, 0.28))
    ctx.strokeStyle = bg
    ctx.lineWidth = thick
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    if (isArch) {
      ctx.moveTo(bx - 32*s, browY + 5*s)
      ctx.bezierCurveTo(bx - 16*s, browY - 11*s, bx + 10*s, browY - 11*s, bx + 32*s, browY + 5*s)
    } else {
      ctx.moveTo(bx - 32*s, browY + side*3*s)
      ctx.bezierCurveTo(bx - 8*s, browY - 3*s, bx + 10*s, browY - 3*s, bx + 32*s, browY + side*-3*s)
    }
    ctx.stroke()
  })
  ctx.restore()
}

// ─────────────────────────────────────────────────────────────────────────────
// 눈
// ─────────────────────────────────────────────────────────────────────────────
function drawEyes(ctx: CanvasRenderingContext2D, cfg: AvatarConfig, cx: number, fcy: number, s: number) {
  const eyeY = fcy - 18*s
  ;[-1, 1].forEach(side => drawSingleEye(ctx, cfg, cx + side*50*s, eyeY, s, side))
}

function drawSingleEye(ctx: CanvasRenderingContext2D, cfg: AvatarConfig, ex: number, ey: number, s: number, side: number) {
  const isCat = cfg.eye_style === 'cat' || cfg.eye_style === 'sharp'
  const ew = 36*s
  const eh = 18*s

  // 아이섀도우
  if (cfg.eyeshadow_color && cfg.eyeshadow_color !== 'none') {
    const esg = ctx.createRadialGradient(ex, ey - 5*s, 2*s, ex, ey, 44*s)
    esg.addColorStop(0, rgba(cfg.eyeshadow_color, 0.58))
    esg.addColorStop(0.55, rgba(cfg.eyeshadow_color, 0.32))
    esg.addColorStop(1, rgba(cfg.eyeshadow_color, 0))
    ctx.fillStyle = esg
    ctx.beginPath()
    ctx.ellipse(ex, ey - 8*s, ew*1.35, eh*1.85, 0, 0, Math.PI*2)
    ctx.fill()
  }

  // 눈 경로 함수
  const eyePath = (xOffset = 0) => {
    ctx.beginPath()
    if (isCat) {
      ctx.moveTo(ex - ew + xOffset, ey)
      ctx.bezierCurveTo(ex - ew*0.5 + xOffset, ey - eh*1.12, ex + ew*0.28 + xOffset, ey - eh*1.12, ex + ew + xOffset, ey - eh*0.4)
      ctx.bezierCurveTo(ex + ew*1.18 + xOffset, ey - eh*0.82, ex + ew*0.72 + xOffset, ey + eh*0.72, ex + ew*0.2 + xOffset, ey + eh*0.62)
      ctx.bezierCurveTo(ex - ew*0.28 + xOffset, ey + eh, ex - ew*0.82 + xOffset, ey + eh*0.62, ex - ew + xOffset, ey)
    } else {
      ctx.moveTo(ex - ew + xOffset, ey)
      ctx.bezierCurveTo(ex - ew*0.62 + xOffset, ey - eh*1.22, ex + ew*0.62 + xOffset, ey - eh*1.22, ex + ew + xOffset, ey)
      ctx.bezierCurveTo(ex + ew*0.62 + xOffset, ey + eh*0.92, ex - ew*0.62 + xOffset, ey + eh*0.92, ex - ew + xOffset, ey)
    }
    ctx.closePath()
  }

  // 흰자
  const scleraG = ctx.createRadialGradient(ex - 9*s, ey - 6*s, 2*s, ex, ey, ew)
  scleraG.addColorStop(0, '#ffffff')
  scleraG.addColorStop(0.72, '#f8f4ff')
  scleraG.addColorStop(1, '#e8e0f2')
  ctx.save()
  eyePath()
  ctx.fillStyle = scleraG
  ctx.fill()

  // 위 그림자
  const topS = ctx.createLinearGradient(ex, ey - eh, ex, ey)
  topS.addColorStop(0, rgba('#c0a8e0', 0.42))
  topS.addColorStop(0.4, rgba('#c0a8e0', 0))
  ctx.fillStyle = topS
  ctx.fill()

  // 클립
  eyePath()
  ctx.clip()

  // 홍채
  const ir = 14*s
  const irisg = ctx.createRadialGradient(ex - 3*s, ey - 3*s, 1*s, ex, ey, ir)
  irisg.addColorStop(0, lighten(cfg.eye_color, 42))
  irisg.addColorStop(0.42, cfg.eye_color)
  irisg.addColorStop(0.88, darken(cfg.eye_color, 32))
  irisg.addColorStop(1, darken(cfg.eye_color, 52))
  ctx.fillStyle = irisg
  ctx.beginPath()
  ctx.arc(ex, ey, ir, 0, Math.PI*2)
  ctx.fill()

  // 홍채 방사 패턴
  ctx.strokeStyle = rgba(darken(cfg.eye_color, 22), 0.38)
  ctx.lineWidth = 0.5*s
  for (let i = 0; i < 12; i++) {
    const a = (i/12)*Math.PI*2
    ctx.beginPath()
    ctx.moveTo(ex + Math.cos(a)*4.5*s, ey + Math.sin(a)*4.5*s)
    ctx.lineTo(ex + Math.cos(a)*ir, ey + Math.sin(a)*ir)
    ctx.stroke()
  }

  // 동공
  const pupilG = ctx.createRadialGradient(ex - 2*s, ey - 2*s, 0.5*s, ex, ey, 8*s)
  pupilG.addColorStop(0, '#1e0528')
  pupilG.addColorStop(1, '#0a0112')
  ctx.fillStyle = pupilG
  ctx.beginPath()
  ctx.arc(ex, ey, 7.8*s, 0, Math.PI*2)
  ctx.fill()

  // 눈 하이라이트 (클립 안)
  const h1g = ctx.createRadialGradient(ex - 7*s, ey - 7*s, 0, ex - 7*s, ey - 7*s, 6.5*s)
  h1g.addColorStop(0, 'rgba(255,255,255,0.95)')
  h1g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = h1g
  ctx.beginPath()
  ctx.arc(ex - 7*s, ey - 7*s, 6.5*s, 0, Math.PI*2)
  ctx.fill()

  const h2g = ctx.createRadialGradient(ex + 6*s, ey + 3*s, 0, ex + 6*s, ey + 3*s, 3*s)
  h2g.addColorStop(0, 'rgba(255,255,255,0.72)')
  h2g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = h2g
  ctx.beginPath()
  ctx.arc(ex + 6*s, ey + 3*s, 3*s, 0, Math.PI*2)
  ctx.fill()

  ctx.restore()

  // 위 속눈썹 (클립 밖, 눈 모양 위에 그림)
  ctx.save()
  ctx.strokeStyle = '#09020e'
  ctx.lineWidth = 3.8*s
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  eyePath()
  ctx.clip()
  ctx.beginPath()
  if (isCat) {
    ctx.moveTo(ex - ew, ey)
    ctx.bezierCurveTo(ex - ew*0.5, ey - eh*1.18, ex + ew*0.28, ey - eh*1.18, ex + ew, ey - eh*0.42)
    ctx.bezierCurveTo(ex + ew*1.22, ey - eh, ex + ew*1.1, ey - eh*0.48, ex + ew, ey - eh*0.42)
  } else {
    ctx.moveTo(ex - ew, ey)
    ctx.bezierCurveTo(ex - ew*0.62, ey - eh*1.28, ex + ew*0.62, ey - eh*1.28, ex + ew, ey)
  }
  ctx.stroke()
  ctx.restore()

  // 속눈썹 가닥
  ctx.save()
  for (let i = 0; i < 9; i++) {
    const t = i / 8
    let lx: number, ly: number, angle: number
    if (isCat) {
      lx = ex - ew + ew*2*t + (t > 0.72 ? (t - 0.72)*18*s : 0)
      ly = ey - eh*1.12*Math.sin(Math.PI*t*0.82) + (t > 0.72 ? -(1-t)*9*s : 0)
      angle = -Math.PI*0.5 - (t - 0.5)*0.28 + (t > 0.82 ? -0.38 : 0)
    } else {
      lx = ex - ew + ew*2*t
      ly = ey - eh*Math.sin(Math.PI*t)*1.22
      angle = -Math.PI*0.5 - (t - 0.5)*0.38
    }
    const llen = (3.8 + (t > 0.18 && t < 0.82 ? 3.2 : 0.8)) * s
    ctx.strokeStyle = '#09020e'
    ctx.lineWidth = (1.8 + (t > 0.28 && t < 0.72 ? 1 : 0)) * s
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(lx, ly)
    ctx.lineTo(lx + Math.cos(angle)*llen, ly + Math.sin(angle)*llen)
    ctx.stroke()
  }

  // 아래 속눈썹
  ctx.strokeStyle = rgba('#09020e', 0.42)
  ctx.lineWidth = 1.4*s
  ctx.beginPath()
  ctx.moveTo(ex - ew*0.78, ey)
  ctx.bezierCurveTo(ex - ew*0.28, ey + eh*0.72, ex + ew*0.28, ey + eh*0.72, ex + ew*0.78, ey)
  ctx.stroke()
  for (let i = 0; i < 5; i++) {
    const t = i/4
    const lx = ex - ew*0.78 + ew*1.56*t
    const ly = ey + eh*0.68*Math.sin(Math.PI*t)
    ctx.lineWidth = 0.9*s
    ctx.strokeStyle = rgba('#09020e', 0.28)
    ctx.beginPath()
    ctx.moveTo(lx, ly)
    ctx.lineTo(lx - 1.2*s, ly + 3.8*s)
    ctx.stroke()
  }
  ctx.restore()
}

// ─────────────────────────────────────────────────────────────────────────────
// 코
// ─────────────────────────────────────────────────────────────────────────────
function drawNose(ctx: CanvasRenderingContext2D, cfg: AvatarConfig, cx: number, fcy: number, s: number) {
  const sk = cfg.skin_color
  ctx.save()
  ctx.strokeStyle = rgba(darken(sk, 44), 0.36)
  ctx.lineWidth = 1.4*s
  ctx.lineCap = 'round'
  ;[-1, 1].forEach(side => {
    ctx.beginPath()
    ctx.arc(cx + side*12*s, fcy + 40*s, 5*s, Math.PI*0.15, Math.PI*0.85)
    ctx.stroke()
  })
  // 코끝 하이라이트
  const nlg = ctx.createRadialGradient(cx + 4*s, fcy + 30*s, 1*s, cx + 4*s, fcy + 30*s, 9*s)
  nlg.addColorStop(0, rgba('#ffffff', 0.58))
  nlg.addColorStop(1, rgba('#ffffff', 0))
  ctx.fillStyle = nlg
  ctx.beginPath()
  ctx.arc(cx + 4*s, fcy + 30*s, 9*s, 0, Math.PI*2)
  ctx.fill()
  ctx.restore()
}

// ─────────────────────────────────────────────────────────────────────────────
// 볼터치
// ─────────────────────────────────────────────────────────────────────────────
function drawBlush(ctx: CanvasRenderingContext2D, cfg: AvatarConfig, cx: number, fcy: number, s: number) {
  if (!cfg.blush_color || cfg.blush_color === 'none') return
  ;[-1, 1].forEach(side => {
    const bx = cx + side*68*s
    const by = fcy + 28*s
    const bg = ctx.createRadialGradient(bx, by, 2*s, bx, by, 40*s)
    bg.addColorStop(0, rgba(cfg.blush_color, 0.48))
    bg.addColorStop(0.52, rgba(cfg.blush_color, 0.24))
    bg.addColorStop(1, rgba(cfg.blush_color, 0))
    ctx.save()
    ctx.fillStyle = bg
    ctx.beginPath()
    ctx.ellipse(bx, by, 40*s, 25*s, 0, 0, Math.PI*2)
    ctx.fill()
    ctx.restore()
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// 입술
// ─────────────────────────────────────────────────────────────────────────────
function drawLips(ctx: CanvasRenderingContext2D, cfg: AvatarConfig, cx: number, fcy: number, s: number) {
  const lc = cfg.lip_color
  const lipY = fcy + 76*s

  ctx.save()

  // 아랫입술
  const log = ctx.createLinearGradient(cx, lipY, cx, lipY + 24*s)
  log.addColorStop(0, lc)
  log.addColorStop(0.38, lighten(lc, 14))
  log.addColorStop(1, darken(lc, 26))
  ctx.fillStyle = log
  ctx.beginPath()
  ctx.moveTo(cx - 33*s, lipY + 4*s)
  ctx.bezierCurveTo(cx - 20*s, lipY - 2*s, cx - 8*s, lipY + 17*s, cx, lipY + 18*s)
  ctx.bezierCurveTo(cx + 8*s, lipY + 17*s, cx + 20*s, lipY - 2*s, cx + 33*s, lipY + 4*s)
  ctx.bezierCurveTo(cx + 28*s, lipY + 30*s, cx + 14*s, lipY + 32*s, cx, lipY + 32*s)
  ctx.bezierCurveTo(cx - 14*s, lipY + 32*s, cx - 28*s, lipY + 30*s, cx - 33*s, lipY + 4*s)
  ctx.closePath()
  ctx.fill()

  // 윗입술
  const upg = ctx.createLinearGradient(cx, lipY - 14*s, cx, lipY + 5*s)
  upg.addColorStop(0, darken(lc, 16))
  upg.addColorStop(1, lc)
  ctx.fillStyle = upg
  ctx.beginPath()
  ctx.moveTo(cx - 33*s, lipY + 4*s)
  ctx.bezierCurveTo(cx - 24*s, lipY - 8*s, cx - 12*s, lipY - 14*s, cx - 5*s, lipY - 5*s)
  ctx.bezierCurveTo(cx - 1.5*s, lipY - 10*s, cx + 1.5*s, lipY - 10*s, cx + 5*s, lipY - 5*s)
  ctx.bezierCurveTo(cx + 12*s, lipY - 14*s, cx + 24*s, lipY - 8*s, cx + 33*s, lipY + 4*s)
  ctx.bezierCurveTo(cx + 20*s, lipY, cx + 8*s, lipY + 4*s, cx, lipY + 3.5*s)
  ctx.bezierCurveTo(cx - 8*s, lipY + 4*s, cx - 20*s, lipY, cx - 33*s, lipY + 4*s)
  ctx.closePath()
  ctx.fill()

  // 립 라인
  ctx.strokeStyle = rgba(darken(lc, 22), 0.7)
  ctx.lineWidth = 0.7*s
  ctx.beginPath()
  ctx.moveTo(cx - 33*s, lipY + 4*s)
  ctx.bezierCurveTo(cx - 24*s, lipY - 8*s, cx - 12*s, lipY - 14*s, cx - 5*s, lipY - 5*s)
  ctx.bezierCurveTo(cx - 1.5*s, lipY - 10*s, cx + 1.5*s, lipY - 10*s, cx + 5*s, lipY - 5*s)
  ctx.bezierCurveTo(cx + 12*s, lipY - 14*s, cx + 24*s, lipY - 8*s, cx + 33*s, lipY + 4*s)
  ctx.stroke()

  // 립글로스
  const glg = ctx.createRadialGradient(cx - 9*s, lipY + 20*s, 0, cx - 9*s, lipY + 20*s, 15*s)
  glg.addColorStop(0, rgba('#ffffff', 0.68))
  glg.addColorStop(0.5, rgba('#ffffff', 0.32))
  glg.addColorStop(1, rgba('#ffffff', 0))
  ctx.fillStyle = glg
  ctx.beginPath()
  ctx.ellipse(cx - 9*s, lipY + 20*s, 15*s, 7*s, -0.28, 0, Math.PI*2)
  ctx.fill()

  ctx.restore()
}

// ─────────────────────────────────────────────────────────────────────────────
// 앞머리
// ─────────────────────────────────────────────────────────────────────────────
function drawFrontHair(ctx: CanvasRenderingContext2D, cfg: AvatarConfig, cx: number, fcy: number, s: number) {
  const hc = cfg.hair_color
  const hl = cfg.hair_highlight || '#c8935a'
  const headTop = fcy - 115*s

  ctx.save()

  if (cfg.hair_style === 'bun') {
    // 번: 두피
    const cr = ctx.createRadialGradient(cx - 12*s, headTop, 5*s, cx, headTop + 32*s, 98*s)
    cr.addColorStop(0, lighten(hc, 24))
    cr.addColorStop(0.5, hc)
    cr.addColorStop(1, darken(hc, 30))
    ctx.fillStyle = cr
    ctx.beginPath()
    ctx.arc(cx, headTop + 20*s, 94*s, Math.PI*1.08, Math.PI*1.92, false)
    ctx.bezierCurveTo(cx + 15*s, headTop + 20*s, cx + 5*s, headTop + 20*s, cx, headTop + 20*s)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
    return
  }

  // 두피 크라운
  const crg = ctx.createRadialGradient(cx - 18*s, headTop, 8*s, cx, headTop + 32*s, 102*s)
  crg.addColorStop(0, lighten(hc, 24))
  crg.addColorStop(0.48, hc)
  crg.addColorStop(1, darken(hc, 30))
  ctx.fillStyle = crg
  ctx.beginPath()
  ctx.arc(cx, headTop + 18*s, 96*s, Math.PI*1.08, Math.PI*1.92, false)
  ctx.bezierCurveTo(cx + 12*s, headTop + 18*s, cx + 4*s, headTop + 18*s, cx, headTop + 18*s)
  ctx.closePath()
  ctx.fill()

  // 앞머리 패널
  const bg = ctx.createLinearGradient(cx - 96*s, headTop, cx + 96*s, headTop + 88*s)
  bg.addColorStop(0, lighten(hc, 18))
  bg.addColorStop(0.4, hc)
  bg.addColorStop(1, darken(hc, 36))
  ctx.fillStyle = bg

  if (cfg.hair_style === 'short') {
    ctx.beginPath()
    ctx.moveTo(cx - 90*s, headTop + 24*s)
    ctx.bezierCurveTo(cx - 72*s, headTop - 6*s, cx - 32*s, headTop - 20*s, cx, headTop - 20*s)
    ctx.bezierCurveTo(cx + 32*s, headTop - 20*s, cx + 72*s, headTop - 6*s, cx + 90*s, headTop + 24*s)
    ctx.bezierCurveTo(cx + 76*s, headTop + 48*s, cx + 42*s, headTop + 62*s, cx, headTop + 64*s)
    ctx.bezierCurveTo(cx - 42*s, headTop + 62*s, cx - 76*s, headTop + 48*s, cx - 90*s, headTop + 24*s)
    ctx.closePath()
    ctx.fill()
  } else {
    // 중앙 가르마 기반 앞머리
    ctx.beginPath()
    ctx.moveTo(cx - 94*s, headTop + 26*s)
    ctx.bezierCurveTo(cx - 76*s, headTop - 8*s, cx - 36*s, headTop - 22*s, cx - 4*s, headTop - 20*s)
    ctx.lineTo(cx + 4*s, headTop - 20*s)
    ctx.bezierCurveTo(cx + 36*s, headTop - 22*s, cx + 76*s, headTop - 8*s, cx + 94*s, headTop + 26*s)
    ctx.bezierCurveTo(cx + 80*s, headTop + 38*s, cx + 56*s, headTop + 56*s, cx + 14*s, headTop + 62*s)
    ctx.lineTo(cx + 4*s, headTop - 20*s)
    ctx.lineTo(cx - 4*s, headTop - 20*s)
    ctx.lineTo(cx - 14*s, headTop + 62*s)
    ctx.bezierCurveTo(cx - 56*s, headTop + 56*s, cx - 80*s, headTop + 38*s, cx - 94*s, headTop + 26*s)
    ctx.closePath()
    ctx.fill()

    // 앞머리 스트랜드
    const strandData = [
      { x: cx - 72*s, curve: -10*s, len: 38*s },
      { x: cx - 46*s, curve: -5*s,  len: 45*s },
      { x: cx - 20*s, curve: 4*s,   len: 40*s },
      { x: cx + 20*s, curve: -4*s,  len: 40*s },
      { x: cx + 46*s, curve: 5*s,   len: 45*s },
      { x: cx + 72*s, curve: 10*s,  len: 38*s },
    ]
    const bangBase = headTop + 58*s
    strandData.forEach(({ x, curve, len }) => {
      const sg = ctx.createLinearGradient(x, bangBase, x + curve, bangBase + len)
      sg.addColorStop(0, darken(hc, 18))
      sg.addColorStop(1, rgba(darken(hc, 28), 0))
      ctx.strokeStyle = sg
      ctx.lineWidth = 2.8*s
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(x, bangBase)
      ctx.bezierCurveTo(x + curve*0.3, bangBase + len*0.42, x + curve*0.7, bangBase + len*0.72, x + curve, bangBase + len)
      ctx.stroke()
    })

    // 크라운 하이라이트
    const chl = ctx.createRadialGradient(cx - 16*s, headTop - 4*s, 2*s, cx - 16*s, headTop - 4*s, 55*s)
    chl.addColorStop(0, rgba(hl, 0.68))
    chl.addColorStop(0.42, rgba(hl, 0.32))
    chl.addColorStop(1, rgba(hl, 0))
    ctx.fillStyle = chl
    ctx.beginPath()
    ctx.ellipse(cx - 16*s, headTop + 8*s, 62*s, 44*s, -0.28, 0, Math.PI*2)
    ctx.fill()
  }

  ctx.restore()
}

// ─────────────────────────────────────────────────────────────────────────────
// 목걸이
// ─────────────────────────────────────────────────────────────────────────────
function drawNecklace(ctx: CanvasRenderingContext2D, cfg: AvatarConfig, cx: number, fcy: number, s: number) {
  const neckBot = fcy + 215*s
  const chainY = neckBot + 32*s

  ctx.save()

  // 체인
  ctx.strokeStyle = '#c2c2cc'
  ctx.lineWidth = 1.1*s
  ctx.setLineDash([2.8*s, 1.8*s])
  ctx.beginPath()
  ctx.moveTo(cx - 56*s, neckBot - 4*s)
  ctx.bezierCurveTo(cx - 28*s, chainY, cx + 28*s, chainY, cx + 56*s, neckBot - 4*s)
  ctx.stroke()
  ctx.setLineDash([])

  // 십자가
  const px = cx
  const py = chainY + 9*s
  const cs = 10*s

  // 그림자
  ctx.fillStyle = rgba('#404040', 0.28)
  ctx.fillRect(px - cs*0.18 + 1.2*s, py - cs + 1.2*s, cs*0.36, cs*2)
  ctx.fillRect(px - cs + 1.2*s, py - cs*0.32 + 1.2*s, cs*2, cs*0.64)

  // 십자가 본체
  const cg = ctx.createLinearGradient(px - cs, py, px + cs, py)
  cg.addColorStop(0, '#a2a2aa')
  cg.addColorStop(0.4, '#eaeaf2')
  cg.addColorStop(0.62, '#d2d2da')
  cg.addColorStop(1, '#929298')
  ctx.fillStyle = cg

  // 세로
  ctx.save()
  ctx.beginPath()
  if (ctx.roundRect) ctx.roundRect(px - cs*0.18, py - cs, cs*0.36, cs*2, 1.5*s)
  else ctx.rect(px - cs*0.18, py - cs, cs*0.36, cs*2)
  ctx.fill()
  // 가로
  ctx.beginPath()
  if (ctx.roundRect) ctx.roundRect(px - cs, py - cs*0.32, cs*2, cs*0.64, 1.5*s)
  else ctx.rect(px - cs, py - cs*0.32, cs*2, cs*0.64)
  ctx.fill()
  ctx.restore()

  // 십자가 하이라이트
  ctx.fillStyle = rgba('#ffffff', 0.52)
  ctx.beginPath()
  if (ctx.roundRect) ctx.roundRect(px - cs*0.07, py - cs, cs*0.15, cs*0.82, 1*s)
  else ctx.rect(px - cs*0.07, py - cs, cs*0.15, cs*0.82)
  ctx.fill()

  ctx.restore()
}

// ─────────────────────────────────────────────────────────────────────────────
// 컴포넌트
// ─────────────────────────────────────────────────────────────────────────────
export default function AvatarRenderer3D({
  config,
  size = 320,
  showBg = true,
  autoRotate = true,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rafRef    = useRef<number>(0)
  const timeRef   = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width  = size * dpr
    canvas.height = size * dpr
    canvas.style.width  = `${size}px`
    canvas.style.height = `${size}px`
    ctx.scale(dpr, dpr)

    const loop = () => {
      timeRef.current += 0.011
      drawAvatar(ctx, config, size, size, autoRotate ? timeRef.current : 0)
      rafRef.current = requestAnimationFrame(loop)
    }
    loop()

    return () => cancelAnimationFrame(rafRef.current)
  }, [config, size, showBg, autoRotate])

  return (
    <canvas
      ref={canvasRef}
      style={{
        borderRadius: size * 0.08,
        display: 'block',
        imageRendering: 'auto',
      }}
    />
  )
}
