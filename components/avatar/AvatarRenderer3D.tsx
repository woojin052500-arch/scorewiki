'use client'
/**
 * AvatarRenderer3D.tsx
 * 제페토급 Canvas 2D 아바타 — 완전 스케일 기반 좌표계
 * 기준: W=400, H=520 → s = W/400 으로 모든 좌표 비례
 */

import { useEffect, useRef } from 'react'
import type { AvatarConfig } from './AvatarConfig'

interface Props {
  config: AvatarConfig
  size?: number
  showBg?: boolean
  autoRotate?: boolean
}

// ── 색상 유틸 ──────────────────────────────────────────────
function hexRgb(h: string) {
  h = h.replace('#', '')
  return { r: parseInt(h.slice(0,2),16), g: parseInt(h.slice(2,4),16), b: parseInt(h.slice(4,6),16) }
}
function rgba(h: string, a: number) {
  const {r,g,b} = hexRgb(h)
  return `rgba(${r},${g},${b},${a})`
}
function lighten(h: string, n: number) {
  const {r,g,b} = hexRgb(h)
  return `rgb(${Math.min(255,r+n)},${Math.min(255,g+n)},${Math.min(255,b+n)})`
}
function darken(h: string, n: number) {
  const {r,g,b} = hexRgb(h)
  return `rgb(${Math.max(0,r-n)},${Math.max(0,g-n)},${Math.max(0,b-n)})`
}

// ── roundRect 폴리필 ───────────────────────────────────────
function rrect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  r = Math.min(r, w/2, h/2)
  ctx.beginPath()
  ctx.moveTo(x+r, y)
  ctx.lineTo(x+w-r, y)
  ctx.quadraticCurveTo(x+w, y, x+w, y+r)
  ctx.lineTo(x+w, y+h-r)
  ctx.quadraticCurveTo(x+w, y+h, x+w-r, y+h)
  ctx.lineTo(x+r, y+h)
  ctx.quadraticCurveTo(x, y+h, x, y+h-r)
  ctx.lineTo(x, y+r)
  ctx.quadraticCurveTo(x, y, x+r, y)
  ctx.closePath()
}

// ── 메인 렌더 ──────────────────────────────────────────────
function drawAvatar(ctx: CanvasRenderingContext2D, cfg: AvatarConfig, W: number, H: number) {
  ctx.clearRect(0, 0, W, H)

  const s   = W / 400          // 스케일 (기준 400px)
  const cx  = W / 2
  const fcy = H * 0.38         // 얼굴 중심 Y

  const hc = cfg.hair_color
  const hl = cfg.hair_highlight || '#c8935a'
  const hw = '#ccc8c0'
  const sk = cfg.skin_color
  const ec = cfg.eye_color
  const sh = (cfg.eyeshadow_color && cfg.eyeshadow_color !== 'none') ? cfg.eyeshadow_color : '#c06090'
  const lc = cfg.lip_color
  const bc = (cfg.blush_color && cfg.blush_color !== 'none') ? cfg.blush_color : '#e8809a'
  const oc = cfg.outfit_color

  // 배경
  const bgG = ctx.createLinearGradient(0,0,0,H)
  bgG.addColorStop(0, cfg.bg_value || '#ececec')
  bgG.addColorStop(1, '#f8f6f4')
  ctx.fillStyle = bgG
  ctx.fillRect(0, 0, W, H)

  drawBackHair(ctx, cx, fcy, s, hc, hl, hw, H)
  drawNeck(ctx, cx, fcy, s, sk)
  drawOutfit(ctx, cx, fcy, s, sk, oc, H)
  drawEars(ctx, cx, fcy, s, sk)
  drawFace(ctx, cx, fcy, s, sk)
  drawEyebrows(ctx, cx, fcy, s, hc, cfg.eyebrow_style)
  drawEyes(ctx, cx, fcy, s, ec, sh)
  drawNose(ctx, cx, fcy, s, sk)
  drawBlush(ctx, cx, fcy, s, bc)
  drawLips(ctx, cx, fcy, s, lc)
  drawFrontHair(ctx, cx, fcy, s, hc, hl, hw)
  drawNecklace(ctx, cx, fcy, s)
}

// ══════════════════════════════════════════════════════════
// 뒷머리
// ══════════════════════════════════════════════════════════
function drawBackHair(
  ctx: CanvasRenderingContext2D,
  cx: number, fcy: number, s: number,
  hc: string, hl: string, hw: string, H: number
) {
  const bot = H + 10*s

  // 왼쪽
  const lgL = ctx.createLinearGradient(cx-140*s, fcy-160*s, cx-40*s, bot)
  lgL.addColorStop(0, lighten(hc,22))
  lgL.addColorStop(0.12, hc)
  lgL.addColorStop(0.5, darken(hc,18))
  lgL.addColorStop(1, darken(hc,40))
  ctx.fillStyle = lgL
  ctx.beginPath()
  ctx.moveTo(cx-40*s, fcy-155*s)
  ctx.bezierCurveTo(cx-105*s, fcy-128*s, cx-135*s, fcy-52*s, cx-130*s, fcy+22*s)
  ctx.bezierCurveTo(cx-124*s, fcy+115*s, cx-112*s, fcy+220*s, cx-98*s, bot)
  ctx.lineTo(cx-55*s, bot)
  ctx.bezierCurveTo(cx-68*s, fcy+205*s, cx-75*s, fcy+98*s, cx-70*s, fcy+20*s)
  ctx.bezierCurveTo(cx-66*s, fcy-45*s, cx-46*s, fcy-112*s, cx-28*s, fcy-152*s)
  ctx.closePath()
  ctx.fill()

  // 오른쪽
  const lgR = ctx.createLinearGradient(cx+40*s, fcy-160*s, cx+140*s, bot)
  lgR.addColorStop(0, lighten(hc,18))
  lgR.addColorStop(0.1, hc)
  lgR.addColorStop(0.48, darken(hc,20))
  lgR.addColorStop(1, darken(hc,42))
  ctx.fillStyle = lgR
  ctx.beginPath()
  ctx.moveTo(cx+40*s, fcy-155*s)
  ctx.bezierCurveTo(cx+105*s, fcy-128*s, cx+135*s, fcy-52*s, cx+130*s, fcy+22*s)
  ctx.bezierCurveTo(cx+124*s, fcy+115*s, cx+112*s, fcy+220*s, cx+98*s, bot)
  ctx.lineTo(cx+55*s, bot)
  ctx.bezierCurveTo(cx+68*s, fcy+205*s, cx+75*s, fcy+98*s, cx+70*s, fcy+20*s)
  ctx.bezierCurveTo(cx+66*s, fcy-45*s, cx+46*s, fcy-112*s, cx+28*s, fcy-152*s)
  ctx.closePath()
  ctx.fill()

  // 결 (왼)
  ;[
    {x:cx-120*s,c:-6*s,op:0.42},
    {x:cx-105*s,c:-3*s,op:0.55},
    {x:cx-92*s, c: 2*s,op:0.48},
    {x:cx-80*s, c: 5*s,op:0.38},
  ].forEach(({x,c,op})=>{
    const g = ctx.createLinearGradient(x,fcy-90*s,x+c,bot)
    g.addColorStop(0,rgba(hl,0)); g.addColorStop(0.18,rgba(hl,op))
    g.addColorStop(0.65,rgba(hl,op*0.6)); g.addColorStop(1,rgba(hl,0))
    ctx.strokeStyle=g; ctx.lineWidth=2.2*s; ctx.lineCap='round'
    ctx.beginPath(); ctx.moveTo(x,fcy-90*s)
    ctx.bezierCurveTo(x+c*0.3,fcy+60*s,x+c*0.7,fcy+190*s,x+c,bot); ctx.stroke()
  })

  // 흰/회색 하이라이트
  ;[
    {x:cx-60*s,c:-2*s,op:0.55,w:2.5*s},
    {x:cx-48*s,c: 1*s,op:0.68,w:2.2*s},
    {x:cx+48*s,c:-1*s,op:0.62,w:2.2*s},
    {x:cx+60*s,c: 2*s,op:0.52,w:2.5*s},
  ].forEach(({x,c,op,w})=>{
    const g = ctx.createLinearGradient(x,fcy-140*s,x+c,bot*0.72)
    g.addColorStop(0,rgba(hw,0)); g.addColorStop(0.1,rgba(hw,op))
    g.addColorStop(0.5,rgba(hw,op*0.75)); g.addColorStop(1,rgba(hw,0))
    ctx.strokeStyle=g; ctx.lineWidth=w; ctx.lineCap='round'
    ctx.beginPath(); ctx.moveTo(x,fcy-140*s)
    ctx.bezierCurveTo(x+c*0.4,fcy+46*s,x+c*0.8,fcy+170*s,x+c,bot*0.72); ctx.stroke()
  })

  // 결 (오)
  ;[
    {x:cx+120*s,c: 6*s,op:0.42},
    {x:cx+105*s,c: 3*s,op:0.52},
    {x:cx+92*s, c:-2*s,op:0.45},
    {x:cx+80*s, c:-5*s,op:0.38},
  ].forEach(({x,c,op})=>{
    const g = ctx.createLinearGradient(x,fcy-90*s,x+c,bot)
    g.addColorStop(0,rgba(hl,0)); g.addColorStop(0.2,rgba(hl,op))
    g.addColorStop(0.65,rgba(hl,op*0.55)); g.addColorStop(1,rgba(hl,0))
    ctx.strokeStyle=g; ctx.lineWidth=2.0*s; ctx.lineCap='round'
    ctx.beginPath(); ctx.moveTo(x,fcy-90*s)
    ctx.bezierCurveTo(x+c*0.35,fcy+55*s,x+c*0.7,fcy+188*s,x+c,bot); ctx.stroke()
  })
}

// ══════════════════════════════════════════════════════════
// 목
// ══════════════════════════════════════════════════════════
function drawNeck(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  const nt = fcy+100*s, nb = fcy+175*s
  const ng = ctx.createLinearGradient(cx-32*s,0,cx+32*s,0)
  ng.addColorStop(0,darken(sk,22)); ng.addColorStop(0.25,sk)
  ng.addColorStop(0.62,lighten(sk,16)); ng.addColorStop(1,darken(sk,26))
  ctx.fillStyle=ng
  ctx.beginPath()
  ctx.moveTo(cx-24*s,nt)
  ctx.bezierCurveTo(cx-26*s,nt+27*s,cx-30*s,nb-17*s,cx-34*s,nb)
  ctx.lineTo(cx+34*s,nb)
  ctx.bezierCurveTo(cx+30*s,nb-17*s,cx+26*s,nt+27*s,cx+24*s,nt)
  ctx.closePath(); ctx.fill()

  const ns = ctx.createLinearGradient(cx-34*s,0,cx-14*s,0)
  ns.addColorStop(0,rgba(darken(sk,48),0.5)); ns.addColorStop(1,rgba(darken(sk,48),0))
  ctx.fillStyle=ns
  ctx.beginPath()
  ctx.moveTo(cx-24*s,nt); ctx.bezierCurveTo(cx-26*s,nt+27*s,cx-30*s,nb-17*s,cx-34*s,nb)
  ctx.lineTo(cx-16*s,nb); ctx.lineTo(cx-12*s,nt); ctx.closePath(); ctx.fill()

  ctx.strokeStyle=rgba(darken(sk,40),0.3); ctx.lineWidth=1.2*s; ctx.lineCap='round'
  ;[-1,1].forEach(side=>{
    ctx.beginPath()
    ctx.moveTo(cx+side*34*s,nb-4*s)
    ctx.bezierCurveTo(cx+side*62*s,nb+8*s,cx+side*88*s,nb+18*s,cx+side*110*s,nb+10*s)
    ctx.stroke()
  })
}

// ══════════════════════════════════════════════════════════
// 의상
// ══════════════════════════════════════════════════════════
function drawBow(ctx: CanvasRenderingContext2D, bx: number, by: number, s: number) {
  ctx.save()
  ;[-1,1].forEach(side=>{
    const bg=ctx.createRadialGradient(bx+side*11*s,by-3*s,0,bx+side*11*s,by,14*s)
    bg.addColorStop(0,'#ffffff'); bg.addColorStop(1,'#d0d0d0')
    ctx.fillStyle=bg; ctx.strokeStyle=rgba('#aaaaaa',0.4); ctx.lineWidth=0.6*s
    ctx.beginPath(); ctx.moveTo(bx,by)
    ctx.bezierCurveTo(bx+side*20*s,by-11*s,bx+side*25*s,by-4*s,bx+side*17*s,by+6*s)
    ctx.bezierCurveTo(bx+side*22*s,by+8*s,bx+side*17*s,by+14*s,bx,by)
    ctx.closePath(); ctx.fill(); ctx.stroke()
  })
  const kg=ctx.createRadialGradient(bx,by+2*s,0,bx,by+2*s,5*s)
  kg.addColorStop(0,'#ffffff'); kg.addColorStop(1,'#cccccc')
  ctx.fillStyle=kg; ctx.beginPath()
  ctx.ellipse(bx,by+2*s,5*s,5*s,0,0,Math.PI*2); ctx.fill()
  ctx.restore()
}

function drawOutfit(
  ctx: CanvasRenderingContext2D,
  cx: number, fcy: number, s: number,
  sk: string, oc: string, H: number
) {
  const bt=fcy+175*s, bb=H+8*s

  // 어깨 피부
  const shg=ctx.createRadialGradient(cx,bt+18*s,4*s,cx,bt+18*s,155*s)
  shg.addColorStop(0,lighten(sk,14)); shg.addColorStop(0.45,sk); shg.addColorStop(1,darken(sk,28))
  ctx.fillStyle=shg
  ctx.beginPath()
  ctx.moveTo(cx-135*s,bt+6*s)
  ctx.bezierCurveTo(cx-92*s,bt-9*s,cx-48*s,bt+3*s,cx,bt+10*s)
  ctx.bezierCurveTo(cx+48*s,bt+3*s,cx+92*s,bt-9*s,cx+135*s,bt+6*s)
  ctx.lineTo(cx+135*s,bt+52*s)
  ctx.bezierCurveTo(cx+112*s,bt+45*s,cx+86*s,bt+40*s,cx+52*s,bt+41*s)
  ctx.bezierCurveTo(cx+37*s,bt+58*s,cx+17*s,bt+68*s,cx,bt+68*s)
  ctx.bezierCurveTo(cx-17*s,bt+68*s,cx-37*s,bt+58*s,cx-52*s,bt+41*s)
  ctx.bezierCurveTo(cx-86*s,bt+40*s,cx-112*s,bt+45*s,cx-135*s,bt+52*s)
  ctx.closePath(); ctx.fill()

  // 가슴 쉐도우
  const csg=ctx.createRadialGradient(cx,bt+46*s,1*s,cx,bt+46*s,46*s)
  csg.addColorStop(0,rgba(darken(sk,35),0.5)); csg.addColorStop(1,rgba(darken(sk,35),0))
  ctx.fillStyle=csg; ctx.beginPath()
  ctx.ellipse(cx,bt+46*s,42*s,29*s,0,0,Math.PI*2); ctx.fill()

  // 의상
  const og=ctx.createLinearGradient(cx-135*s,bt+48*s,cx+135*s,bb)
  og.addColorStop(0,lighten(oc,10)); og.addColorStop(0.25,oc)
  og.addColorStop(0.7,darken(oc,12)); og.addColorStop(1,darken(oc,22))
  ctx.fillStyle=og
  ctx.beginPath()
  ctx.moveTo(cx-135*s,bt+48*s)
  ctx.bezierCurveTo(cx-112*s,bt+42*s,cx-86*s,bt+38*s,cx-52*s,bt+40*s)
  ctx.bezierCurveTo(cx-37*s,bt+57*s,cx-17*s,bt+68*s,cx,bt+70*s)
  ctx.bezierCurveTo(cx+17*s,bt+68*s,cx+37*s,bt+57*s,cx+52*s,bt+40*s)
  ctx.bezierCurveTo(cx+86*s,bt+38*s,cx+112*s,bt+42*s,cx+135*s,bt+48*s)
  ctx.bezierCurveTo(cx+150*s,bt+90*s,cx+145*s,bb-24*s,cx+130*s,bb)
  ctx.lineTo(cx-130*s,bb)
  ctx.bezierCurveTo(cx-145*s,bb-24*s,cx-150*s,bt+90*s,cx-135*s,bt+48*s)
  ctx.closePath(); ctx.fill()

  // 하이라이트
  const oHL=ctx.createLinearGradient(cx-135*s,bt+48*s,cx-62*s,bb)
  oHL.addColorStop(0,rgba(lighten(oc,60),0.28)); oHL.addColorStop(1,rgba(lighten(oc,60),0))
  ctx.fillStyle=oHL
  ctx.beginPath()
  ctx.moveTo(cx-135*s,bt+48*s)
  ctx.bezierCurveTo(cx-112*s,bt+42*s,cx-86*s,bt+38*s,cx-52*s,bt+40*s)
  ctx.bezierCurveTo(cx-68*s,bt+62*s,cx-85*s,bt+108*s,cx-96*s,bb)
  ctx.lineTo(cx-130*s,bb)
  ctx.bezierCurveTo(cx-145*s,bb-24*s,cx-150*s,bt+90*s,cx-135*s,bt+48*s)
  ctx.closePath(); ctx.fill()

  // 네크라인
  ctx.strokeStyle=rgba(darken(oc,32),0.68); ctx.lineWidth=1.7*s; ctx.lineCap='round'
  ctx.beginPath()
  ctx.moveTo(cx-52*s,bt+40*s)
  ctx.bezierCurveTo(cx-37*s,bt+57*s,cx-17*s,bt+68*s,cx,bt+70*s)
  ctx.bezierCurveTo(cx+17*s,bt+68*s,cx+37*s,bt+57*s,cx+52*s,bt+40*s)
  ctx.stroke()

  drawBow(ctx,cx,bt+71*s,s)
}

// ══════════════════════════════════════════════════════════
// 귀
// ══════════════════════════════════════════════════════════
function drawEars(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  ;[-1,1].forEach(side=>{
    const ex=cx+side*70*s, ey=fcy+10*s
    const eg=ctx.createRadialGradient(ex+side*5*s,ey,1*s,ex,ey,15*s)
    eg.addColorStop(0,lighten(sk,10)); eg.addColorStop(1,darken(sk,26))
    ctx.fillStyle=eg; ctx.beginPath()
    ctx.ellipse(ex,ey,11*s,17*s,side*0.12,0,Math.PI*2); ctx.fill()
    ctx.fillStyle=rgba(darken(sk,38),0.28); ctx.beginPath()
    ctx.ellipse(ex,ey,6*s,10*s,side*0.12,0,Math.PI*2); ctx.fill()
  })
}

// ══════════════════════════════════════════════════════════
// 얼굴
// ══════════════════════════════════════════════════════════
function drawFace(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  const fw=70*s, fh=92*s
  const sg=ctx.createRadialGradient(cx-18*s,fcy-29*s,4*s,cx,fcy,122*s)
  sg.addColorStop(0,lighten(sk,32)); sg.addColorStop(0.26,lighten(sk,16))
  sg.addColorStop(0.56,sk); sg.addColorStop(0.84,darken(sk,14)); sg.addColorStop(1,darken(sk,36))
  ctx.save()
  ctx.beginPath(); ctx.ellipse(cx,fcy,fw,fh,0,0,Math.PI*2)
  ctx.fillStyle=sg; ctx.fill()
  ;[-1,1].forEach(side=>{
    const ss=ctx.createLinearGradient(cx+side*fw*0.55,fcy,cx+side*fw,fcy)
    ss.addColorStop(0,rgba(darken(sk,28),0)); ss.addColorStop(1,rgba(darken(sk,48),0.42))
    ctx.fillStyle=ss; ctx.fill()
  })
  const ih=ctx.createRadialGradient(cx,fcy-fh*0.55,1*s,cx,fcy-fh*0.55,54*s)
  ih.addColorStop(0,rgba('#ffffff',0.26)); ih.addColorStop(1,rgba('#ffffff',0))
  ctx.fillStyle=ih; ctx.fill()
  ctx.restore()
}

// ══════════════════════════════════════════════════════════
// 눈썹
// ══════════════════════════════════════════════════════════
function drawEyebrows(
  ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number,
  hc: string, style?: string
) {
  const bc=darken(hc,10), browY=fcy-48*s
  const thick=(style==='thick'?4.8:style==='thin'?2.2:4.2)*s
  ;[-1,1].forEach(side=>{
    const bx=cx+side*41*s
    const bg=ctx.createLinearGradient(bx-24*s,0,bx+24*s,0)
    bg.addColorStop(0,rgba(bc,0.3)); bg.addColorStop(0.25,bc)
    bg.addColorStop(0.75,bc); bg.addColorStop(1,rgba(bc,0.22))
    ctx.save(); ctx.strokeStyle=bg; ctx.lineWidth=thick; ctx.lineCap='round'; ctx.lineJoin='round'
    ctx.beginPath(); ctx.moveTo(bx-24*s,browY+4*s)
    ctx.bezierCurveTo(bx-10*s,browY-8*s,bx+8*s,browY-8*s,bx+24*s,browY+3*s)
    ctx.stroke(); ctx.restore()
  })
}

// ══════════════════════════════════════════════════════════
// 눈
// ══════════════════════════════════════════════════════════
function drawEyes(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, ec: string, sh: string) {
  ;[-1,1].forEach(side=>drawOneEye(ctx,cx+side*41*s,fcy-17*s,s,ec,sh))
}

function drawOneEye(
  ctx: CanvasRenderingContext2D,
  ex: number, ey: number, s: number,
  ec: string, sh: string
) {
  const ew=31*s, eh=15*s

  // 아이섀도우
  const esg=ctx.createRadialGradient(ex,ey-6*s,0.5*s,ex,ey,45*s)
  esg.addColorStop(0,rgba(sh,0.68)); esg.addColorStop(0.44,rgba(sh,0.38))
  esg.addColorStop(0.72,rgba(sh,0.16)); esg.addColorStop(1,rgba(sh,0))
  ctx.fillStyle=esg; ctx.beginPath()
  ctx.ellipse(ex,ey-8*s,ew*1.55,eh*2.1,0,0,Math.PI*2); ctx.fill()

  const lsg=ctx.createRadialGradient(ex,ey+14*s,0.5*s,ex,ey+14*s,28*s)
  lsg.addColorStop(0,rgba(sh,0.36)); lsg.addColorStop(1,rgba(sh,0))
  ctx.fillStyle=lsg; ctx.beginPath()
  ctx.ellipse(ex,ey+14*s,28*s,14*s,0,0,Math.PI*2); ctx.fill()

  function eyePath(){
    ctx.beginPath()
    ctx.moveTo(ex-ew,ey)
    ctx.bezierCurveTo(ex-ew*0.58,ey-eh*1.28,ex+ew*0.58,ey-eh*1.28,ex+ew,ey-eh*0.3)
    ctx.bezierCurveTo(ex+ew*1.14,ey-eh*0.72,ex+ew*0.72,ey+eh*0.78,ex+ew*0.14,ey+eh*0.72)
    ctx.bezierCurveTo(ex-ew*0.28,ey+eh,ex-ew*0.82,ey+eh*0.62,ex-ew,ey)
    ctx.closePath()
  }

  // 흰자
  const scg=ctx.createRadialGradient(ex-8*s,ey-5*s,0.5*s,ex,ey,ew)
  scg.addColorStop(0,'#ffffff'); scg.addColorStop(0.7,'#f8f4fd'); scg.addColorStop(1,'#ede5f8')
  ctx.save(); eyePath(); ctx.fillStyle=scg; ctx.fill()
  const ts=ctx.createLinearGradient(ex,ey-eh,ex,ey)
  ts.addColorStop(0,rgba('#b8a0d0',0.44)); ts.addColorStop(0.45,rgba('#b8a0d0',0))
  ctx.fillStyle=ts; ctx.fill()
  eyePath(); ctx.clip()

  // 홍채
  const ir=12*s
  const ig=ctx.createRadialGradient(ex-2.5*s,ey-2.5*s,0.4*s,ex,ey,ir)
  ig.addColorStop(0,lighten(ec,38)); ig.addColorStop(0.38,ec)
  ig.addColorStop(0.85,darken(ec,30)); ig.addColorStop(1,darken(ec,50))
  ctx.fillStyle=ig; ctx.beginPath(); ctx.arc(ex,ey,ir,0,Math.PI*2); ctx.fill()
  ctx.strokeStyle=rgba(darken(ec,20),0.32); ctx.lineWidth=0.4*s
  for(let i=0;i<12;i++){
    const a=i/12*Math.PI*2
    ctx.beginPath(); ctx.moveTo(ex+Math.cos(a)*4*s,ey+Math.sin(a)*4*s)
    ctx.lineTo(ex+Math.cos(a)*ir,ey+Math.sin(a)*ir); ctx.stroke()
  }

  // 동공
  const pg=ctx.createRadialGradient(ex-1.5*s,ey-1.5*s,0,ex,ey,7*s)
  pg.addColorStop(0,'#180022'); pg.addColorStop(1,'#060008')
  ctx.fillStyle=pg; ctx.beginPath(); ctx.arc(ex,ey,6.5*s,0,Math.PI*2); ctx.fill()

  // 하이라이트
  const h1=ctx.createRadialGradient(ex-5.5*s,ey-5.5*s,0,ex-5.5*s,ey-5.5*s,5.8*s)
  h1.addColorStop(0,'rgba(255,255,255,0.98)'); h1.addColorStop(1,'rgba(255,255,255,0)')
  ctx.fillStyle=h1; ctx.beginPath(); ctx.arc(ex-5.5*s,ey-5.5*s,5.8*s,0,Math.PI*2); ctx.fill()
  const h2=ctx.createRadialGradient(ex+4.5*s,ey+3*s,0,ex+4.5*s,ey+3*s,2.8*s)
  h2.addColorStop(0,'rgba(255,255,255,0.75)'); h2.addColorStop(1,'rgba(255,255,255,0)')
  ctx.fillStyle=h2; ctx.beginPath(); ctx.arc(ex+4.5*s,ey+3*s,2.8*s,0,Math.PI*2); ctx.fill()
  ctx.restore()

  // 위 속눈썹
  ctx.save()
  ctx.strokeStyle='#08010d'; ctx.lineWidth=3.2*s; ctx.lineCap='round'; ctx.lineJoin='round'
  eyePath(); ctx.clip()
  ctx.beginPath(); ctx.moveTo(ex-ew,ey)
  ctx.bezierCurveTo(ex-ew*0.58,ey-eh*1.35,ex+ew*0.58,ey-eh*1.35,ex+ew,ey-eh*0.32)
  ctx.bezierCurveTo(ex+ew*1.18,ey-eh*0.8,ex+ew*1.06,ey-eh*0.44,ex+ew,ey-eh*0.32)
  ctx.stroke(); ctx.restore()

  // 속눈썹 가닥
  ctx.save()
  for(let i=0;i<10;i++){
    const t=i/9, isCat=t>0.75
    const lx=ex-ew+ew*2*t+(isCat?(t-0.75)*16*s:0)
    const ly=ey-eh*Math.sin(Math.PI*t*0.85)*1.28+(isCat?-(t-0.75)*9*s:0)
    const angle=-Math.PI*0.5-(t-0.5)*0.42+(isCat?-0.48:0)
    const llen=(3.5+(t>0.2&&t<0.8?3:0.6))*s
    ctx.strokeStyle='#08010d'
    ctx.lineWidth=(1.5+(t>0.3&&t<0.7?0.9:0))*s
    ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(lx,ly)
    ctx.lineTo(lx+Math.cos(angle)*llen,ly+Math.sin(angle)*llen); ctx.stroke()
  }
  ctx.strokeStyle=rgba('#08010d',0.36); ctx.lineWidth=1.0*s
  ctx.beginPath(); ctx.moveTo(ex-ew*0.75,ey)
  ctx.bezierCurveTo(ex-ew*0.25,ey+eh*0.75,ex+ew*0.25,ey+eh*0.75,ex+ew*0.75,ey); ctx.stroke()
  for(let i=0;i<5;i++){
    const t=i/4, lx=ex-ew*0.75+ew*1.5*t, ly=ey+eh*0.7*Math.sin(Math.PI*t)
    ctx.lineWidth=0.7*s; ctx.strokeStyle=rgba('#08010d',0.22)
    ctx.beginPath(); ctx.moveTo(lx,ly); ctx.lineTo(lx-0.8*s,ly+3*s); ctx.stroke()
  }
  ctx.restore()
}

// ══════════════════════════════════════════════════════════
// 코
// ══════════════════════════════════════════════════════════
function drawNose(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, sk: string) {
  ctx.save()
  ctx.strokeStyle=rgba(darken(sk,46),0.32); ctx.lineWidth=1.1*s; ctx.lineCap='round'
  ;[-1,1].forEach(side=>{
    ctx.beginPath(); ctx.arc(cx+side*10*s,fcy+34*s,4.2*s,Math.PI*0.18,Math.PI*0.82); ctx.stroke()
  })
  const nlg=ctx.createRadialGradient(cx+4*s,fcy+25*s,0,cx+4*s,fcy+25*s,8*s)
  nlg.addColorStop(0,rgba('#ffffff',0.6)); nlg.addColorStop(1,rgba('#ffffff',0))
  ctx.fillStyle=nlg; ctx.beginPath(); ctx.arc(cx+4*s,fcy+25*s,8*s,0,Math.PI*2); ctx.fill()
  ctx.restore()
}

// ══════════════════════════════════════════════════════════
// 볼터치
// ══════════════════════════════════════════════════════════
function drawBlush(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, bc: string) {
  ;[-1,1].forEach(side=>{
    const bx=cx+side*55*s, by=fcy+24*s
    const bg=ctx.createRadialGradient(bx,by,0.5*s,bx,by,34*s)
    bg.addColorStop(0,rgba(bc,0.5)); bg.addColorStop(0.5,rgba(bc,0.25)); bg.addColorStop(1,rgba(bc,0))
    ctx.fillStyle=bg; ctx.beginPath(); ctx.ellipse(bx,by,34*s,21*s,0,0,Math.PI*2); ctx.fill()
  })
}

// ══════════════════════════════════════════════════════════
// 입술
// ══════════════════════════════════════════════════════════
function drawLips(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number, lc: string) {
  const ly=fcy+62*s
  ctx.save()
  const log=ctx.createLinearGradient(cx,ly,cx,ly+22*s)
  log.addColorStop(0,lc); log.addColorStop(0.35,lighten(lc,16)); log.addColorStop(1,darken(lc,28))
  ctx.fillStyle=log; ctx.beginPath()
  ctx.moveTo(cx-27*s,ly+3*s)
  ctx.bezierCurveTo(cx-16*s,ly-1*s,cx-7*s,ly+14*s,cx,ly+15*s)
  ctx.bezierCurveTo(cx+7*s,ly+14*s,cx+16*s,ly-1*s,cx+27*s,ly+3*s)
  ctx.bezierCurveTo(cx+22*s,ly+24*s,cx+11*s,ly+26*s,cx,ly+26*s)
  ctx.bezierCurveTo(cx-11*s,ly+26*s,cx-22*s,ly+24*s,cx-27*s,ly+3*s)
  ctx.closePath(); ctx.fill()
  const upg=ctx.createLinearGradient(cx,ly-12*s,cx,ly+4*s)
  upg.addColorStop(0,darken(lc,18)); upg.addColorStop(1,lc)
  ctx.fillStyle=upg; ctx.beginPath()
  ctx.moveTo(cx-27*s,ly+3*s)
  ctx.bezierCurveTo(cx-20*s,ly-8*s,cx-10*s,ly-12*s,cx-4*s,ly-4*s)
  ctx.bezierCurveTo(cx-1.2*s,ly-8.5*s,cx+1.2*s,ly-8.5*s,cx+4*s,ly-4*s)
  ctx.bezierCurveTo(cx+10*s,ly-12*s,cx+20*s,ly-8*s,cx+27*s,ly+3*s)
  ctx.bezierCurveTo(cx+16*s,ly+1*s,cx+7*s,ly+4*s,cx,ly+3*s)
  ctx.bezierCurveTo(cx-7*s,ly+4*s,cx-16*s,ly+1*s,cx-27*s,ly+3*s)
  ctx.closePath(); ctx.fill()
  ctx.strokeStyle=rgba(darken(lc,24),0.65); ctx.lineWidth=0.6*s
  ctx.beginPath()
  ctx.moveTo(cx-27*s,ly+3*s)
  ctx.bezierCurveTo(cx-20*s,ly-8*s,cx-10*s,ly-12*s,cx-4*s,ly-4*s)
  ctx.bezierCurveTo(cx-1.2*s,ly-8.5*s,cx+1.2*s,ly-8.5*s,cx+4*s,ly-4*s)
  ctx.bezierCurveTo(cx+10*s,ly-12*s,cx+20*s,ly-8*s,cx+27*s,ly+3*s)
  ctx.stroke()
  const glg=ctx.createRadialGradient(cx-6*s,ly+15*s,0,cx-6*s,ly+15*s,13*s)
  glg.addColorStop(0,rgba('#ffffff',0.7)); glg.addColorStop(0.45,rgba('#ffffff',0.34)); glg.addColorStop(1,rgba('#ffffff',0))
  ctx.fillStyle=glg; ctx.beginPath()
  ctx.ellipse(cx-6*s,ly+15*s,13*s,6*s,-0.28,0,Math.PI*2); ctx.fill()
  ctx.restore()
}

// ══════════════════════════════════════════════════════════
// 앞머리
// ══════════════════════════════════════════════════════════
function drawFrontHair(
  ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number,
  hc: string, hl: string, hw: string
) {
  const ht=fcy-96*s
  ctx.save()

  // 두피
  const crg=ctx.createRadialGradient(cx-15*s,ht,4*s,cx,ht+24*s,84*s)
  crg.addColorStop(0,lighten(hc,26)); crg.addColorStop(0.45,hc); crg.addColorStop(1,darken(hc,32))
  ctx.fillStyle=crg; ctx.beginPath()
  ctx.arc(cx,ht+16*s,78*s,Math.PI*1.06,Math.PI*1.94,false)
  ctx.bezierCurveTo(cx+10*s,ht+16*s,cx+3*s,ht+16*s,cx,ht+16*s)
  ctx.closePath(); ctx.fill()

  // 앞머리 패널
  const bg=ctx.createLinearGradient(cx-78*s,ht,cx+78*s,ht+74*s)
  bg.addColorStop(0,lighten(hc,20)); bg.addColorStop(0.42,hc); bg.addColorStop(1,darken(hc,38))
  ctx.fillStyle=bg; ctx.beginPath()
  ctx.moveTo(cx-78*s,ht+21*s)
  ctx.bezierCurveTo(cx-62*s,ht-7*s,cx-30*s,ht-18*s,cx-1.5*s,ht-17*s)
  ctx.lineTo(cx+1.5*s,ht-17*s)
  ctx.bezierCurveTo(cx+30*s,ht-18*s,cx+62*s,ht-7*s,cx+78*s,ht+21*s)
  ctx.bezierCurveTo(cx+66*s,ht+32*s,cx+45*s,ht+48*s,cx+10*s,ht+52*s)
  ctx.lineTo(cx+1.5*s,ht-17*s); ctx.lineTo(cx-1.5*s,ht-17*s); ctx.lineTo(cx-10*s,ht+52*s)
  ctx.bezierCurveTo(cx-45*s,ht+48*s,cx-66*s,ht+32*s,cx-78*s,ht+21*s)
  ctx.closePath(); ctx.fill()

  // 가르마
  ctx.strokeStyle=rgba(darken(hc,25),0.4); ctx.lineWidth=0.9*s; ctx.lineCap='round'
  ctx.beginPath(); ctx.moveTo(cx,ht-17*s)
  ctx.bezierCurveTo(cx+1.5*s,ht+8*s,cx+3*s,ht+30*s,cx+6*s,ht+51*s); ctx.stroke()

  // 스트랜드
  ;[
    {x:cx-60*s,c:-6*s,len:36*s,op:0.55},
    {x:cx-42*s,c:-3*s,len:40*s,op:0.62},
    {x:cx-22*s,c: 1.5*s,len:37*s,op:0.5},
    {x:cx+ 8*s,c:-2*s,len:36*s,op:0.48},
    {x:cx+28*s,c: 3*s,len:40*s,op:0.58},
    {x:cx+48*s,c: 6*s,len:36*s,op:0.52},
  ].forEach(({x,c,len,op})=>{
    const sg=ctx.createLinearGradient(x,ht+50*s,x+c,ht+50*s+len)
    sg.addColorStop(0,darken(hc,20)); sg.addColorStop(0.6,rgba(darken(hc,30),op*0.8)); sg.addColorStop(1,rgba(darken(hc,30),0))
    ctx.strokeStyle=sg; ctx.lineWidth=2.5*s; ctx.lineCap='round'
    ctx.beginPath(); ctx.moveTo(x,ht+50*s)
    ctx.bezierCurveTo(x+c*0.3,ht+50*s+len*0.38,x+c*0.7,ht+50*s+len*0.7,x+c,ht+50*s+len); ctx.stroke()
  })

  // 크라운 하이라이트
  const chl=ctx.createRadialGradient(cx-14*s,ht-1.5*s,0.8*s,cx-14*s,ht-1.5*s,48*s)
  chl.addColorStop(0,rgba(hl,0.7)); chl.addColorStop(0.4,rgba(hl,0.34)); chl.addColorStop(1,rgba(hl,0))
  ctx.fillStyle=chl; ctx.beginPath()
  ctx.ellipse(cx-14*s,ht+8*s,52*s,37*s,-0.3,0,Math.PI*2); ctx.fill()

  // 흰/회색 스트랜드
  ;[{x:cx-52*s,c:-2.5*s,op:0.5,w:2.2*s},{x:cx+52*s,c:2.5*s,op:0.46,w:2.2*s}].forEach(({x,c,op,w})=>{
    const sg=ctx.createLinearGradient(x,ht-46*s,x+c,ht+62*s)
    sg.addColorStop(0,rgba(hw,0)); sg.addColorStop(0.15,rgba(hw,op))
    sg.addColorStop(0.65,rgba(hw,op*0.6)); sg.addColorStop(1,rgba(hw,0))
    ctx.strokeStyle=sg; ctx.lineWidth=w; ctx.lineCap='round'
    ctx.beginPath(); ctx.moveTo(x,ht-46*s)
    ctx.bezierCurveTo(x+c*0.4,ht,x+c*0.8,ht+42*s,x+c,ht+62*s); ctx.stroke()
  })
  ctx.restore()
}

// ══════════════════════════════════════════════════════════
// 목걸이
// ══════════════════════════════════════════════════════════
function drawNecklace(ctx: CanvasRenderingContext2D, cx: number, fcy: number, s: number) {
  const nb=fcy+177*s, chainY=nb+28*s
  ctx.save()
  ctx.strokeStyle='#b8b8c4'; ctx.lineWidth=0.9*s; ctx.setLineDash([2.4*s,1.5*s])
  ctx.beginPath(); ctx.moveTo(cx-46*s,nb-1.5*s)
  ctx.bezierCurveTo(cx-23*s,chainY,cx+23*s,chainY,cx+46*s,nb-1.5*s); ctx.stroke()
  ctx.setLineDash([])

  const px=cx, py=chainY+9*s, cs=9*s
  ctx.fillStyle=rgba('#202020',0.28)
  ctx.fillRect(px-cs*0.2+1.2*s,py-cs+1.2*s,cs*0.4,cs*2)
  ctx.fillRect(px-cs+1.2*s,py-cs*0.35+1.2*s,cs*2,cs*0.7)
  const cg=ctx.createLinearGradient(px-cs,py,px+cs,py)
  cg.addColorStop(0,'#888890'); cg.addColorStop(0.38,'#d8d8e4')
  cg.addColorStop(0.6,'#b8b8c4'); cg.addColorStop(1,'#787880')
  ctx.fillStyle=cg
  rrect(ctx,px-cs*0.2,py-cs,cs*0.4,cs*2,1.5*s); ctx.fill()
  rrect(ctx,px-cs,py-cs*0.35,cs*2,cs*0.7,1.5*s); ctx.fill()
  ctx.fillStyle=rgba('#ffffff',0.55)
  rrect(ctx,px-cs*0.08,py-cs,cs*0.16,cs*0.85,1*s); ctx.fill()
  ctx.restore()
}

// ══════════════════════════════════════════════════════════
// React 컴포넌트
// ══════════════════════════════════════════════════════════
export default function AvatarRenderer3D({
  config,
  size = 320,
  showBg: _showBg = true,
  autoRotate = false,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rafRef    = useRef<number>(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let ctx: CanvasRenderingContext2D | null = null
    try { ctx = canvas.getContext('2d') } catch(e) { return }
    if (!ctx) return

    try {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const W = size
      const H = Math.round(size * 1.3)   // 400:520 비율

      canvas.width  = W * dpr
      canvas.height = H * dpr
      canvas.style.width  = `${W}px`
      canvas.style.height = `${H}px`
      ctx.scale(dpr, dpr)

      cancelAnimationFrame(rafRef.current)

      if (autoRotate) {
        let t = 0
        const _ctx = ctx
        const loop = () => {
          try {
            t += 0.011
            _ctx.save()
            _ctx.translate(Math.sin(t)*1.2, Math.sin(t*0.7)*0.8)
            drawAvatar(_ctx, config, W, H)
            _ctx.restore()
          } catch(e) { console.error(e) }
          rafRef.current = requestAnimationFrame(loop)
        }
        loop()
        return () => cancelAnimationFrame(rafRef.current)
      } else {
        drawAvatar(ctx, config, W, H)
      }
    } catch(e) {
      console.error('AvatarRenderer3D error:', e)
    }
  }, [config, size, autoRotate])

  return (
    <canvas
      ref={canvasRef}
      style={{ display: 'block', borderRadius: size * 0.04, imageRendering: 'auto' }}
    />
  )
}
