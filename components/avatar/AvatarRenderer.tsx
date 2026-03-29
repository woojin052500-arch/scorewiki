'use client'
// AvatarRenderer — Zepeto-style SVG character
// Big head, large sparkle eyes, chubby cheeks, cute proportions

import React from 'react'

export interface AvatarConfig {
  bg_type: 'solid' | 'gradient'
  bg_value: string
  bg_object: 'none' | 'stars' | 'hearts' | 'books' | 'confetti' | 'clouds'
  skin_color: string
  face_shape: 'round' | 'oval' | 'square'
  hair_style: 'default' | 'short' | 'long' | 'wavy' | 'bob' | 'spiky' | 'bun'
  hair_color: string
  eye_style: 'default' | 'round' | 'sharp' | 'sleepy' | 'wink'
  eyebrow_style: 'default' | 'thick' | 'thin' | 'arch'
  mouth_style: 'default' | 'smile' | 'smirk' | 'open'
  outfit_top: 'basic' | 'hoodie' | 'shirt' | 'jacket' | 'dress' | 'uniform'
  outfit_color: string
  accessory: 'none' | 'glasses' | 'sunglasses' | 'hat' | 'cap' | 'headband' | 'earring'
  accessory_color: string
}

export const DEFAULT_AVATAR: AvatarConfig = {
  bg_type: 'solid', bg_value: '#c8f0e8', bg_object: 'none',
  skin_color: '#FDDBB4', face_shape: 'round',
  hair_style: 'default', hair_color: '#1a1a1a',
  eye_style: 'default', eyebrow_style: 'default',
  mouth_style: 'smile',
  outfit_top: 'basic', outfit_color: '#3182f6',
  accessory: 'none', accessory_color: '#ffd700',
}

interface Props {
  config: AvatarConfig
  size?: number
  showBg?: boolean
}

// ── Color helpers ──
function hexToRgb(hex: string) {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h
  const n = parseInt(full, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}
function darken(hex: string, amt: number) {
  try {
    const { r, g, b } = hexToRgb(hex)
    const c = (v: number) => Math.max(0, Math.min(255, v - amt)).toString(16).padStart(2, '0')
    return `#${c(r)}${c(g)}${c(b)}`
  } catch { return hex }
}
function lighten(hex: string, amt: number) {
  try {
    const { r, g, b } = hexToRgb(hex)
    const c = (v: number) => Math.max(0, Math.min(255, v + amt)).toString(16).padStart(2, '0')
    return `#${c(r)}${c(g)}${c(b)}`
  } catch { return hex }
}
function alpha(hex: string, a: number) {
  try {
    const { r, g, b } = hexToRgb(hex)
    return `rgba(${r},${g},${b},${a})`
  } catch { return hex }
}

export default function AvatarRenderer({ config, size = 280, showBg = true }: Props) {
  const W = size
  const H = size

  // ── Layout constants (Zepeto proportions) ──
  const cx = W / 2
  // Head: large, centered high up
  const headCY = H * 0.35
  const headRX = W * 0.28
  const headRY = config.face_shape === 'oval' ? W * 0.32 : config.face_shape === 'square' ? W * 0.27 : W * 0.29

  // Body top starts just below head
  const bodyTop = headCY + headRY * 0.7
  const bodyW   = W * 0.44
  const bodyH   = H * 0.28
  const bodyX   = cx - bodyW / 2

  // Leg
  const legTop  = bodyTop + bodyH
  const legW    = bodyW * 0.37
  const legH    = H * 0.13

  // ── Eyes (Zepeto: big, oval with sparkle) ──
  const eyeSpacing = headRX * 0.5
  const eyeCY      = headCY + headRY * 0.06
  const eyeRX      = headRX * 0.22  // wide
  const eyeRY      = headRY * 0.21  // tall

  // ── Eyebrows ──
  const browY = eyeCY - eyeRY - headRY * 0.07

  // ── Nose (tiny dots) ──
  const noseY = headCY + headRY * 0.28

  // ── Mouth ──
  const mouthY = headCY + headRY * 0.52

  // ── Cheek blush ──
  const cheekX = headRX * 0.72
  const cheekY = headCY + headRY * 0.22

  const id = `av${Math.random().toString(36).slice(2, 6)}` // unique grad id

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}
      style={{ display: 'block', borderRadius: W * 0.1 }}>
      <defs>
        {/* Background gradient */}
        <linearGradient id={`${id}bg`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={config.bg_value} />
          <stop offset="100%" stopColor={lighten(config.bg_value, 30)} />
        </linearGradient>
        {/* Skin shading */}
        <radialGradient id={`${id}skin`} cx="45%" cy="38%" r="60%">
          <stop offset="0%" stopColor={lighten(config.skin_color, 18)} />
          <stop offset="100%" stopColor={darken(config.skin_color, 8)} />
        </radialGradient>
        {/* Eye iris */}
        <radialGradient id={`${id}iris`} cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#3a2000" />
          <stop offset="100%" stopColor="#1a0a00" />
        </radialGradient>
        {/* Body shading */}
        <linearGradient id={`${id}body`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={lighten(config.outfit_color, 20)} />
          <stop offset="100%" stopColor={darken(config.outfit_color, 15)} />
        </linearGradient>
        {/* Clip for avatar card */}
        <clipPath id={`${id}clip`}>
          <rect width={W} height={H} rx={W * 0.1} />
        </clipPath>
      </defs>

      <g clipPath={`url(#${id}clip)`}>

        {/* ── BACKGROUND ── */}
        {showBg && (
          <rect width={W} height={H}
            fill={config.bg_type === 'gradient' ? `url(#${id}bg)` : config.bg_value} />
        )}

        {/* Background objects */}
        {showBg && config.bg_object === 'stars' && (
          <g opacity={0.45}>
            {[[0.12,0.1],[0.85,0.08],[0.88,0.78],[0.07,0.82],[0.5,0.92],[0.7,0.5]].map(([x,y],i)=>(
              <text key={i} x={x*W} y={y*H} fontSize={W*0.06} textAnchor="middle" fill="#f59e0b">★</text>
            ))}
          </g>
        )}
        {showBg && config.bg_object === 'hearts' && (
          <g opacity={0.4}>
            {[[0.1,0.1],[0.88,0.12],[0.9,0.8],[0.08,0.85],[0.5,0.93]].map(([x,y],i)=>(
              <text key={i} x={x*W} y={y*H} fontSize={W*0.065} textAnchor="middle" fill="#f43f5e">♥</text>
            ))}
          </g>
        )}
        {showBg && config.bg_object === 'clouds' && (
          <g opacity={0.3}>
            {[[0.18,0.1],[0.72,0.07]].map(([x,y],i)=>{
              const bx=x*W, by=y*H, r=W*0.07
              return <g key={i}>
                <circle cx={bx} cy={by} r={r} fill="#fff"/>
                <circle cx={bx+r*0.9} cy={by+r*0.2} r={r*0.8} fill="#fff"/>
                <circle cx={bx-r*0.8} cy={by+r*0.2} r={r*0.7} fill="#fff"/>
              </g>
            })}
          </g>
        )}
        {showBg && config.bg_object === 'confetti' && (
          <g>
            {['#f43f5e','#f59e0b','#3b82f6','#10b981','#8b5cf6','#ec4899'].map((col,i)=>{
              const pts = [[0.12,0.08],[0.82,0.1],[0.9,0.7],[0.08,0.75],[0.45,0.9],[0.62,0.14]]
              return <rect key={i} x={pts[i][0]*W-3} y={pts[i][1]*H-4} width={6} height={10}
                fill={col} opacity={0.6} rx={1}
                transform={`rotate(${i*40+15}, ${pts[i][0]*W}, ${pts[i][1]*H})`}/>
            })}
          </g>
        )}

        {/* ── SHADOW (subtle ground shadow) ── */}
        <ellipse cx={cx} cy={H*0.93} rx={W*0.22} ry={H*0.025}
          fill="rgba(0,0,0,0.08)" />

        {/* ── LEGS ── */}
        {/* Left leg */}
        <rect x={cx - legW*1.05} y={legTop} width={legW} height={legH}
          rx={legW*0.35} fill={darken(config.outfit_color, 35)} />
        {/* Right leg */}
        <rect x={cx + legW*0.05} y={legTop} width={legW} height={legH}
          rx={legW*0.35} fill={darken(config.outfit_color, 35)} />
        {/* Left shoe */}
        <ellipse cx={cx - legW*0.55} cy={legTop+legH} rx={legW*0.55} ry={legH*0.22}
          fill="#222" />
        {/* Right shoe */}
        <ellipse cx={cx + legW*0.55} cy={legTop+legH} rx={legW*0.55} ry={legH*0.22}
          fill="#222" />

        {/* ── BODY ── */}
        {(() => {
          switch(config.outfit_top) {
            case 'hoodie': return (
              <g>
                {/* Main body */}
                <path d={`M${bodyX} ${legTop} L${bodyX} ${bodyTop+bodyH*0.15}
                  Q${bodyX} ${bodyTop} ${cx} ${bodyTop}
                  Q${bodyX+bodyW} ${bodyTop} ${bodyX+bodyW} ${bodyTop+bodyH*0.15}
                  L${bodyX+bodyW} ${legTop} Z`}
                  fill={`url(#${id}body)`} />
                {/* Hood outline */}
                <path d={`M${cx-headRX*0.55} ${bodyTop+headRY*0.1}
                  Q${cx-headRX*0.9} ${bodyTop-headRY*0.12}
                  ${cx} ${bodyTop-headRY*0.06}
                  Q${cx+headRX*0.9} ${bodyTop-headRY*0.12}
                  ${cx+headRX*0.55} ${bodyTop+headRY*0.1}`}
                  fill={darken(config.outfit_color, 22)} />
                {/* Pocket */}
                <rect x={cx-W*0.09} y={bodyTop+bodyH*0.48}
                  width={W*0.18} height={H*0.1} rx={W*0.025}
                  fill={darken(config.outfit_color, 18)} />
                {/* Arms */}
                <rect x={bodyX-W*0.07} y={bodyTop+bodyH*0.08}
                  width={W*0.09} height={bodyH*0.75} rx={W*0.04}
                  fill={darken(config.outfit_color, 10)} />
                <rect x={bodyX+bodyW-W*0.02} y={bodyTop+bodyH*0.08}
                  width={W*0.09} height={bodyH*0.75} rx={W*0.04}
                  fill={darken(config.outfit_color, 10)} />
                {/* Hands */}
                <ellipse cx={bodyX-W*0.025} cy={bodyTop+bodyH*0.86}
                  rx={W*0.055} ry={W*0.045} fill={`url(#${id}skin)`} />
                <ellipse cx={bodyX+bodyW+W*0.025} cy={bodyTop+bodyH*0.86}
                  rx={W*0.055} ry={W*0.045} fill={`url(#${id}skin)`} />
              </g>
            )
            case 'uniform': return (
              <g>
                <path d={`M${bodyX} ${legTop} L${bodyX} ${bodyTop}
                  L${bodyX+bodyW} ${bodyTop} L${bodyX+bodyW} ${legTop} Z`}
                  fill="#1e40af" />
                {/* White shirt visible at center */}
                <path d={`M${cx-W*0.07} ${bodyTop} L${cx-W*0.05} ${legTop}
                  L${cx+W*0.05} ${legTop} L${cx+W*0.07} ${bodyTop} Z`}
                  fill="#f8fafc" />
                {/* Tie */}
                <path d={`M${cx-W*0.02} ${bodyTop+H*0.01}
                  L${cx+W*0.02} ${bodyTop+H*0.01}
                  L${cx+W*0.025} ${bodyTop+bodyH*0.55}
                  L${cx} ${bodyTop+bodyH*0.65}
                  L${cx-W*0.025} ${bodyTop+bodyH*0.55} Z`}
                  fill="#dc2626" />
                {/* Jacket lapels */}
                <path d={`M${cx-W*0.07} ${bodyTop} L${cx} ${bodyTop+bodyH*0.2}
                  L${cx-W*0.12} ${bodyTop+bodyH*0.4} L${bodyX} ${bodyTop} Z`}
                  fill="#1e40af" />
                <path d={`M${cx+W*0.07} ${bodyTop} L${cx} ${bodyTop+bodyH*0.2}
                  L${cx+W*0.12} ${bodyTop+bodyH*0.4} L${bodyX+bodyW} ${bodyTop} Z`}
                  fill="#1e40af" />
                {/* Arms */}
                <rect x={bodyX-W*0.07} y={bodyTop+bodyH*0.08} width={W*0.09} height={bodyH*0.75}
                  rx={W*0.04} fill="#1e40af" />
                <rect x={bodyX+bodyW-W*0.02} y={bodyTop+bodyH*0.08} width={W*0.09} height={bodyH*0.75}
                  rx={W*0.04} fill="#1e40af" />
                <ellipse cx={bodyX-W*0.025} cy={bodyTop+bodyH*0.86}
                  rx={W*0.055} ry={W*0.045} fill={`url(#${id}skin)`} />
                <ellipse cx={bodyX+bodyW+W*0.025} cy={bodyTop+bodyH*0.86}
                  rx={W*0.055} ry={W*0.045} fill={`url(#${id}skin)`} />
              </g>
            )
            case 'dress': return (
              <g>
                <path d={`M${cx-W*0.15} ${bodyTop}
                  L${cx-W*0.27} ${legTop}
                  L${cx+W*0.27} ${legTop}
                  L${cx+W*0.15} ${bodyTop} Z`}
                  fill={`url(#${id}body)`} />
                {/* Neckline */}
                <path d={`M${cx-W*0.08} ${bodyTop} Q${cx} ${bodyTop+H*0.03} ${cx+W*0.08} ${bodyTop}`}
                  fill="none" stroke={darken(config.outfit_color, 25)} strokeWidth={W*0.008} />
                {/* Bow */}
                <path d={`M${cx-W*0.07} ${bodyTop+H*0.02} L${cx-W*0.02} ${bodyTop+H*0.05} L${cx-W*0.07} ${bodyTop+H*0.08} Z`}
                  fill={darken(config.outfit_color, 20)} />
                <path d={`M${cx+W*0.07} ${bodyTop+H*0.02} L${cx+W*0.02} ${bodyTop+H*0.05} L${cx+W*0.07} ${bodyTop+H*0.08} Z`}
                  fill={darken(config.outfit_color, 20)} />
                <circle cx={cx} cy={bodyTop+H*0.05} r={W*0.02} fill={darken(config.outfit_color, 15)} />
                {/* Arms */}
                <rect x={cx-W*0.265} y={bodyTop+bodyH*0.05} width={W*0.09} height={bodyH*0.6}
                  rx={W*0.04} fill={darken(config.outfit_color, 10)} />
                <rect x={cx+W*0.175} y={bodyTop+bodyH*0.05} width={W*0.09} height={bodyH*0.6}
                  rx={W*0.04} fill={darken(config.outfit_color, 10)} />
                <ellipse cx={cx-W*0.22} cy={bodyTop+bodyH*0.7}
                  rx={W*0.055} ry={W*0.045} fill={`url(#${id}skin)`} />
                <ellipse cx={cx+W*0.22} cy={bodyTop+bodyH*0.7}
                  rx={W*0.055} ry={W*0.045} fill={`url(#${id}skin)`} />
              </g>
            )
            case 'jacket': return (
              <g>
                <path d={`M${bodyX} ${legTop} L${bodyX} ${bodyTop}
                  L${bodyX+bodyW} ${bodyTop} L${bodyX+bodyW} ${legTop} Z`}
                  fill={`url(#${id}body)`} />
                {/* Inside shirt */}
                <rect x={cx-W*0.06} y={bodyTop} width={W*0.12} height={bodyH}
                  fill={lighten(config.outfit_color, 50)} rx={W*0.01} />
                {/* Lapels */}
                <path d={`M${cx-W*0.06} ${bodyTop} L${cx-W*0.14} ${bodyTop+bodyH*0.45}
                  L${bodyX} ${bodyTop} Z`} fill={darken(config.outfit_color, 20)} />
                <path d={`M${cx+W*0.06} ${bodyTop} L${cx+W*0.14} ${bodyTop+bodyH*0.45}
                  L${bodyX+bodyW} ${bodyTop} Z`} fill={darken(config.outfit_color, 20)} />
                {/* Buttons */}
                {[0.25,0.5,0.75].map((t,i)=>(
                  <circle key={i} cx={cx} cy={bodyTop+bodyH*t} r={W*0.018}
                    fill={darken(config.outfit_color, 35)} />
                ))}
                <rect x={bodyX-W*0.07} y={bodyTop+bodyH*0.08} width={W*0.09} height={bodyH*0.75}
                  rx={W*0.04} fill={darken(config.outfit_color, 10)} />
                <rect x={bodyX+bodyW-W*0.02} y={bodyTop+bodyH*0.08} width={W*0.09} height={bodyH*0.75}
                  rx={W*0.04} fill={darken(config.outfit_color, 10)} />
                <ellipse cx={bodyX-W*0.025} cy={bodyTop+bodyH*0.86}
                  rx={W*0.055} ry={W*0.045} fill={`url(#${id}skin)`} />
                <ellipse cx={bodyX+bodyW+W*0.025} cy={bodyTop+bodyH*0.86}
                  rx={W*0.055} ry={W*0.045} fill={`url(#${id}skin)`} />
              </g>
            )
            case 'shirt': return (
              <g>
                <path d={`M${bodyX} ${legTop} L${bodyX} ${bodyTop}
                  L${bodyX+bodyW} ${bodyTop} L${bodyX+bodyW} ${legTop} Z`}
                  fill={`url(#${id}body)`} />
                {/* Collar */}
                <path d={`M${cx-W*0.09} ${bodyTop} L${cx} ${bodyTop+H*0.04} L${cx+W*0.09} ${bodyTop} Z`}
                  fill={lighten(config.outfit_color, 30)} />
                {/* Buttons */}
                {[0.2,0.45,0.7].map((t,i)=>(
                  <circle key={i} cx={cx} cy={bodyTop+bodyH*t} r={W*0.015}
                    fill={darken(config.outfit_color, 30)} />
                ))}
                <rect x={bodyX-W*0.07} y={bodyTop+bodyH*0.08} width={W*0.09} height={bodyH*0.75}
                  rx={W*0.04} fill={config.outfit_color} />
                <rect x={bodyX+bodyW-W*0.02} y={bodyTop+bodyH*0.08} width={W*0.09} height={bodyH*0.75}
                  rx={W*0.04} fill={config.outfit_color} />
                <ellipse cx={bodyX-W*0.025} cy={bodyTop+bodyH*0.86}
                  rx={W*0.055} ry={W*0.045} fill={`url(#${id}skin)`} />
                <ellipse cx={bodyX+bodyW+W*0.025} cy={bodyTop+bodyH*0.86}
                  rx={W*0.055} ry={W*0.045} fill={`url(#${id}skin)`} />
              </g>
            )
            default: return ( // basic
              <g>
                <path d={`M${bodyX} ${legTop} L${bodyX} ${bodyTop}
                  L${bodyX+bodyW} ${bodyTop} L${bodyX+bodyW} ${legTop} Z`}
                  fill={`url(#${id}body)`} rx={W*0.02} />
                {/* Neckline curve */}
                <path d={`M${cx-W*0.09} ${bodyTop} Q${cx} ${bodyTop+H*0.035} ${cx+W*0.09} ${bodyTop}`}
                  fill="none" stroke={darken(config.outfit_color, 20)} strokeWidth={W*0.01} />
                <rect x={bodyX-W*0.07} y={bodyTop+bodyH*0.08} width={W*0.09} height={bodyH*0.75}
                  rx={W*0.04} fill={config.outfit_color} />
                <rect x={bodyX+bodyW-W*0.02} y={bodyTop+bodyH*0.08} width={W*0.09} height={bodyH*0.75}
                  rx={W*0.04} fill={config.outfit_color} />
                <ellipse cx={bodyX-W*0.025} cy={bodyTop+bodyH*0.86}
                  rx={W*0.055} ry={W*0.045} fill={`url(#${id}skin)`} />
                <ellipse cx={bodyX+bodyW+W*0.025} cy={bodyTop+bodyH*0.86}
                  rx={W*0.055} ry={W*0.045} fill={`url(#${id}skin)`} />
              </g>
            )
          }
        })()}

        {/* ── NECK ── */}
        <rect x={cx-W*0.07} y={headCY+headRY*0.82} width={W*0.14} height={headRY*0.2}
          fill={`url(#${id}skin)`} />

        {/* ── HAIR (back layer) ── */}
        {(() => {
          const hc = config.hair_color
          const hTop = headCY - headRY
          switch(config.hair_style) {
            case 'long': return (
              <g>
                {/* Long side strands */}
                <rect x={cx-headRX-W*0.03} y={headCY-headRY*0.3}
                  width={W*0.07} height={H*0.38} rx={W*0.035} fill={hc} />
                <rect x={cx+headRX-W*0.04} y={headCY-headRY*0.3}
                  width={W*0.07} height={H*0.38} rx={W*0.035} fill={hc} />
              </g>
            )
            case 'wavy': return (
              <g>
                <path d={`M${cx-headRX-W*0.02} ${headCY}
                  Q${cx-headRX-W*0.08} ${headCY+headRY*0.4}
                  ${cx-headRX-W*0.01} ${headCY+headRY*0.9}
                  Q${cx-headRX-W*0.09} ${headCY+headRY*1.4}
                  ${cx-headRX} ${headCY+headRY*1.8}`}
                  fill="none" stroke={hc} strokeWidth={W*0.065} strokeLinecap="round" />
                <path d={`M${cx+headRX+W*0.02} ${headCY}
                  Q${cx+headRX+W*0.08} ${headCY+headRY*0.4}
                  ${cx+headRX+W*0.01} ${headCY+headRY*0.9}
                  Q${cx+headRX+W*0.09} ${headCY+headRY*1.4}
                  ${cx+headRX} ${headCY+headRY*1.8}`}
                  fill="none" stroke={hc} strokeWidth={W*0.065} strokeLinecap="round" />
              </g>
            )
            default: return null
          }
        })()}

        {/* ── FACE ── */}
        <ellipse cx={cx} cy={headCY} rx={headRX} ry={headRY}
          fill={`url(#${id}skin)`}
          stroke={darken(config.skin_color, 10)} strokeWidth={W*0.004} />

        {/* ── HAIR (front layer) ── */}
        {(() => {
          const hc = config.hair_color
          const hTop = headCY - headRY
          switch(config.hair_style) {
            case 'short': return (
              <g>
                {/* Cap shape */}
                <path d={`M${cx-headRX*0.95} ${headCY-headRY*0.1}
                  Q${cx-headRX*1.05} ${hTop-headRY*0.15}
                  Q${cx} ${hTop-headRY*0.5}
                  Q${cx+headRX*1.05} ${hTop-headRY*0.15}
                  ${cx+headRX*0.95} ${headCY-headRY*0.1} Z`}
                  fill={hc} />
                {/* Side tufts */}
                <rect x={cx-headRX-W*0.015} y={headCY-headRY*0.15}
                  width={W*0.05} height={headRY*0.55} rx={W*0.025} fill={hc} />
                <rect x={cx+headRX-W*0.035} y={headCY-headRY*0.15}
                  width={W*0.05} height={headRY*0.55} rx={W*0.025} fill={hc} />
              </g>
            )
            case 'long': return (
              <g>
                <path d={`M${cx-headRX*0.95} ${headCY-headRY*0.05}
                  Q${cx-headRX*1.05} ${hTop-headRY*0.12}
                  ${cx} ${hTop-headRY*0.45}
                  Q${cx+headRX*1.05} ${hTop-headRY*0.12}
                  ${cx+headRX*0.95} ${headCY-headRY*0.05} Z`}
                  fill={hc} />
                <rect x={cx-headRX-W*0.015} y={headCY-headRY*0.1}
                  width={W*0.055} height={headRY*0.6} rx={W*0.027} fill={hc} />
                <rect x={cx+headRX-W*0.04} y={headCY-headRY*0.1}
                  width={W*0.055} height={headRY*0.6} rx={W*0.027} fill={hc} />
              </g>
            )
            case 'wavy': return (
              <g>
                <path d={`M${cx-headRX*0.95} ${headCY-headRY*0.05}
                  Q${cx-headRX} ${hTop-headRY*0.1}
                  ${cx} ${hTop-headRY*0.42}
                  Q${cx+headRX} ${hTop-headRY*0.1}
                  ${cx+headRX*0.95} ${headCY-headRY*0.05} Z`}
                  fill={hc} />
              </g>
            )
            case 'bob': return (
              <g>
                <path d={`M${cx-headRX*0.95} ${headCY+headRY*0.5}
                  L${cx-headRX*0.98} ${headCY-headRY*0.1}
                  Q${cx} ${hTop-headRY*0.45}
                  ${cx+headRX*0.98} ${headCY-headRY*0.1}
                  L${cx+headRX*0.95} ${headCY+headRY*0.5}
                  Q${cx} ${headCY+headRY*0.65} ${cx-headRX*0.95} ${headCY+headRY*0.5} Z`}
                  fill={hc} />
                {/* Bob ends */}
                <rect x={cx-headRX-W*0.02} y={headCY-headRY*0.1}
                  width={W*0.055} height={headRY*0.65} rx={W*0.027} fill={hc} />
                <rect x={cx+headRX-W*0.035} y={headCY-headRY*0.1}
                  width={W*0.055} height={headRY*0.65} rx={W*0.027} fill={hc} />
              </g>
            )
            case 'spiky': return (
              <g>
                <ellipse cx={cx} cy={hTop+headRY*0.15} rx={headRX*0.9} ry={headRY*0.5} fill={hc} />
                {/* Spikes */}
                {[-0.55,-0.27,0,0.27,0.55].map((offset,i)=>(
                  <path key={i}
                    d={`M${cx+offset*headRX*1.6-W*0.025} ${hTop+headRY*0.1}
                    L${cx+offset*headRX*1.5} ${hTop-headRY*(0.35+i%2*0.1)}
                    L${cx+offset*headRX*1.6+W*0.025} ${hTop+headRY*0.1} Z`}
                    fill={hc} />
                ))}
              </g>
            )
            case 'bun': return (
              <g>
                <path d={`M${cx-headRX*0.95} ${headCY-headRY*0.05}
                  Q${cx} ${hTop-headRY*0.1}
                  ${cx+headRX*0.95} ${headCY-headRY*0.05} Z`}
                  fill={hc} />
                {/* Bun */}
                <circle cx={cx} cy={hTop-headRY*0.2} r={headRX*0.38} fill={hc} />
                <circle cx={cx} cy={hTop-headRY*0.2} r={headRX*0.15}
                  fill={lighten(hc, 18)} opacity={0.5} />
                {/* Hair band */}
                <ellipse cx={cx} cy={hTop+headRY*0.04} rx={headRX*0.42} ry={headRY*0.07}
                  fill={darken(hc, 20)} />
                <rect x={cx-headRX-W*0.015} y={headCY-headRY*0.05}
                  width={W*0.05} height={headRY*0.5} rx={W*0.025} fill={hc} />
                <rect x={cx+headRX-W*0.035} y={headCY-headRY*0.05}
                  width={W*0.05} height={headRY*0.5} rx={W*0.025} fill={hc} />
              </g>
            )
            default: return (
              <g>
                <path d={`M${cx-headRX*0.97} ${headCY}
                  Q${cx-headRX*1.04} ${hTop-headRY*0.14}
                  Q${cx} ${hTop-headRY*0.52}
                  Q${cx+headRX*1.04} ${hTop-headRY*0.14}
                  ${cx+headRX*0.97} ${headCY} Z`}
                  fill={hc} />
                {/* Side hair */}
                <rect x={cx-headRX-W*0.015} y={headCY-headRY*0.08}
                  width={W*0.05} height={headRY*0.45} rx={W*0.025} fill={hc} />
                <rect x={cx+headRX-W*0.035} y={headCY-headRY*0.08}
                  width={W*0.05} height={headRY*0.45} rx={W*0.025} fill={hc} />
              </g>
            )
          }
        })()}

        {/* ── CHEEK BLUSH ── */}
        <ellipse cx={cx-cheekX} cy={cheekY} rx={headRX*0.22} ry={headRY*0.13}
          fill="#ffb3ba" opacity={0.45} />
        <ellipse cx={cx+cheekX} cy={cheekY} rx={headRX*0.22} ry={headRY*0.13}
          fill="#ffb3ba" opacity={0.45} />

        {/* ── EYEBROWS ── */}
        {(() => {
          const browColor = config.hair_color === '#e8e8e8' ? '#aaa' : config.hair_color
          switch(config.eyebrow_style) {
            case 'thick': return (
              <g>
                <path d={`M${cx-eyeSpacing-eyeRX*0.9} ${browY+2}
                  Q${cx-eyeSpacing} ${browY-headRY*0.06}
                  ${cx-eyeSpacing+eyeRX*0.9} ${browY+2}`}
                  fill="none" stroke={browColor} strokeWidth={W*0.028} strokeLinecap="round" />
                <path d={`M${cx+eyeSpacing-eyeRX*0.9} ${browY+2}
                  Q${cx+eyeSpacing} ${browY-headRY*0.06}
                  ${cx+eyeSpacing+eyeRX*0.9} ${browY+2}`}
                  fill="none" stroke={browColor} strokeWidth={W*0.028} strokeLinecap="round" />
              </g>
            )
            case 'thin': return (
              <g>
                <path d={`M${cx-eyeSpacing-eyeRX*0.9} ${browY}
                  Q${cx-eyeSpacing} ${browY-headRY*0.05}
                  ${cx-eyeSpacing+eyeRX*0.9} ${browY}`}
                  fill="none" stroke={browColor} strokeWidth={W*0.009} strokeLinecap="round" />
                <path d={`M${cx+eyeSpacing-eyeRX*0.9} ${browY}
                  Q${cx+eyeSpacing} ${browY-headRY*0.05}
                  ${cx+eyeSpacing+eyeRX*0.9} ${browY}`}
                  fill="none" stroke={browColor} strokeWidth={W*0.009} strokeLinecap="round" />
              </g>
            )
            case 'arch': return (
              <g>
                <path d={`M${cx-eyeSpacing-eyeRX*0.8} ${browY+headRY*0.04}
                  Q${cx-eyeSpacing+eyeRX*0.15} ${browY-headRY*0.1}
                  ${cx-eyeSpacing+eyeRX*0.9} ${browY}`}
                  fill="none" stroke={browColor} strokeWidth={W*0.018} strokeLinecap="round" />
                <path d={`M${cx+eyeSpacing-eyeRX*0.9} ${browY}
                  Q${cx+eyeSpacing-eyeRX*0.15} ${browY-headRY*0.1}
                  ${cx+eyeSpacing+eyeRX*0.8} ${browY+headRY*0.04}`}
                  fill="none" stroke={browColor} strokeWidth={W*0.018} strokeLinecap="round" />
              </g>
            )
            default: return (
              <g>
                <path d={`M${cx-eyeSpacing-eyeRX*0.85} ${browY+1}
                  Q${cx-eyeSpacing} ${browY-headRY*0.05}
                  ${cx-eyeSpacing+eyeRX*0.85} ${browY+1}`}
                  fill="none" stroke={browColor} strokeWidth={W*0.018} strokeLinecap="round" />
                <path d={`M${cx+eyeSpacing-eyeRX*0.85} ${browY+1}
                  Q${cx+eyeSpacing} ${browY-headRY*0.05}
                  ${cx+eyeSpacing+eyeRX*0.85} ${browY+1}`}
                  fill="none" stroke={browColor} strokeWidth={W*0.018} strokeLinecap="round" />
              </g>
            )
          }
        })()}

        {/* ── EYES ── */}
        {(() => {
          const renderEye = (side: -1|1) => {
            const ex = cx + side * eyeSpacing
            switch(config.eye_style) {
              case 'round': return (
                <g key={side}>
                  {/* White */}
                  <ellipse cx={ex} cy={eyeCY} rx={eyeRX*1.05} ry={eyeRY*1.05} fill="#fff" />
                  {/* Iris */}
                  <ellipse cx={ex} cy={eyeCY+eyeRY*0.08} rx={eyeRX*0.72} ry={eyeRY*0.85}
                    fill={`url(#${id}iris)`} />
                  {/* Pupil */}
                  <ellipse cx={ex} cy={eyeCY+eyeRY*0.12} rx={eyeRX*0.38} ry={eyeRY*0.45}
                    fill="#0a0612" />
                  {/* Sparkle big */}
                  <ellipse cx={ex+eyeRX*0.22} cy={eyeCY-eyeRY*0.25} rx={eyeRX*0.22} ry={eyeRY*0.22}
                    fill="white" opacity={0.95} />
                  {/* Sparkle small */}
                  <circle cx={ex-eyeRX*0.25} cy={eyeCY+eyeRY*0.1} r={eyeRX*0.1} fill="white" opacity={0.7} />
                  {/* Outline */}
                  <ellipse cx={ex} cy={eyeCY} rx={eyeRX*1.05} ry={eyeRY*1.05}
                    fill="none" stroke="#1a1a2e" strokeWidth={W*0.007} />
                  {/* Lashes top */}
                  <path d={`M${ex-eyeRX*0.9} ${eyeCY-eyeRY*0.85}
                    Q${ex-eyeRX*0.3} ${eyeCY-eyeRY*1.15}
                    ${ex+eyeRX*0.9} ${eyeCY-eyeRY*0.85}`}
                    fill="none" stroke="#1a1a2e" strokeWidth={W*0.015} strokeLinecap="round" />
                </g>
              )
              case 'sharp': return (
                <g key={side}>
                  <path d={`M${ex-eyeRX} ${eyeCY+eyeRY*0.3}
                    Q${ex-eyeRX*0.3} ${eyeCY-eyeRY*1.1}
                    ${ex+eyeRX} ${eyeCY-eyeRY*0.1} Z`}
                    fill="#1a1a2e" />
                  <ellipse cx={ex-eyeRX*0.1} cy={eyeCY-eyeRY*0.1} rx={eyeRX*0.35} ry={eyeRY*0.42}
                    fill="#3a2000" />
                  <circle cx={ex+eyeRX*0.18} cy={eyeCY-eyeRY*0.3} r={eyeRX*0.18} fill="white" opacity={0.9} />
                  <circle cx={ex-eyeRX*0.2} cy={eyeCY+eyeRY*0.05} r={eyeRX*0.09} fill="white" opacity={0.65} />
                </g>
              )
              case 'sleepy': return (
                <g key={side}>
                  <ellipse cx={ex} cy={eyeCY} rx={eyeRX} ry={eyeRY*0.55} fill="#fff" />
                  <ellipse cx={ex} cy={eyeCY+eyeRY*0.1} rx={eyeRX*0.65} ry={eyeRY*0.38} fill="#1a0a00" />
                  <circle cx={ex+eyeRX*0.2} cy={eyeCY-eyeRY*0.05} r={eyeRX*0.16} fill="white" opacity={0.85} />
                  <path d={`M${ex-eyeRX} ${eyeCY-eyeRY*0.1}
                    Q${ex} ${eyeCY-eyeRY*0.65}
                    ${ex+eyeRX} ${eyeCY-eyeRY*0.1}`}
                    fill={darken(config.skin_color, 8)} />
                  <path d={`M${ex-eyeRX} ${eyeCY}
                    Q${ex} ${eyeCY-eyeRY*0.55}
                    ${ex+eyeRX} ${eyeCY}`}
                    fill="none" stroke="#1a1a2e" strokeWidth={W*0.013} strokeLinecap="round" />
                </g>
              )
              case 'wink': return side === -1 ? (
                <g key={side}>
                  <ellipse cx={ex} cy={eyeCY} rx={eyeRX} ry={eyeRY} fill="#fff" />
                  <ellipse cx={ex} cy={eyeCY+eyeRY*0.08} rx={eyeRX*0.68} ry={eyeRY*0.8} fill={`url(#${id}iris)`} />
                  <ellipse cx={ex} cy={eyeCY+eyeRY*0.12} rx={eyeRX*0.36} ry={eyeRY*0.42} fill="#0a0612" />
                  <circle cx={ex+eyeRX*0.22} cy={eyeCY-eyeRY*0.22} r={eyeRX*0.2} fill="white" opacity={0.9} />
                  <ellipse cx={ex} cy={eyeCY} rx={eyeRX} ry={eyeRY}
                    fill="none" stroke="#1a1a2e" strokeWidth={W*0.007} />
                  <path d={`M${ex-eyeRX*0.85} ${eyeCY-eyeRY*0.8}
                    Q${ex} ${eyeCY-eyeRY*1.1} ${ex+eyeRX*0.85} ${eyeCY-eyeRY*0.8}`}
                    fill="none" stroke="#1a1a2e" strokeWidth={W*0.014} strokeLinecap="round" />
                </g>
              ) : (
                <g key={side}>
                  <path d={`M${ex-eyeRX} ${eyeCY} Q${ex} ${eyeCY+eyeRY*0.6} ${ex+eyeRX} ${eyeCY}`}
                    fill="none" stroke="#1a1a2e" strokeWidth={W*0.022} strokeLinecap="round" />
                  <path d={`M${ex-eyeRX*0.6} ${eyeCY-eyeRY*0.15} L${ex+eyeRX*0.6} ${eyeCY-eyeRY*0.15}`}
                    stroke="#1a1a2e" strokeWidth={W*0.012} strokeLinecap="round" fill="none" />
                </g>
              )
              default: return (
                <g key={side}>
                  {/* White sclera */}
                  <ellipse cx={ex} cy={eyeCY} rx={eyeRX} ry={eyeRY} fill="#fff" />
                  {/* Iris */}
                  <ellipse cx={ex} cy={eyeCY+eyeRY*0.07} rx={eyeRX*0.7} ry={eyeRY*0.82}
                    fill={`url(#${id}iris)`} />
                  {/* Pupil */}
                  <ellipse cx={ex} cy={eyeCY+eyeRY*0.1} rx={eyeRX*0.37} ry={eyeRY*0.44}
                    fill="#080410" />
                  {/* Big sparkle */}
                  <ellipse cx={ex+eyeRX*0.2} cy={eyeCY-eyeRY*0.22}
                    rx={eyeRX*0.24} ry={eyeRY*0.24} fill="white" opacity={0.95} />
                  {/* Small sparkle */}
                  <circle cx={ex-eyeRX*0.24} cy={eyeCY+eyeRY*0.08}
                    r={eyeRX*0.11} fill="white" opacity={0.7} />
                  {/* Outline */}
                  <ellipse cx={ex} cy={eyeCY} rx={eyeRX} ry={eyeRY}
                    fill="none" stroke="#1a1a2e" strokeWidth={W*0.007} />
                  {/* Top lash curve */}
                  <path d={`M${ex-eyeRX*0.88} ${eyeCY-eyeRY*0.82}
                    Q${ex} ${eyeCY-eyeRY*1.18}
                    ${ex+eyeRX*0.88} ${eyeCY-eyeRY*0.82}`}
                    fill="none" stroke="#1a1a2e" strokeWidth={W*0.016} strokeLinecap="round" />
                </g>
              )
            }
          }
          return <>{renderEye(-1)}{renderEye(1)}</>
        })()}

        {/* ── NOSE (tiny, Zepeto-style two dots) ── */}
        <ellipse cx={cx-W*0.022} cy={noseY} rx={W*0.014} ry={W*0.01}
          fill={darken(config.skin_color, 22)} />
        <ellipse cx={cx+W*0.022} cy={noseY} rx={W*0.014} ry={W*0.01}
          fill={darken(config.skin_color, 22)} />

        {/* ── MOUTH ── */}
        {(() => {
          const mc = darken(config.skin_color, 35)
          switch(config.mouth_style) {
            case 'smile': return (
              <g>
                <path d={`M${cx-W*0.1} ${mouthY-W*0.008}
                  Q${cx} ${mouthY+W*0.06} ${cx+W*0.1} ${mouthY-W*0.008}`}
                  fill="none" stroke={mc} strokeWidth={W*0.022} strokeLinecap="round" />
                {/* Cute corner dots */}
                <circle cx={cx-W*0.1} cy={mouthY-W*0.005} r={W*0.012} fill={mc} />
                <circle cx={cx+W*0.1} cy={mouthY-W*0.005} r={W*0.012} fill={mc} />
              </g>
            )
            case 'smirk': return (
              <path d={`M${cx-W*0.06} ${mouthY}
                Q${cx+W*0.03} ${mouthY+W*0.035} ${cx+W*0.1} ${mouthY-W*0.01}`}
                fill="none" stroke={mc} strokeWidth={W*0.02} strokeLinecap="round" />
            )
            case 'open': return (
              <g>
                <ellipse cx={cx} cy={mouthY+W*0.01} rx={W*0.085} ry={W*0.042}
                  fill={darken(config.skin_color, 48)} />
                <path d={`M${cx-W*0.085} ${mouthY+W*0.01}
                  Q${cx} ${mouthY-W*0.015} ${cx+W*0.085} ${mouthY+W*0.01}`}
                  fill="none" stroke={mc} strokeWidth={W*0.018} strokeLinecap="round" />
                {/* Teeth */}
                <rect x={cx-W*0.065} y={mouthY-W*0.008} width={W*0.13} height={W*0.024}
                  rx={W*0.01} fill="white" opacity={0.9} />
              </g>
            )
            default: return (
              <path d={`M${cx-W*0.075} ${mouthY}
                Q${cx} ${mouthY+W*0.04} ${cx+W*0.075} ${mouthY}`}
                fill="none" stroke={mc} strokeWidth={W*0.018} strokeLinecap="round" />
            )
          }
        })()}

        {/* ── ACCESSORIES ── */}
        {(() => {
          const ac = config.accessory_color
          const ex1 = cx - eyeSpacing  // left eye x
          const ex2 = cx + eyeSpacing  // right eye x

          switch(config.accessory) {
            case 'glasses': return (
              <g>
                {/* Frames */}
                <rect x={ex1-eyeRX*1.1} y={eyeCY-eyeRY*1.1}
                  width={eyeRX*2.2} height={eyeRY*2.2} rx={eyeRX*0.4}
                  fill="none" stroke={ac} strokeWidth={W*0.012} />
                <rect x={ex2-eyeRX*1.1} y={eyeCY-eyeRY*1.1}
                  width={eyeRX*2.2} height={eyeRY*2.2} rx={eyeRX*0.4}
                  fill="none" stroke={ac} strokeWidth={W*0.012} />
                {/* Bridge */}
                <line x1={ex1+eyeRX*1.1} y1={eyeCY} x2={ex2-eyeRX*1.1} y2={eyeCY}
                  stroke={ac} strokeWidth={W*0.01} />
                {/* Temples */}
                <line x1={ex1-eyeRX*1.1} y1={eyeCY} x2={cx-headRX-W*0.01} y2={eyeCY}
                  stroke={ac} strokeWidth={W*0.01} />
                <line x1={ex2+eyeRX*1.1} y1={eyeCY} x2={cx+headRX+W*0.01} y2={eyeCY}
                  stroke={ac} strokeWidth={W*0.01} />
              </g>
            )
            case 'sunglasses': return (
              <g>
                <rect x={ex1-eyeRX*1.1} y={eyeCY-eyeRY*0.9}
                  width={eyeRX*2.2} height={eyeRY*1.85} rx={eyeRX*0.35}
                  fill={ac} opacity={0.88} />
                <rect x={ex2-eyeRX*1.1} y={eyeCY-eyeRY*0.9}
                  width={eyeRX*2.2} height={eyeRY*1.85} rx={eyeRX*0.35}
                  fill={ac} opacity={0.88} />
                {/* Shine */}
                <path d={`M${ex1-eyeRX*0.85} ${eyeCY-eyeRY*0.7}
                  Q${ex1-eyeRX*0.4} ${eyeCY-eyeRY*0.85} ${ex1} ${eyeCY-eyeRY*0.65}`}
                  fill="none" stroke="white" strokeWidth={W*0.008} strokeLinecap="round" opacity={0.5} />
                <path d={`M${ex2-eyeRX*0.85} ${eyeCY-eyeRY*0.7}
                  Q${ex2-eyeRX*0.4} ${eyeCY-eyeRY*0.85} ${ex2} ${eyeCY-eyeRY*0.65}`}
                  fill="none" stroke="white" strokeWidth={W*0.008} strokeLinecap="round" opacity={0.5} />
                <line x1={ex1+eyeRX*1.1} y1={eyeCY} x2={ex2-eyeRX*1.1} y2={eyeCY}
                  stroke={darken(ac, 20)} strokeWidth={W*0.01} />
                <line x1={ex1-eyeRX*1.1} y1={eyeCY} x2={cx-headRX-W*0.01} y2={eyeCY}
                  stroke={darken(ac, 20)} strokeWidth={W*0.01} />
                <line x1={ex2+eyeRX*1.1} y1={eyeCY} x2={cx+headRX+W*0.01} y2={eyeCY}
                  stroke={darken(ac, 20)} strokeWidth={W*0.01} />
              </g>
            )
            case 'hat': return (
              <g>
                {/* Brim */}
                <ellipse cx={cx} cy={headCY-headRY+W*0.01}
                  rx={headRX+W*0.05} ry={headRY*0.1}
                  fill={darken(ac, 10)} />
                {/* Top */}
                <rect x={cx-headRX*0.8} y={headCY-headRY-H*0.17}
                  width={headRX*1.6} height={H*0.18} rx={W*0.03}
                  fill={ac} />
                {/* Band */}
                <rect x={cx-headRX*0.8} y={headCY-headRY-H*0.01}
                  width={headRX*1.6} height={H*0.028}
                  fill={darken(ac, 28)} />
              </g>
            )
            case 'cap': return (
              <g>
                {/* Cap dome */}
                <path d={`M${cx-headRX*0.95} ${headCY-headRY*0.22}
                  Q${cx-headRX*0.9} ${headCY-headRY-H*0.14}
                  ${cx} ${headCY-headRY-H*0.15}
                  Q${cx+headRX*0.9} ${headCY-headRY-H*0.14}
                  ${cx+headRX*0.95} ${headCY-headRY*0.22} Z`}
                  fill={ac} />
                {/* Visor brim */}
                <path d={`M${cx-headRX*0.95} ${headCY-headRY*0.22}
                  Q${cx-headRX*0.5} ${headCY-headRY*0.06}
                  ${cx+headRX*0.6} ${headCY-headRY*0.18}`}
                  fill={darken(ac, 20)} />
                {/* Button */}
                <circle cx={cx} cy={headCY-headRY-H*0.14} r={W*0.02} fill={darken(ac, 25)} />
              </g>
            )
            case 'headband': return (
              <g>
                <path d={`M${cx-headRX-W*0.01} ${headCY-headRY*0.45}
                  Q${cx} ${headCY-headRY-H*0.04}
                  ${cx+headRX+W*0.01} ${headCY-headRY*0.45}`}
                  fill="none" stroke={ac} strokeWidth={W*0.055} strokeLinecap="round" />
                {/* Bow on top */}
                <path d={`M${cx-W*0.07} ${headCY-headRY-H*0.025}
                  L${cx-W*0.02} ${headCY-headRY+H*0.01}
                  L${cx-W*0.07} ${headCY-headRY+H*0.045} Z`}
                  fill={darken(ac, 15)} />
                <path d={`M${cx+W*0.07} ${headCY-headRY-H*0.025}
                  L${cx+W*0.02} ${headCY-headRY+H*0.01}
                  L${cx+W*0.07} ${headCY-headRY+H*0.045} Z`}
                  fill={darken(ac, 15)} />
                <circle cx={cx} cy={headCY-headRY+H*0.01} r={W*0.025} fill={ac} />
              </g>
            )
            case 'earring': return (
              <g>
                <circle cx={cx-headRX-W*0.005} cy={headCY+headRY*0.32} r={W*0.025}
                  fill={ac} stroke={darken(ac, 25)} strokeWidth={W*0.006} />
                <circle cx={cx+headRX+W*0.005} cy={headCY+headRY*0.32} r={W*0.025}
                  fill={ac} stroke={darken(ac, 25)} strokeWidth={W*0.006} />
              </g>
            )
            default: return null
          }
        })()}

      </g>
    </svg>
  )
}
