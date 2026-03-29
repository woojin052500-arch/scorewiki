'use client'
/**
 * AvatarRenderer3D.tsx
 * 제페토급 Canvas 2D 아바타 렌더러
 * - roundRect 폴리필 내장 (Samsung WebView 크래시 방지)
 * - Canvas API는 브라우저 내장, 별도 발급 불필요
 */

import { useEffect, useRef } from 'react'
import type { AvatarConfig } from './AvatarConfig'

interface Props {
  config: AvatarConfig
  size?: number
  showBg?: boolean   // AvatarRenderer.tsx 호환용 (내부적으로 bg_value 사용)
  autoRotate?: boolean
}

// ─── 색상 유틸 ────────────────────────────────────────────
function hexRgb(h: string) {
  h = h.replace('#', '')
  return { r: parseInt(h.slice(0,2),16), g: parseInt(h.slice(2,4),16), b: parseInt(h.slice(4,6),16) }
}
function rgba(h: string, a: number) {
  const { r, g, b } = hexRgb(h)
  return `rgba(${r},${g},${b},${a})`
}
function lighten(h: string, n: number) {
  const { r, g, b } = hexRgb(h)
  return `rgb(${Math.min(255,r+n)},${Math.min(255,g+n)},${Math.min(255,b+n)})`
}
function darken(h: string, n: number) {
  const { r, g, b } = hexRgb(h)
  return `rgb(${Math.max(0,r-n)},${Math.max(0,g-n)},${Math.max(0,b-n)})`
}

// ─── roundRect 폴리필 ─────────────────────────────────────
// Samsung WebView 등 구형 브라우저에서 ctx.roundRect 없음 → 직접 구현
function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, radius: number) {
  const r = Math.min(radius, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

// ─── 메인 드로우 ──────────────────────────────────────────
function drawAvatar(ctx: CanvasRenderingContext2D, cfg: AvatarConfig, W: number, H: number) {
  ctx.clearRect(0, 0, W, H)
  const cx = W / 2
  const fcy = H * 0.375   // 얼굴 중심 Y
  const bot = H + 20      // 머리카락 하단

  // 파생 색상
  const hc  = cfg.hair_color
  const hl  = cfg.hair_highlight || '#c8935a'
  const hw  = '#d0ccc4'                        // 회색 하이라이트 스트랜드
  const sk  = cfg.skin_color
  const ec  = cfg.eye_color
  const sh  = cfg.eyeshadow_color || '#c06090'
  const lc  = cfg.lip_color
  const bc  = cfg.blush_color || '#e8809a'
  const oc  = cfg.outfit_color

  // ── 배경 ──────────────────────────────────────────────
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, cfg.bg_value || '#eeeceb')
  bg.addColorStop(1, '#f9f7f5')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  const sg2 = ctx.createRadialGradient(cx, H*0.92, 10, cx, H*0.88, 180)
  sg2.addColorStop(0, rgba('#b0a898', 0.28))
  sg2.addColorStop(1, rgba('#b0a898', 0))
  ctx.fillStyle = sg2
  ctx.beginPath()
  ctx.ellipse(cx, H*0.92, 160, 30, 0, 0, Math.PI*2)
  ctx.fill()

  // ── 뒷머리 ──────────────────────────────────────────
  _drawBackHair(ctx, cx, fcy, bot, hc, hl, hw)

  // ── 목 ──────────────────────────────────────────────
  _drawNeck(ctx, cx, fcy, sk)

  // ── 의상 ────────────────────────────────────────────
  _drawOutfit(ctx, cx, fcy, H, sk, oc)

  // ── 귀 ──────────────────────────────────────────────
  _drawEars(ctx, cx, fcy, sk)

  // ── 얼굴 ────────────────────────────────────────────
  _drawFace(ctx, cx, fcy, sk)

  // ── 눈썹 ────────────────────────────────────────────
  _drawEyebrows(ctx, cx, fcy, hc, cfg.eyebrow_style)

  // ── 눈 ──────────────────────────────────────────────
  _drawEyes(ctx, cx, fcy, ec, sh)

  // ── 코 ──────────────────────────────────────────────
  _drawNose(ctx, cx, fcy, sk)

  // ── 볼터치 ──────────────────────────────────────────
  if (bc && bc !== 'none') _drawBlush(ctx, cx, fcy, bc)

  // ── 입술 ────────────────────────────────────────────
  _drawLips(ctx, cx, fcy, lc)

  // ── 앞머리 ──────────────────────────────────────────
  _drawFrontHair(ctx, cx, fcy, hc, hl, hw)

  // ── 목걸이 ──────────────────────────────────────────
  _drawNecklace(ctx, cx, fcy)
}

// ─────────────────────────────────────────────────────────
// 뒷머리 (매우 긴, 갈색 + 회색 하이라이트)
// ─────────────────────────────────────────────────────────
function _drawBackHair(
  ctx: CanvasRenderingContext2D,
  cx: number, fcy: number, bot: number,
  hc: string, hl: string, hw: string
) {
  // 왼쪽 뭉치
  const lgL = ctx.createLinearGradient(cx-180, fcy-200, cx-55, bot)
  lgL.addColorStop(0, lighten(hc,22))
  lgL.addColorStop(0.15, hc)
  lgL.addColorStop(0.55, darken(hc,18))
  lgL.addColorStop(1, darken(hc,40))
  ctx.fillStyle = lgL
  ctx.beginPath()
  ctx.moveTo(cx-52, fcy-195)
  ctx.bezierCurveTo(cx-135, fcy-160, cx-172, fcy-68, cx-168, fcy+30)
  ctx.bezierCurveTo(cx-162, fcy+148, cx-148, fcy+280, cx-128, bot)
  ctx.lineTo(cx-72, bot)
  ctx.bezierCurveTo(cx-88, fcy+265, cx-98, fcy+128, cx-92, fcy+28)
  ctx.bezierCurveTo(cx-88, fcy-58, cx-62, fcy-145, cx-38, fcy-190)
  ctx.closePath()
  ctx.fill()

  // 오른쪽 뭉치
  const lgR = ctx.createLinearGradient(cx+55, fcy-200, cx+180, bot)
  lgR.addColorStop(0, lighten(hc,18))
  lgR.addColorStop(0.12, hc)
  lgR.addColorStop(0.5, darken(hc,20))
  lgR.addColorStop(1, darken(hc,42))
  ctx.fillStyle = lgR
  ctx.beginPath()
  ctx.moveTo(cx+52, fcy-195)
  ctx.bezierCurveTo(cx+135, fcy-160, cx+172, fcy-68, cx+168, fcy+30)
  ctx.bezierCurveTo(cx+162, fcy+148, cx+148, fcy+280, cx+128, bot)
  ctx.lineTo(cx+72, bot)
  ctx.bezierCurveTo(cx+88, fcy+265, cx+98, fcy+128, cx+92, fcy+28)
  ctx.bezierCurveTo(cx+88, fcy-58, cx+62, fcy-145, cx+38, fcy-190)
  ctx.closePath()
  ctx.fill()

  // 머리카락 결 — 왼쪽
  const strandsL = [
    { x: cx-155, c: -8, op: 0.42 },
    { x: cx-138, c: -4, op: 0.55 },
    { x: cx-120, c:  2, op: 0.48 },
    { x: cx-104, c:  6, op: 0.38 },
    { x: cx- 90, c:  4, op: 0.32 },
  ]
  strandsL.forEach(({ x, c, op }) => {
    const s = ctx.createLinearGradient(x, fcy-120, x+c, bot)
    s.addColorStop(0, rgba(hl, 0))
    s.addColorStop(0.18, rgba(hl, op))
    s.addColorStop(0.62, rgba(hl, op*0.62))
    s.addColorStop(1, rgba(hl, 0))
    ctx.strokeStyle = s
    ctx.lineWidth = 2.8
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x, fcy-120)
    ctx.bezierCurveTo(x+c*0.3, fcy+80, x+c*0.7, fcy+250, x+c, bot)
    ctx.stroke()
  })

  // 흰/회색 하이라이트 스트랜드
  const wStrands = [
    { x: cx-78, c: -3, op: 0.55, w: 3.2 },
    { x: cx-62, c:  2, op: 0.68, w: 2.8 },
    { x: cx+62, c: -2, op: 0.62, w: 2.8 },
    { x: cx+78, c:  3, op: 0.52, w: 3.2 },
  ]
  wStrands.forEach(({ x, c, op, w }) => {
    const s = ctx.createLinearGradient(x, fcy-180, x+c, bot*0.7)
    s.addColorStop(0, rgba(hw, 0))
    s.addColorStop(0.1, rgba(hw, op))
    s.addColorStop(0.5, rgba(hw, op*0.75))
    s.addColorStop(1, rgba(hw, 0))
    ctx.strokeStyle = s
    ctx.lineWidth = w
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x, fcy-180)
    ctx.bezierCurveTo(x+c*0.4, fcy+60, x+c*0.8, fcy+220, x+c, bot*0.72)
    ctx.stroke()
  })

  // 머리카락 결 — 오른쪽
  const strandsR = [
    { x: cx+155, c:  8, op: 0.42 },
    { x: cx+138, c:  4, op: 0.52 },
    { x: cx+120, c: -2, op: 0.45 },
    { x: cx+104, c: -6, op: 0.38 },
  ]
  strandsR.forEach(({ x, c, op }) => {
    const s = ctx.createLinearGradient(x, fcy-120, x+c, bot)
    s.addColorStop(0, rgba(hl, 0))
    s.addColorStop(0.2, rgba(hl, op))
    s.addColorStop(0.65, rgba(hl, op*0.55))
    s.addColorStop(1, rgba(hl, 0))
    ctx.strokeStyle = s
    ctx.lineWidth = 2.6
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x, fcy-120)
    ctx.bezierCurveTo(x+c*0.35, fcy+70, x+c*0.7, fcy+240, x+c, bot)
    ctx.stroke()
  })
}

// ─────────────────────────────────────────────────────────
// 목
// ─────────────────────────────────────────────────────────
function _drawNeck(ctx: CanvasRenderingContext2D, cx: number, fcy: number, sk: string) {
  const nt = fcy + 132, nb = fcy + 230

  const ng = ctx.createLinearGradient(cx-42, 0, cx+42, 0)
  ng.addColorStop(0, darken(sk,22))
  ng.addColorStop(0.25, sk)
  ng.addColorStop(0.6, lighten(sk,16))
  ng.addColorStop(1, darken(sk,26))
  ctx.fillStyle = ng
  ctx.beginPath()
  ctx.moveTo(cx-32, nt)
  ctx.bezierCurveTo(cx-34, nt+35, cx-38, nb-22, cx-44, nb)
  ctx.lineTo(cx+44, nb)
  ctx.bezierCurveTo(cx+38, nb-22, cx+34, nt+35, cx+32, nt)
  ctx.closePath()
  ctx.fill()

  // 목 측면 그림자
  const ns = ctx.createLinearGradient(cx-44, 0, cx-18, 0)
  ns.addColorStop(0, rgba(darken(sk,48), 0.52))
  ns.addColorStop(1, rgba(darken(sk,48), 0))
  ctx.fillStyle = ns
  ctx.beginPath()
  ctx.moveTo(cx-32, nt)
  ctx.bezierCurveTo(cx-34, nt+35, cx-38, nb-22, cx-44, nb)
  ctx.lineTo(cx-20, nb)
  ctx.lineTo(cx-16, nt)
  ctx.closePath()
  ctx.fill()

  // 쇄골
  ctx.strokeStyle = rgba(darken(sk,40), 0.32)
  ctx.lineWidth = 1.6
  ctx.lineCap = 'round'
  ;[-1, 1].forEach(side => {
    ctx.beginPath()
    ctx.moveTo(cx + side*44, nb-6)
    ctx.bezierCurveTo(cx + side*80, nb+10, cx + side*112, nb+25, cx + side*140, nb+12)
    ctx.stroke()
  })
}

// ─────────────────────────────────────────────────────────
// 의상 (오프숄더)
// ─────────────────────────────────────────────────────────
function _drawBow(ctx: CanvasRenderingContext2D, bx: number, by: number) {
  ctx.save()
  ;[-1, 1].forEach(side => {
    const bg = ctx.createRadialGradient(bx + side*14, by-4, 0, bx + side*14, by, 18)
    bg.addColorStop(0, '#ffffff')
    bg.addColorStop(1, '#d8d8d8')
    ctx.fillStyle = bg
    ctx.strokeStyle = rgba('#999999', 0.4)
    ctx.lineWidth = 0.7
    ctx.beginPath()
    ctx.moveTo(bx, by)
    ctx.bezierCurveTo(bx + side*26, by-14, bx + side*32, by-5, bx + side*22, by+7)
    ctx.bezierCurveTo(bx + side*28, by+10, bx + side*22, by+17, bx, by)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  })
  const kg = ctx.createRadialGradient(bx, by+2, 0, bx, by+2, 7)
  kg.addColorStop(0, '#ffffff')
  kg.addColorStop(1, '#cccccc')
  ctx.fillStyle = kg
  ctx.beginPath()
  ctx.ellipse(bx, by+2, 6, 6, 0, 0, Math.PI*2)
  ctx.fill()
  ctx.restore()
}

function _drawOutfit(
  ctx: CanvasRenderingContext2D,
  cx: number, fcy: number, H: number,
  sk: string, oc: string
) {
  const bt = fcy + 225
  const bb = H + 10

  // 어깨/가슴 피부
  const shg = ctx.createRadialGradient(cx, bt+25, 5, cx, bt+25, 200)
  shg.addColorStop(0, lighten(sk,14))
  shg.addColorStop(0.45, sk)
  shg.addColorStop(1, darken(sk,28))
  ctx.fillStyle = shg
  ctx.beginPath()
  ctx.moveTo(cx-175, bt+8)
  ctx.bezierCurveTo(cx-120, bt-12, cx-62, bt+4, cx, bt+14)
  ctx.bezierCurveTo(cx+62, bt+4, cx+120, bt-12, cx+175, bt+8)
  ctx.lineTo(cx+175, bt+68)
  ctx.bezierCurveTo(cx+148, bt+58, cx+112, bt+52, cx+68, bt+54)
  ctx.bezierCurveTo(cx+48, bt+76, cx+22, bt+88, cx, bt+88)
  ctx.bezierCurveTo(cx-22, bt+88, cx-48, bt+76, cx-68, bt+54)
  ctx.bezierCurveTo(cx-112, bt+52, cx-148, bt+58, cx-175, bt+68)
  ctx.closePath()
  ctx.fill()

  // 가슴 파임 쉐도우
  const csg = ctx.createRadialGradient(cx, bt+60, 2, cx, bt+60, 60)
  csg.addColorStop(0, rgba(darken(sk,35), 0.5))
  csg.addColorStop(1, rgba(darken(sk,35), 0))
  ctx.fillStyle = csg
  ctx.beginPath()
  ctx.ellipse(cx, bt+60, 55, 38, 0, 0, Math.PI*2)
  ctx.fill()

  // 의상 본체
  const og = ctx.createLinearGradient(cx-175, bt+62, cx+175, bb)
  og.addColorStop(0, lighten(oc, 12))
  og.addColorStop(0.28, oc)
  og.addColorStop(0.7, darken(oc, 12))
  og.addColorStop(1, darken(oc, 22))
  ctx.fillStyle = og
  ctx.beginPath()
  ctx.moveTo(cx-175, bt+62)
  ctx.bezierCurveTo(cx-148, bt+55, cx-108, bt+50, cx-68, bt+52)
  ctx.bezierCurveTo(cx-45, bt+74, cx-22, bt+88, cx, bt+90)
  ctx.bezierCurveTo(cx+22, bt+88, cx+45, bt+74, cx+68, bt+52)
  ctx.bezierCurveTo(cx+108, bt+50, cx+148, bt+55, cx+175, bt+62)
  ctx.bezierCurveTo(cx+195, bt+115, cx+188, bb-32, cx+170, bb)
  ctx.lineTo(cx-170, bb)
  ctx.bezierCurveTo(cx-188, bb-32, cx-195, bt+115, cx-175, bt+62)
  ctx.closePath()
  ctx.fill()

  // 의상 왼쪽 하이라이트
  const oHL = ctx.createLinearGradient(cx-175, bt+62, cx-80, bb)
  oHL.addColorStop(0, rgba(lighten(oc, 60), 0.3))
  oHL.addColorStop(0.45, rgba(lighten(oc, 40), 0.12))
  oHL.addColorStop(1, rgba(lighten(oc, 40), 0))
  ctx.fillStyle = oHL
  ctx.beginPath()
  ctx.moveTo(cx-175, bt+62)
  ctx.bezierCurveTo(cx-148, bt+55, cx-108, bt+50, cx-68, bt+52)
  ctx.bezierCurveTo(cx-88, bt+80, cx-110, bt+140, cx-125, bb)
  ctx.lineTo(cx-170, bb)
  ctx.bezierCurveTo(cx-188, bb-32, cx-195, bt+115, cx-175, bt+62)
  ctx.closePath()
  ctx.fill()

  // 네크라인 테두리
  ctx.strokeStyle = rgba(darken(oc, 32), 0.7)
  ctx.lineWidth = 2.2
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(cx-68, bt+52)
  ctx.bezierCurveTo(cx-45, bt+74, cx-22, bt+88, cx, bt+90)
  ctx.bezierCurveTo(cx+22, bt+88, cx+45, bt+74, cx+68, bt+52)
  ctx.stroke()

  _drawBow(ctx, cx, bt+92)
}

// ─────────────────────────────────────────────────────────
// 귀
// ─────────────────────────────────────────────────────────
function _drawEars(ctx: CanvasRenderingContext2D, cx: number, fcy: number, sk: string) {
  const fw = 90
  ;[-1, 1].forEach(side => {
    const ex = cx + side*fw, ey = fcy + 14
    const eg = ctx.createRadialGradient(ex + side*7, ey, 2, ex, ey, 20)
    eg.addColorStop(0, lighten(sk,10))
    eg.addColorStop(1, darken(sk,26))
    ctx.fillStyle = eg
    ctx.beginPath()
    ctx.ellipse(ex, ey, 15, 22, side*0.14, 0, Math.PI*2)
    ctx.fill()
    ctx.fillStyle = rgba(darken(sk,38), 0.28)
    ctx.beginPath()
    ctx.ellipse(ex, ey, 8, 13, side*0.14, 0, Math.PI*2)
    ctx.fill()
  })
}

// ─────────────────────────────────────────────────────────
// 얼굴
// ─────────────────────────────────────────────────────────
function _drawFace(ctx: CanvasRenderingContext2D, cx: number, fcy: number, sk: string) {
  const fw = 90, fh = 120

  const sg = ctx.createRadialGradient(cx-24, fcy-38, 6, cx, fcy, 158)
  sg.addColorStop(0, lighten(sk,32))
  sg.addColorStop(0.28, lighten(sk,16))
  sg.addColorStop(0.58, sk)
  sg.addColorStop(0.84, darken(sk,14))
  sg.addColorStop(1, darken(sk,36))

  ctx.save()
  ctx.beginPath()
  ctx.ellipse(cx, fcy, fw, fh, 0, 0, Math.PI*2)
  ctx.fillStyle = sg
  ctx.fill()

  // 양볼 쉐도우
  ;[-1, 1].forEach(side => {
    const ss = ctx.createLinearGradient(cx + side*fw*0.55, fcy, cx + side*fw, fcy)
    ss.addColorStop(0, rgba(darken(sk,28), 0))
    ss.addColorStop(1, rgba(darken(sk,48), 0.44))
    ctx.fillStyle = ss
    ctx.fill()
  })

  // 이마 하이라이트
  const ih = ctx.createRadialGradient(cx, fcy-fh*0.55, 2, cx, fcy-fh*0.55, 70)
  ih.addColorStop(0, rgba('#ffffff', 0.26))
  ih.addColorStop(1, rgba('#ffffff', 0))
  ctx.fillStyle = ih
  ctx.fill()

  ctx.restore()
}

// ─────────────────────────────────────────────────────────
// 눈썹
// ─────────────────────────────────────────────────────────
function _drawEyebrows(
  ctx: CanvasRenderingContext2D,
  cx: number, fcy: number,
  hc: string, style?: string
) {
  const bc = darken(hc, 10)
  const browY = fcy - 62
  const thick = style === 'thick' ? 6 : style === 'thin' ? 3 : 5.5

  ;[-1, 1].forEach(side => {
    const bx = cx + side*53
    const bg = ctx.createLinearGradient(bx-30, 0, bx+30, 0)
    bg.addColorStop(0, rgba(bc, 0.32))
    bg.addColorStop(0.25, bc)
    bg.addColorStop(0.75, bc)
    bg.addColorStop(1, rgba(bc, 0.25))
    ctx.save()
    ctx.strokeStyle = bg
    ctx.lineWidth = thick
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(bx-30, browY+5)
    ctx.bezierCurveTo(bx-14, browY-10, bx+10, browY-10, bx+30, browY+4)
    ctx.stroke()
    ctx.restore()
  })
}

// ─────────────────────────────────────────────────────────
// 눈
// ─────────────────────────────────────────────────────────
function _drawEyes(ctx: CanvasRenderingContext2D, cx: number, fcy: number, ec: string, sh: string) {
  const eyeY = fcy - 22
  ;[-1, 1].forEach(side => _drawOneEye(ctx, cx + side*53, eyeY, ec, sh))
}

function _drawOneEye(
  ctx: CanvasRenderingContext2D,
  ex: number, ey: number,
  ec: string, sh: string
) {
  const ew = 40, eh = 20

  // 아이섀도우 (핑크-보라)
  const esg = ctx.createRadialGradient(ex, ey-8, 1, ex, ey, 58)
  esg.addColorStop(0, rgba(sh, 0.7))
  esg.addColorStop(0.45, rgba(sh, 0.4))
  esg.addColorStop(0.72, rgba(sh, 0.18))
  esg.addColorStop(1, rgba(sh, 0))
  ctx.fillStyle = esg
  ctx.beginPath()
  ctx.ellipse(ex, ey-10, ew*1.55, eh*2.2, 0, 0, Math.PI*2)
  ctx.fill()

  // 아래 핑크
  const lsg = ctx.createRadialGradient(ex, ey+18, 1, ex, ey+18, 36)
  lsg.addColorStop(0, rgba(sh, 0.38))
  lsg.addColorStop(1, rgba(sh, 0))
  ctx.fillStyle = lsg
  ctx.beginPath()
  ctx.ellipse(ex, ey+18, 36, 18, 0, 0, Math.PI*2)
  ctx.fill()

  function eyePath() {
    ctx.beginPath()
    ctx.moveTo(ex-ew, ey)
    ctx.bezierCurveTo(ex-ew*0.58, ey-eh*1.28, ex+ew*0.58, ey-eh*1.28, ex+ew, ey-eh*0.3)
    ctx.bezierCurveTo(ex+ew*1.15, ey-eh*0.72, ex+ew*0.72, ey+eh*0.78, ex+ew*0.15, ey+eh*0.72)
    ctx.bezierCurveTo(ex-ew*0.28, ey+eh, ex-ew*0.82, ey+eh*0.62, ex-ew, ey)
    ctx.closePath()
  }

  // 흰자
  const scg = ctx.createRadialGradient(ex-10, ey-7, 1, ex, ey, ew)
  scg.addColorStop(0, '#ffffff')
  scg.addColorStop(0.7, '#f8f4fd')
  scg.addColorStop(1, '#ede5f8')
  ctx.save()
  eyePath()
  ctx.fillStyle = scg
  ctx.fill()

  // 위 그림자
  const ts = ctx.createLinearGradient(ex, ey-eh, ex, ey)
  ts.addColorStop(0, rgba('#b8a0d0', 0.45))
  ts.addColorStop(0.45, rgba('#b8a0d0', 0))
  ctx.fillStyle = ts
  ctx.fill()

  eyePath()
  ctx.clip()

  // 홍채
  const ir = 15.5
  const ig = ctx.createRadialGradient(ex-3, ey-3, 0.5, ex, ey, ir)
  ig.addColorStop(0, lighten(ec,38))
  ig.addColorStop(0.38, ec)
  ig.addColorStop(0.85, darken(ec,30))
  ig.addColorStop(1, darken(ec,50))
  ctx.fillStyle = ig
  ctx.beginPath()
  ctx.arc(ex, ey, ir, 0, Math.PI*2)
  ctx.fill()

  // 홍채 방사선
  ctx.strokeStyle = rgba(darken(ec,20), 0.35)
  ctx.lineWidth = 0.5
  for (let i = 0; i < 14; i++) {
    const a = i/14*Math.PI*2
    ctx.beginPath()
    ctx.moveTo(ex + Math.cos(a)*5, ey + Math.sin(a)*5)
    ctx.lineTo(ex + Math.cos(a)*ir, ey + Math.sin(a)*ir)
    ctx.stroke()
  }

  // 동공
  const pg = ctx.createRadialGradient(ex-2, ey-2, 0, ex, ey, 9)
  pg.addColorStop(0, '#180022')
  pg.addColorStop(1, '#060008')
  ctx.fillStyle = pg
  ctx.beginPath()
  ctx.arc(ex, ey, 8.5, 0, Math.PI*2)
  ctx.fill()

  // 하이라이트
  const h1 = ctx.createRadialGradient(ex-7, ey-7, 0, ex-7, ey-7, 7.5)
  h1.addColorStop(0, 'rgba(255,255,255,0.98)')
  h1.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = h1
  ctx.beginPath()
  ctx.arc(ex-7, ey-7, 7.5, 0, Math.PI*2)
  ctx.fill()

  const h2 = ctx.createRadialGradient(ex+6, ey+4, 0, ex+6, ey+4, 3.5)
  h2.addColorStop(0, 'rgba(255,255,255,0.78)')
  h2.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = h2
  ctx.beginPath()
  ctx.arc(ex+6, ey+4, 3.5, 0, Math.PI*2)
  ctx.fill()

  ctx.restore()

  // 위 속눈썹 라인
  ctx.save()
  ctx.strokeStyle = '#08010d'
  ctx.lineWidth = 4.2
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  eyePath()
  ctx.clip()
  ctx.beginPath()
  ctx.moveTo(ex-ew, ey)
  ctx.bezierCurveTo(ex-ew*0.58, ey-eh*1.35, ex+ew*0.58, ey-eh*1.35, ex+ew, ey-eh*0.32)
  ctx.bezierCurveTo(ex+ew*1.18, ey-eh*0.8, ex+ew*1.06, ey-eh*0.45, ex+ew, ey-eh*0.32)
  ctx.stroke()
  ctx.restore()

  // 속눈썹 가닥 (캣아이)
  ctx.save()
  for (let i = 0; i < 11; i++) {
    const t = i/10
    const isCat = t > 0.75
    const lx = ex-ew + ew*2*t + (isCat ? (t-0.75)*20 : 0)
    const ly = ey-eh*Math.sin(Math.PI*t*0.85)*1.28 + (isCat ? -(t-0.75)*12 : 0)
    const angle = -Math.PI*0.5 - (t-0.5)*0.42 + (isCat ? -0.5 : 0)
    const llen = 4.5 + (t > 0.2 && t < 0.8 ? 3.8 : 0.8)
    ctx.strokeStyle = '#08010d'
    ctx.lineWidth = 1.9 + (t > 0.3 && t < 0.7 ? 1.2 : 0)
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(lx, ly)
    ctx.lineTo(lx + Math.cos(angle)*llen, ly + Math.sin(angle)*llen)
    ctx.stroke()
  }
  // 아래 속눈썹
  ctx.strokeStyle = rgba('#08010d', 0.38)
  ctx.lineWidth = 1.3
  ctx.beginPath()
  ctx.moveTo(ex-ew*0.75, ey)
  ctx.bezierCurveTo(ex-ew*0.25, ey+eh*0.75, ex+ew*0.25, ey+eh*0.75, ex+ew*0.75, ey)
  ctx.stroke()
  for (let i = 0; i < 6; i++) {
    const t = i/5
    const lx = ex-ew*0.75 + ew*1.5*t
    const ly = ey + eh*0.72*Math.sin(Math.PI*t)
    ctx.lineWidth = 0.85
    ctx.strokeStyle = rgba('#08010d', 0.25)
    ctx.beginPath()
    ctx.moveTo(lx, ly)
    ctx.lineTo(lx-1, ly+4)
    ctx.stroke()
  }
  ctx.restore()
}

// ─────────────────────────────────────────────────────────
// 코
// ─────────────────────────────────────────────────────────
function _drawNose(ctx: CanvasRenderingContext2D, cx: number, fcy: number, sk: string) {
  ctx.save()
  ctx.strokeStyle = rgba(darken(sk,46), 0.34)
  ctx.lineWidth = 1.35
  ctx.lineCap = 'round'
  ;[-1, 1].forEach(side => {
    ctx.beginPath()
    ctx.arc(cx + side*13, fcy+44, 5.5, Math.PI*0.18, Math.PI*0.82)
    ctx.stroke()
  })
  const nlg = ctx.createRadialGradient(cx+5, fcy+33, 0, cx+5, fcy+33, 10)
  nlg.addColorStop(0, rgba('#ffffff', 0.62))
  nlg.addColorStop(1, rgba('#ffffff', 0))
  ctx.fillStyle = nlg
  ctx.beginPath()
  ctx.arc(cx+5, fcy+33, 10, 0, Math.PI*2)
  ctx.fill()
  ctx.restore()
}

// ─────────────────────────────────────────────────────────
// 볼터치
// ─────────────────────────────────────────────────────────
function _drawBlush(ctx: CanvasRenderingContext2D, cx: number, fcy: number, bc: string) {
  ;[-1, 1].forEach(side => {
    const bx = cx + side*72, by = fcy+32
    const bg = ctx.createRadialGradient(bx, by, 1, bx, by, 44)
    bg.addColorStop(0, rgba(bc, 0.52))
    bg.addColorStop(0.5, rgba(bc, 0.26))
    bg.addColorStop(1, rgba(bc, 0))
    ctx.fillStyle = bg
    ctx.beginPath()
    ctx.ellipse(bx, by, 44, 27, 0, 0, Math.PI*2)
    ctx.fill()
  })
}

// ─────────────────────────────────────────────────────────
// 입술
// ─────────────────────────────────────────────────────────
function _drawLips(ctx: CanvasRenderingContext2D, cx: number, fcy: number, lc: string) {
  const ly = fcy + 80
  ctx.save()

  // 아랫입술
  const log = ctx.createLinearGradient(cx, ly, cx, ly+28)
  log.addColorStop(0, lc)
  log.addColorStop(0.35, lighten(lc,16))
  log.addColorStop(1, darken(lc,28))
  ctx.fillStyle = log
  ctx.beginPath()
  ctx.moveTo(cx-35, ly+4)
  ctx.bezierCurveTo(cx-21, ly-1, cx-9, ly+18, cx, ly+20)
  ctx.bezierCurveTo(cx+9, ly+18, cx+21, ly-1, cx+35, ly+4)
  ctx.bezierCurveTo(cx+29, ly+31, cx+14, ly+34, cx, ly+34)
  ctx.bezierCurveTo(cx-14, ly+34, cx-29, ly+31, cx-35, ly+4)
  ctx.closePath()
  ctx.fill()

  // 윗입술
  const upg = ctx.createLinearGradient(cx, ly-15, cx, ly+5)
  upg.addColorStop(0, darken(lc,18))
  upg.addColorStop(1, lc)
  ctx.fillStyle = upg
  ctx.beginPath()
  ctx.moveTo(cx-35, ly+4)
  ctx.bezierCurveTo(cx-26, ly-10, cx-13, ly-16, cx-5.5, ly-5)
  ctx.bezierCurveTo(cx-1.5, ly-11, cx+1.5, ly-11, cx+5.5, ly-5)
  ctx.bezierCurveTo(cx+13, ly-16, cx+26, ly-10, cx+35, ly+4)
  ctx.bezierCurveTo(cx+21, ly+1, cx+9, ly+5, cx, ly+4)
  ctx.bezierCurveTo(cx-9, ly+5, cx-21, ly+1, cx-35, ly+4)
  ctx.closePath()
  ctx.fill()

  // 립라인
  ctx.strokeStyle = rgba(darken(lc,24), 0.68)
  ctx.lineWidth = 0.75
  ctx.beginPath()
  ctx.moveTo(cx-35, ly+4)
  ctx.bezierCurveTo(cx-26, ly-10, cx-13, ly-16, cx-5.5, ly-5)
  ctx.bezierCurveTo(cx-1.5, ly-11, cx+1.5, ly-11, cx+5.5, ly-5)
  ctx.bezierCurveTo(cx+13, ly-16, cx+26, ly-10, cx+35, ly+4)
  ctx.stroke()

  // 립글로스
  const glg = ctx.createRadialGradient(cx-8, ly+20, 0, cx-8, ly+20, 17)
  glg.addColorStop(0, rgba('#ffffff', 0.72))
  glg.addColorStop(0.45, rgba('#ffffff', 0.36))
  glg.addColorStop(1, rgba('#ffffff', 0))
  ctx.fillStyle = glg
  ctx.beginPath()
  ctx.ellipse(cx-8, ly+20, 17, 8, -0.3, 0, Math.PI*2)
  ctx.fill()

  ctx.restore()
}

// ─────────────────────────────────────────────────────────
// 앞머리
// ─────────────────────────────────────────────────────────
function _drawFrontHair(
  ctx: CanvasRenderingContext2D,
  cx: number, fcy: number,
  hc: string, hl: string, hw: string
) {
  const ht = fcy - 125
  ctx.save()

  // 두피 크라운
  const crg = ctx.createRadialGradient(cx-20, ht, 6, cx, ht+30, 108)
  crg.addColorStop(0, lighten(hc,26))
  crg.addColorStop(0.45, hc)
  crg.addColorStop(1, darken(hc,32))
  ctx.fillStyle = crg
  ctx.beginPath()
  ctx.arc(cx, ht+20, 100, Math.PI*1.06, Math.PI*1.94, false)
  ctx.bezierCurveTo(cx+14, ht+20, cx+4, ht+20, cx, ht+20)
  ctx.closePath()
  ctx.fill()

  // 앞머리 패널
  const bg = ctx.createLinearGradient(cx-100, ht, cx+100, ht+95)
  bg.addColorStop(0, lighten(hc,20))
  bg.addColorStop(0.42, hc)
  bg.addColorStop(1, darken(hc,38))
  ctx.fillStyle = bg
  ctx.beginPath()
  ctx.moveTo(cx-100, ht+28)
  ctx.bezierCurveTo(cx-80, ht-10, cx-38, ht-24, cx-2, ht-22)
  ctx.lineTo(cx+2, ht-22)
  ctx.bezierCurveTo(cx+38, ht-24, cx+80, ht-10, cx+100, ht+28)
  ctx.bezierCurveTo(cx+85, ht+42, cx+58, ht+62, cx+12, ht+68)
  ctx.lineTo(cx+2, ht-22)
  ctx.lineTo(cx-2, ht-22)
  ctx.lineTo(cx-12, ht+68)
  ctx.bezierCurveTo(cx-58, ht+62, cx-85, ht+42, cx-100, ht+28)
  ctx.closePath()
  ctx.fill()

  // 가르마
  ctx.strokeStyle = rgba(darken(hc,25), 0.42)
  ctx.lineWidth = 1.2
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(cx, ht-22)
  ctx.bezierCurveTo(cx+2, ht+10, cx+4, ht+38, cx+8, ht+66)
  ctx.stroke()

  // 앞머리 스트랜드
  const strands = [
    { x: cx-78, c: -8, len: 46, op: 0.55 },
    { x: cx-54, c: -4, len: 52, op: 0.62 },
    { x: cx-28, c:  2, len: 48, op: 0.5  },
    { x: cx+10, c: -3, len: 46, op: 0.48 },
    { x: cx+36, c:  4, len: 52, op: 0.58 },
    { x: cx+62, c:  8, len: 46, op: 0.52 },
  ]
  const bangBase = ht + 64
  strands.forEach(({ x, c, len, op }) => {
    const s = ctx.createLinearGradient(x, bangBase, x+c, bangBase+len)
    s.addColorStop(0, darken(hc,20))
    s.addColorStop(0.6, rgba(darken(hc,30), op*0.8))
    s.addColorStop(1, rgba(darken(hc,30), 0))
    ctx.strokeStyle = s
    ctx.lineWidth = 3.2
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x, bangBase)
    ctx.bezierCurveTo(x+c*0.3, bangBase+len*0.38, x+c*0.7, bangBase+len*0.7, x+c, bangBase+len)
    ctx.stroke()
  })

  // 크라운 하이라이트
  const chl = ctx.createRadialGradient(cx-18, ht-2, 1, cx-18, ht-2, 62)
  chl.addColorStop(0, rgba(hl, 0.72))
  chl.addColorStop(0.4, rgba(hl, 0.35))
  chl.addColorStop(1, rgba(hl, 0))
  ctx.fillStyle = chl
  ctx.beginPath()
  ctx.ellipse(cx-18, ht+10, 68, 48, -0.32, 0, Math.PI*2)
  ctx.fill()

  // 흰/회색 스트랜드 (앞에도)
  ;[{ x: cx-68, c: -3, op: 0.52, w: 2.8 }, { x: cx+68, c: 3, op: 0.48, w: 2.8 }].forEach(({ x, c, op, w }) => {
    const s = ctx.createLinearGradient(x, ht-60, x+c, ht+80)
    s.addColorStop(0, rgba(hw, 0))
    s.addColorStop(0.15, rgba(hw, op))
    s.addColorStop(0.65, rgba(hw, op*0.6))
    s.addColorStop(1, rgba(hw, 0))
    ctx.strokeStyle = s
    ctx.lineWidth = w
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x, ht-60)
    ctx.bezierCurveTo(x+c*0.4, ht, x+c*0.8, ht+55, x+c, ht+80)
    ctx.stroke()
  })

  ctx.restore()
}

// ─────────────────────────────────────────────────────────
// 목걸이
// ─────────────────────────────────────────────────────────
function _drawNecklace(ctx: CanvasRenderingContext2D, cx: number, fcy: number) {
  const nb = fcy + 228
  const chainY = nb + 36

  ctx.save()

  // 체인
  ctx.strokeStyle = '#b8b8c4'
  ctx.lineWidth = 1.2
  ctx.setLineDash([3, 2])
  ctx.beginPath()
  ctx.moveTo(cx-60, nb-2)
  ctx.bezierCurveTo(cx-30, chainY, cx+30, chainY, cx+60, nb-2)
  ctx.stroke()
  ctx.setLineDash([])

  // 십자가
  const px = cx, py = chainY + 12
  const cs = 12

  // 그림자
  ctx.fillStyle = rgba('#202020', 0.3)
  ctx.fillRect(px - cs*0.2 + 1.5, py - cs + 1.5, cs*0.4, cs*2)
  ctx.fillRect(px - cs + 1.5, py - cs*0.35 + 1.5, cs*2, cs*0.7)

  // 십자가 본체
  const cg = ctx.createLinearGradient(px-cs, py, px+cs, py)
  cg.addColorStop(0, '#888890')
  cg.addColorStop(0.38, '#d8d8e4')
  cg.addColorStop(0.6, '#b8b8c4')
  cg.addColorStop(1, '#787880')
  ctx.fillStyle = cg

  rr(ctx, px - cs*0.2, py - cs, cs*0.4, cs*2, 2)   // 세로
  ctx.fill()
  rr(ctx, px - cs, py - cs*0.35, cs*2, cs*0.7, 2)   // 가로
  ctx.fill()

  // 하이라이트
  ctx.fillStyle = rgba('#ffffff', 0.55)
  rr(ctx, px - cs*0.08, py - cs, cs*0.16, cs*0.85, 1)
  ctx.fill()

  ctx.restore()
}

// ─────────────────────────────────────────────────────────
// React 컴포넌트
// ─────────────────────────────────────────────────────────
export default function AvatarRenderer3D({ config, size = 400, showBg: _showBg = true, autoRotate = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rafRef    = useRef<number>(0)

  useEffect(() => {
    try {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const W = size
      const H = Math.round(size * 1.307)   // 520:680 비율

      canvas.width  = W * dpr
      canvas.height = H * dpr
      canvas.style.width  = `${W}px`
      canvas.style.height = `${H}px`
      ctx.scale(dpr, dpr)

      if (autoRotate) {
        // 미세 흔들림 (선택)
        let t = 0
        const loop = () => {
          t += 0.011
          ctx.save()
          ctx.translate(Math.sin(t) * 1.5, Math.sin(t * 0.7) * 1)
          drawAvatar(ctx, config, W, H)
          ctx.restore()
          rafRef.current = requestAnimationFrame(loop)
        }
        loop()
        return () => cancelAnimationFrame(rafRef.current)
      } else {
        drawAvatar(ctx, config, W, H)
      }
    } catch (e) {
      console.error('AvatarRenderer3D error:', e)
    }
  }, [config, size, autoRotate])

  return (
    <canvas
      ref={canvasRef}
      style={{
        borderRadius: size * 0.04,
        display: 'block',
        imageRendering: 'auto',
      }}
    />
  )
}
