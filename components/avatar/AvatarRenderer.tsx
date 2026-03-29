// AvatarRenderer — SVG-based Zepeto-style character renderer
// All drawing is pure SVG, no external dependencies

import React from 'react'

export interface AvatarConfig {
  // Background
  bg_type: 'solid' | 'gradient' | 'pattern'
  bg_value: string
  bg_object: 'none' | 'stars' | 'hearts' | 'books' | 'confetti' | 'clouds'
  // Face
  skin_color: string
  face_shape: 'round' | 'oval' | 'square'
  // Hair
  hair_style: 'default' | 'short' | 'long' | 'wavy' | 'bob' | 'spiky' | 'bun'
  hair_color: string
  // Eyes
  eye_style: 'default' | 'round' | 'sharp' | 'sleepy' | 'wink'
  // Eyebrows
  eyebrow_style: 'default' | 'thick' | 'thin' | 'arch'
  // Mouth
  mouth_style: 'default' | 'smile' | 'smirk' | 'open'
  // Outfit
  outfit_top: 'basic' | 'hoodie' | 'shirt' | 'jacket' | 'dress' | 'uniform'
  outfit_color: string
  // Accessory
  accessory: 'none' | 'glasses' | 'sunglasses' | 'hat' | 'cap' | 'headband' | 'earring'
  accessory_color: string
}

export const DEFAULT_AVATAR: AvatarConfig = {
  bg_type: 'solid', bg_value: '#e8f4fd', bg_object: 'none',
  skin_color: '#FFDBB8', face_shape: 'round',
  hair_style: 'default', hair_color: '#2d1b00',
  eye_style: 'default', eyebrow_style: 'default',
  mouth_style: 'default',
  outfit_top: 'basic', outfit_color: '#3182f6',
  accessory: 'none', accessory_color: '#ffd700',
}

interface Props {
  config: AvatarConfig
  size?: number
  showBg?: boolean
}

export default function AvatarRenderer({ config, size = 200, showBg = true }: Props) {
  const s = size
  const cx = s / 2      // center x
  const headY = s * 0.28 // head center y
  const headR = s * 0.22 // head radius

  // face shape rx/ry
  const faceRx = config.face_shape === 'square' ? headR * 0.9 : headR
  const faceRy = config.face_shape === 'oval' ? headR * 1.15 : headR

  // Background
  const renderBg = () => {
    if (!showBg) return null
    const bgFill = config.bg_type === 'gradient'
      ? `url(#avatarBgGrad)`
      : config.bg_value

    return (
      <>
        {config.bg_type === 'gradient' && (
          <defs>
            <linearGradient id="avatarBgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={config.bg_value} />
              <stop offset="100%" stopColor={lighten(config.bg_value, 40)} />
            </linearGradient>
          </defs>
        )}
        <rect width={s} height={s} fill={bgFill} rx={s * 0.08} />
        {renderBgObject()}
      </>
    )
  }

  // Background decorative objects
  const renderBgObject = () => {
    if (config.bg_object === 'none') return null
    const items = []
    if (config.bg_object === 'stars') {
      const pts = [[0.15,0.12],[0.82,0.08],[0.9,0.7],[0.08,0.75],[0.5,0.88]]
      pts.forEach(([x, y], i) => {
        items.push(
          <text key={i} x={x * s} y={y * s} fontSize={s * 0.07}
            textAnchor="middle" opacity={0.35} fill="#f59e0b">★</text>
        )
      })
    }
    if (config.bg_object === 'hearts') {
      const pts = [[0.12,0.1],[0.85,0.15],[0.88,0.72],[0.1,0.78],[0.5,0.9]]
      pts.forEach(([x, y], i) => {
        items.push(
          <text key={i} x={x * s} y={y * s} fontSize={s * 0.07}
            textAnchor="middle" opacity={0.3} fill="#f43f5e">♥</text>
        )
      })
    }
    if (config.bg_object === 'books') {
      const pts = [[0.1,0.15],[0.8,0.1],[0.85,0.75],[0.08,0.8]]
      pts.forEach(([x, y], i) => {
        items.push(
          <text key={i} x={x * s} y={y * s} fontSize={s * 0.07}
            textAnchor="middle" opacity={0.25} fill="#3b82f6">📚</text>
        )
      })
    }
    if (config.bg_object === 'confetti') {
      const cols = ['#f43f5e','#f59e0b','#3b82f6','#10b981','#8b5cf6']
      const pts = [[0.15,0.1],[0.8,0.12],[0.9,0.6],[0.1,0.7],[0.45,0.85],[0.6,0.15]]
      pts.forEach(([x, y], i) => {
        items.push(
          <rect key={i} x={x*s-s*0.015} y={y*s-s*0.02} width={s*0.03} height={s*0.04}
            fill={cols[i % cols.length]} opacity={0.5} rx={1}
            transform={`rotate(${i*30}, ${x*s}, ${y*s})`} />
        )
      })
    }
    if (config.bg_object === 'clouds') {
      [[0.2,0.1],[0.7,0.08]].forEach(([x,y], i) => {
        const cx2 = x*s, cy = y*s, r = s*0.06
        items.push(
          <g key={i} opacity={0.25}>
            <circle cx={cx2} cy={cy} r={r} fill="#fff"/>
            <circle cx={cx2+r*0.8} cy={cy+r*0.2} r={r*0.8} fill="#fff"/>
            <circle cx={cx2-r*0.7} cy={cy+r*0.2} r={r*0.7} fill="#fff"/>
          </g>
        )
      })
    }
    return <>{items}</>
  }

  // Body / outfit
  const renderBody = () => {
    const bodyTop = headY + headR * 0.75
    const bodyW = s * 0.38
    const bodyH = s * 0.32
    const bodyX = cx - bodyW / 2

    switch (config.outfit_top) {
      case 'hoodie':
        return (
          <g>
            {/* hoodie body */}
            <path d={`M${bodyX} ${bodyTop + bodyH} Q${bodyX} ${bodyTop} ${cx} ${bodyTop - s*0.02} Q${bodyX + bodyW} ${bodyTop} ${bodyX + bodyW} ${bodyTop + bodyH} Z`}
              fill={config.outfit_color} />
            {/* hood */}
            <path d={`M${cx - headR*0.6} ${bodyTop} Q${cx - headR*0.8} ${bodyTop - s*0.06} ${cx} ${bodyTop - s*0.04} Q${cx + headR*0.8} ${bodyTop - s*0.06} ${cx + headR*0.6} ${bodyTop} Z`}
              fill={darken(config.outfit_color, 20)} />
            {/* pocket */}
            <rect x={cx - s*0.08} y={bodyTop + bodyH*0.5} width={s*0.16} height={s*0.1}
              rx={s*0.02} fill={darken(config.outfit_color, 15)} />
            {/* arms */}
            <ellipse cx={bodyX - s*0.04} cy={bodyTop + bodyH*0.4} rx={s*0.06} ry={s*0.14}
              fill={config.outfit_color} />
            <ellipse cx={bodyX + bodyW + s*0.04} cy={bodyTop + bodyH*0.4} rx={s*0.06} ry={s*0.14}
              fill={config.outfit_color} />
          </g>
        )
      case 'jacket':
        return (
          <g>
            <path d={`M${bodyX} ${bodyTop + bodyH} Q${bodyX} ${bodyTop} ${cx} ${bodyTop} Q${bodyX + bodyW} ${bodyTop} ${bodyX + bodyW} ${bodyTop + bodyH} Z`}
              fill={config.outfit_color} />
            {/* lapels */}
            <path d={`M${cx} ${bodyTop} L${cx - s*0.07} ${bodyTop + bodyH*0.4} L${cx} ${bodyTop + bodyH*0.15} Z`}
              fill={darken(config.outfit_color, 25)} />
            <path d={`M${cx} ${bodyTop} L${cx + s*0.07} ${bodyTop + bodyH*0.4} L${cx} ${bodyTop + bodyH*0.15} Z`}
              fill={darken(config.outfit_color, 25)} />
            {/* collar */}
            <rect x={cx - s*0.015} y={bodyTop} width={s*0.03} height={bodyH*0.6}
              fill={lighten(config.outfit_color, 30)} />
            {/* arms */}
            <ellipse cx={bodyX - s*0.04} cy={bodyTop + bodyH*0.4} rx={s*0.06} ry={s*0.14}
              fill={config.outfit_color} />
            <ellipse cx={bodyX + bodyW + s*0.04} cy={bodyTop + bodyH*0.4} rx={s*0.06} ry={s*0.14}
              fill={config.outfit_color} />
          </g>
        )
      case 'dress':
        return (
          <g>
            <path d={`M${cx - s*0.12} ${bodyTop} L${cx - s*0.22} ${bodyTop + bodyH} L${cx + s*0.22} ${bodyTop + bodyH} L${cx + s*0.12} ${bodyTop} Z`}
              fill={config.outfit_color} />
            {/* bow */}
            <path d={`M${cx - s*0.07} ${bodyTop + s*0.02} L${cx - s*0.02} ${bodyTop + s*0.05} L${cx - s*0.07} ${bodyTop + s*0.08} Z`}
              fill={darken(config.outfit_color, 20)} />
            <path d={`M${cx + s*0.07} ${bodyTop + s*0.02} L${cx + s*0.02} ${bodyTop + s*0.05} L${cx + s*0.07} ${bodyTop + s*0.08} Z`}
              fill={darken(config.outfit_color, 20)} />
          </g>
        )
      case 'uniform':
        return (
          <g>
            <path d={`M${bodyX} ${bodyTop + bodyH} Q${bodyX} ${bodyTop} ${cx} ${bodyTop} Q${bodyX + bodyW} ${bodyTop} ${bodyX + bodyW} ${bodyTop + bodyH} Z`}
              fill="#1e40af" />
            {/* white shirt under */}
            <path d={`M${cx - s*0.06} ${bodyTop} L${cx - s*0.04} ${bodyTop + bodyH*0.6} L${cx + s*0.04} ${bodyTop + bodyH*0.6} L${cx + s*0.06} ${bodyTop} Z`}
              fill="#fff" />
            {/* tie */}
            <path d={`M${cx - s*0.015} ${bodyTop + s*0.02} L${cx + s*0.015} ${bodyTop + s*0.02} L${cx + s*0.02} ${bodyTop + bodyH*0.5} L${cx} ${bodyTop + bodyH*0.58} L${cx - s*0.02} ${bodyTop + bodyH*0.5} Z`}
              fill="#ef4444" />
            {/* arms */}
            <ellipse cx={bodyX - s*0.04} cy={bodyTop + bodyH*0.4} rx={s*0.06} ry={s*0.14}
              fill="#1e40af" />
            <ellipse cx={bodyX + bodyW + s*0.04} cy={bodyTop + bodyH*0.4} rx={s*0.06} ry={s*0.14}
              fill="#1e40af" />
          </g>
        )
      case 'shirt':
        return (
          <g>
            <path d={`M${bodyX} ${bodyTop + bodyH} Q${bodyX} ${bodyTop} ${cx} ${bodyTop} Q${bodyX + bodyW} ${bodyTop} ${bodyX + bodyW} ${bodyTop + bodyH} Z`}
              fill={config.outfit_color} />
            {/* collar */}
            <path d={`M${cx - s*0.08} ${bodyTop} L${cx} ${bodyTop + s*0.07} L${cx + s*0.08} ${bodyTop} Z`}
              fill="#fff" opacity={0.5} />
            {/* buttons */}
            {[0.2, 0.4, 0.6].map((t, i) => (
              <circle key={i} cx={cx} cy={bodyTop + bodyH * t} r={s * 0.012}
                fill={darken(config.outfit_color, 30)} />
            ))}
            <ellipse cx={bodyX - s*0.04} cy={bodyTop + bodyH*0.4} rx={s*0.06} ry={s*0.14}
              fill={config.outfit_color} />
            <ellipse cx={bodyX + bodyW + s*0.04} cy={bodyTop + bodyH*0.4} rx={s*0.06} ry={s*0.14}
              fill={config.outfit_color} />
          </g>
        )
      default: // basic
        return (
          <g>
            <path d={`M${bodyX} ${bodyTop + bodyH} Q${bodyX} ${bodyTop} ${cx} ${bodyTop} Q${bodyX + bodyW} ${bodyTop} ${bodyX + bodyW} ${bodyTop + bodyH} Z`}
              fill={config.outfit_color} />
            {/* simple neckline */}
            <path d={`M${cx - s*0.06} ${bodyTop} Q${cx} ${bodyTop + s*0.05} ${cx + s*0.06} ${bodyTop}`}
              fill="none" stroke={darken(config.outfit_color, 20)} strokeWidth={s*0.008} />
            <ellipse cx={bodyX - s*0.04} cy={bodyTop + bodyH*0.4} rx={s*0.06} ry={s*0.14}
              fill={config.outfit_color} />
            <ellipse cx={bodyX + bodyW + s*0.04} cy={bodyTop + bodyH*0.4} rx={s*0.06} ry={s*0.14}
              fill={config.outfit_color} />
          </g>
        )
    }
  }

  // Neck
  const renderNeck = () => (
    <rect x={cx - s*0.05} y={headY + headR*0.85} width={s*0.1} height={s*0.08}
      fill={config.skin_color} />
  )

  // Head / face
  const renderFace = () => (
    <ellipse cx={cx} cy={headY} rx={faceRx} ry={faceRy}
      fill={config.skin_color}
      stroke={darken(config.skin_color, 15)} strokeWidth={s*0.005} />
  )

  // Hair
  const renderHair = () => {
    const hc = config.hair_color
    const baseY = headY - faceRy
    switch (config.hair_style) {
      case 'short':
        return (
          <g>
            <ellipse cx={cx} cy={baseY + s*0.02} rx={faceRx + s*0.015} ry={faceRy*0.55}
              fill={hc} />
            <rect x={cx - faceRx - s*0.01} y={headY - faceRy*0.3}
              width={s*0.04} height={faceRy*0.5} rx={s*0.01} fill={hc} />
            <rect x={cx + faceRx - s*0.03} y={headY - faceRy*0.3}
              width={s*0.04} height={faceRy*0.5} rx={s*0.01} fill={hc} />
          </g>
        )
      case 'long':
        return (
          <g>
            <ellipse cx={cx} cy={baseY + s*0.01} rx={faceRx + s*0.02} ry={faceRy*0.6}
              fill={hc} />
            {/* long sides */}
            <rect x={cx - faceRx - s*0.01} y={headY - faceRy*0.2}
              width={s*0.05} height={faceRy*1.8} rx={s*0.02} fill={hc} />
            <rect x={cx + faceRx - s*0.04} y={headY - faceRy*0.2}
              width={s*0.05} height={faceRy*1.8} rx={s*0.02} fill={hc} />
          </g>
        )
      case 'wavy':
        return (
          <g>
            <ellipse cx={cx} cy={baseY + s*0.01} rx={faceRx + s*0.02} ry={faceRy*0.55}
              fill={hc} />
            <path d={`M${cx - faceRx - s*0.01} ${headY - faceRy*0.1}
              Q${cx - faceRx - s*0.06} ${headY + faceRy*0.3}
              ${cx - faceRx - s*0.01} ${headY + faceRy*0.7}
              Q${cx - faceRx - s*0.06} ${headY + faceRy*1.1}
              ${cx - faceRx} ${headY + faceRy*1.4}`}
              fill="none" stroke={hc} strokeWidth={s*0.05} strokeLinecap="round" />
            <path d={`M${cx + faceRx + s*0.01} ${headY - faceRy*0.1}
              Q${cx + faceRx + s*0.06} ${headY + faceRy*0.3}
              ${cx + faceRx + s*0.01} ${headY + faceRy*0.7}
              Q${cx + faceRx + s*0.06} ${headY + faceRy*1.1}
              ${cx + faceRx} ${headY + faceRy*1.4}`}
              fill="none" stroke={hc} strokeWidth={s*0.05} strokeLinecap="round" />
          </g>
        )
      case 'bob':
        return (
          <g>
            <ellipse cx={cx} cy={baseY + s*0.01} rx={faceRx + s*0.02} ry={faceRy*0.55} fill={hc} />
            <rect x={cx - faceRx - s*0.01} y={headY - faceRy*0.2}
              width={s*0.05} height={faceRy*0.9} rx={s*0.01} fill={hc} />
            <rect x={cx + faceRx - s*0.04} y={headY - faceRy*0.2}
              width={s*0.05} height={faceRy*0.9} rx={s*0.01} fill={hc} />
            {/* bob bottom line */}
            <rect x={cx - faceRx - s*0.01} y={headY + faceRy*0.6}
              width={(faceRx + s*0.01)*2 + s*0.02} height={s*0.03} rx={s*0.015} fill={hc} />
          </g>
        )
      case 'spiky':
        return (
          <g>
            <ellipse cx={cx} cy={baseY + s*0.02} rx={faceRx + s*0.01} ry={faceRy*0.5} fill={hc} />
            {/* spikes */}
            {[-0.3, -0.15, 0, 0.15, 0.3].map((offset, i) => (
              <path key={i}
                d={`M${cx + offset*faceRx*2 - s*0.03} ${baseY + s*0.03}
                    L${cx + offset*faceRx*2} ${baseY - faceRy*0.4 - i%2*s*0.05}
                    L${cx + offset*faceRx*2 + s*0.03} ${baseY + s*0.03} Z`}
                fill={hc} />
            ))}
          </g>
        )
      case 'bun':
        return (
          <g>
            <ellipse cx={cx} cy={baseY + s*0.01} rx={faceRx + s*0.015} ry={faceRy*0.5} fill={hc} />
            {/* bun on top */}
            <circle cx={cx} cy={baseY - faceRy*0.3} r={faceRx*0.45} fill={hc} />
            <circle cx={cx} cy={baseY - faceRy*0.3} r={faceRx*0.2}
              fill={darken(hc, 20)} opacity={0.4} />
          </g>
        )
      default: // default
        return (
          <ellipse cx={cx} cy={baseY + s*0.015} rx={faceRx + s*0.015} ry={faceRy*0.55} fill={hc} />
        )
    }
  }

  // Eyes
  const renderEyes = () => {
    const eyeY = headY - faceRy * 0.08
    const eyeSpacing = faceRx * 0.52
    const eyeColor = '#1a1a2e'

    switch (config.eye_style) {
      case 'round':
        return (
          <g>
            {[-1, 1].map(side => (
              <g key={side}>
                <circle cx={cx + side * eyeSpacing} cy={eyeY} r={s * 0.038} fill="#fff"
                  stroke={eyeColor} strokeWidth={s*0.004} />
                <circle cx={cx + side * eyeSpacing} cy={eyeY} r={s * 0.022} fill={eyeColor} />
                <circle cx={cx + side * eyeSpacing + s*0.012} cy={eyeY - s*0.01} r={s*0.008} fill="#fff" />
              </g>
            ))}
          </g>
        )
      case 'sharp':
        return (
          <g>
            {[-1, 1].map(side => (
              <g key={side}>
                <path d={`M${cx + side*(eyeSpacing - s*0.04)} ${eyeY + s*0.02}
                  Q${cx + side*eyeSpacing} ${eyeY - s*0.03}
                  ${cx + side*(eyeSpacing + s*0.04)} ${eyeY + s*0.02} Z`}
                  fill={eyeColor} />
                <circle cx={cx + side * eyeSpacing + side*s*0.005} cy={eyeY + s*0.005}
                  r={s*0.012} fill="#fff" opacity={0.7} />
              </g>
            ))}
          </g>
        )
      case 'sleepy':
        return (
          <g>
            {[-1, 1].map(side => (
              <g key={side}>
                <path d={`M${cx + side*(eyeSpacing - s*0.04)} ${eyeY}
                  Q${cx + side*eyeSpacing} ${eyeY + s*0.025}
                  ${cx + side*(eyeSpacing + s*0.04)} ${eyeY} Z`}
                  fill={eyeColor} />
                {/* eyelid */}
                <path d={`M${cx + side*(eyeSpacing - s*0.04)} ${eyeY}
                  Q${cx + side*eyeSpacing} ${eyeY - s*0.015}
                  ${cx + side*(eyeSpacing + s*0.04)} ${eyeY}`}
                  fill="none" stroke={config.skin_color} strokeWidth={s*0.02} />
              </g>
            ))}
          </g>
        )
      case 'wink':
        return (
          <g>
            {/* normal left eye */}
            <circle cx={cx - eyeSpacing} cy={eyeY} r={s * 0.032} fill="#fff"
              stroke={eyeColor} strokeWidth={s*0.004} />
            <circle cx={cx - eyeSpacing} cy={eyeY} r={s * 0.018} fill={eyeColor} />
            <circle cx={cx - eyeSpacing + s*0.01} cy={eyeY - s*0.008} r={s*0.006} fill="#fff" />
            {/* wink right */}
            <path d={`M${cx + eyeSpacing - s*0.04} ${eyeY}
              Q${cx + eyeSpacing} ${eyeY + s*0.025}
              ${cx + eyeSpacing + s*0.04} ${eyeY}`}
              fill="none" stroke={eyeColor} strokeWidth={s*0.014} strokeLinecap="round" />
          </g>
        )
      default:
        return (
          <g>
            {[-1, 1].map(side => (
              <g key={side}>
                <ellipse cx={cx + side * eyeSpacing} cy={eyeY} rx={s * 0.035} ry={s * 0.028}
                  fill="#fff" stroke={eyeColor} strokeWidth={s*0.004} />
                <ellipse cx={cx + side * eyeSpacing} cy={eyeY} rx={s * 0.02} ry={s * 0.02}
                  fill={eyeColor} />
                <circle cx={cx + side * eyeSpacing + s*0.01} cy={eyeY - s*0.008} r={s*0.007} fill="#fff" />
              </g>
            ))}
          </g>
        )
    }
  }

  // Eyebrows
  const renderEyebrows = () => {
    const browY = headY - faceRy * 0.22
    const browSpacing = faceRx * 0.52
    const browColor = config.hair_color

    switch (config.eyebrow_style) {
      case 'thick':
        return (
          <g>
            {[-1, 1].map(side => (
              <path key={side}
                d={`M${cx + side*(browSpacing - s*0.05)} ${browY + s*0.005}
                  Q${cx + side*browSpacing} ${browY - s*0.01}
                  ${cx + side*(browSpacing + s*0.05)} ${browY + s*0.005}`}
                fill="none" stroke={browColor}
                strokeWidth={s*0.022} strokeLinecap="round" />
            ))}
          </g>
        )
      case 'thin':
        return (
          <g>
            {[-1, 1].map(side => (
              <path key={side}
                d={`M${cx + side*(browSpacing - s*0.05)} ${browY}
                  Q${cx + side*browSpacing} ${browY - s*0.01}
                  ${cx + side*(browSpacing + s*0.05)} ${browY}`}
                fill="none" stroke={browColor}
                strokeWidth={s*0.008} strokeLinecap="round" />
            ))}
          </g>
        )
      case 'arch':
        return (
          <g>
            {[-1, 1].map(side => (
              <path key={side}
                d={`M${cx + side*(browSpacing - s*0.04)} ${browY + s*0.01}
                  Q${cx + side*(browSpacing + s*0.01)} ${browY - s*0.025}
                  ${cx + side*(browSpacing + s*0.05)} ${browY}`}
                fill="none" stroke={browColor}
                strokeWidth={s*0.014} strokeLinecap="round" />
            ))}
          </g>
        )
      default:
        return (
          <g>
            {[-1, 1].map(side => (
              <path key={side}
                d={`M${cx + side*(browSpacing - s*0.05)} ${browY + s*0.005}
                  Q${cx + side*browSpacing} ${browY - s*0.008}
                  ${cx + side*(browSpacing + s*0.05)} ${browY + s*0.005}`}
                fill="none" stroke={browColor}
                strokeWidth={s*0.014} strokeLinecap="round" />
            ))}
          </g>
        )
    }
  }

  // Mouth
  const renderMouth = () => {
    const mouthY = headY + faceRy * 0.42
    const mouthColor = darken(config.skin_color, 30)
    switch (config.mouth_style) {
      case 'smile':
        return (
          <path d={`M${cx - s*0.07} ${mouthY - s*0.01}
            Q${cx} ${mouthY + s*0.04} ${cx + s*0.07} ${mouthY - s*0.01}`}
            fill="none" stroke={mouthColor} strokeWidth={s*0.018} strokeLinecap="round" />
        )
      case 'smirk':
        return (
          <path d={`M${cx - s*0.04} ${mouthY} Q${cx + s*0.01} ${mouthY + s*0.025} ${cx + s*0.08} ${mouthY - s*0.01}`}
            fill="none" stroke={mouthColor} strokeWidth={s*0.015} strokeLinecap="round" />
        )
      case 'open':
        return (
          <g>
            <ellipse cx={cx} cy={mouthY + s*0.01} rx={s*0.065} ry={s*0.03}
              fill={darken(config.skin_color, 45)} />
            <path d={`M${cx - s*0.065} ${mouthY + s*0.01} Q${cx} ${mouthY - s*0.01} ${cx + s*0.065} ${mouthY + s*0.01}`}
              fill="none" stroke={mouthColor} strokeWidth={s*0.014} strokeLinecap="round" />
          </g>
        )
      default:
        return (
          <path d={`M${cx - s*0.05} ${mouthY} Q${cx} ${mouthY + s*0.03} ${cx + s*0.05} ${mouthY}`}
            fill="none" stroke={mouthColor} strokeWidth={s*0.014} strokeLinecap="round" />
        )
    }
  }

  // Nose (simple)
  const renderNose = () => (
    <path d={`M${cx - s*0.015} ${headY + faceRy*0.18} Q${cx} ${headY + faceRy*0.28} ${cx + s*0.015} ${headY + faceRy*0.18}`}
      fill="none" stroke={darken(config.skin_color, 20)} strokeWidth={s*0.008} strokeLinecap="round" />
  )

  // Cheeks (blush)
  const renderCheeks = () => (
    <g opacity={0.35}>
      <ellipse cx={cx - faceRx*0.65} cy={headY + faceRy*0.2} rx={s*0.04} ry={s*0.025} fill="#ffb3ba" />
      <ellipse cx={cx + faceRx*0.65} cy={headY + faceRy*0.2} rx={s*0.04} ry={s*0.025} fill="#ffb3ba" />
    </g>
  )

  // Accessories
  const renderAccessory = () => {
    const ac = config.accessory_color
    const eyeY = headY - faceRy * 0.08
    const browY = headY - faceRy * 0.22
    const eyeSpacing = faceRx * 0.52

    switch (config.accessory) {
      case 'glasses':
        return (
          <g>
            {[-1, 1].map(side => (
              <rect key={side}
                x={cx + side * eyeSpacing - s*0.045} y={eyeY - s*0.03}
                width={s*0.09} height={s*0.06} rx={s*0.015}
                fill="none" stroke={ac} strokeWidth={s*0.008} />
            ))}
            <line x1={cx - eyeSpacing + s*0.045} y1={eyeY}
              x2={cx + eyeSpacing - s*0.045} y2={eyeY}
              stroke={ac} strokeWidth={s*0.007} />
            {/* temples */}
            <line x1={cx - eyeSpacing - s*0.045} y1={eyeY} x2={cx - faceRx - s*0.01} y2={eyeY}
              stroke={ac} strokeWidth={s*0.007} />
            <line x1={cx + eyeSpacing + s*0.045} y1={eyeY} x2={cx + faceRx + s*0.01} y2={eyeY}
              stroke={ac} strokeWidth={s*0.007} />
          </g>
        )
      case 'sunglasses':
        return (
          <g>
            {[-1, 1].map(side => (
              <rect key={side}
                x={cx + side * eyeSpacing - s*0.048} y={eyeY - s*0.025}
                width={s*0.096} height={s*0.05} rx={s*0.01}
                fill={ac} opacity={0.85} />
            ))}
            <line x1={cx - eyeSpacing + s*0.048} y1={eyeY}
              x2={cx + eyeSpacing - s*0.048} y2={eyeY}
              stroke={darken(ac, 20)} strokeWidth={s*0.007} />
            <line x1={cx - eyeSpacing - s*0.048} y1={eyeY} x2={cx - faceRx - s*0.01} y2={eyeY}
              stroke={darken(ac, 20)} strokeWidth={s*0.007} />
            <line x1={cx + eyeSpacing + s*0.048} y1={eyeY} x2={cx + faceRx + s*0.01} y2={eyeY}
              stroke={darken(ac, 20)} strokeWidth={s*0.007} />
          </g>
        )
      case 'hat':
        return (
          <g>
            {/* brim */}
            <ellipse cx={cx} cy={headY - faceRy + s*0.01}
              rx={faceRx + s*0.04} ry={s*0.025} fill={ac} />
            {/* top */}
            <rect x={cx - faceRx*0.75} y={headY - faceRy - s*0.14}
              width={faceRx*1.5} height={s*0.15} rx={s*0.02} fill={ac} />
            {/* band */}
            <rect x={cx - faceRx*0.75} y={headY - faceRy - s*0.02}
              width={faceRx*1.5} height={s*0.025} rx={0}
              fill={darken(ac, 25)} />
          </g>
        )
      case 'cap':
        return (
          <g>
            {/* cap body */}
            <path d={`M${cx - faceRx - s*0.01} ${headY - faceRy*0.2}
              Q${cx} ${headY - faceRy - s*0.12}
              ${cx + faceRx + s*0.01} ${headY - faceRy*0.2} Z`}
              fill={ac} />
            {/* brim */}
            <path d={`M${cx - faceRx - s*0.04} ${headY - faceRy*0.2}
              Q${cx - faceRx*0.3} ${headY - faceRy*0.1}
              ${cx + faceRx*0.5} ${headY - faceRy*0.18}`}
              fill={darken(ac, 15)} />
            {/* button on top */}
            <circle cx={cx} cy={headY - faceRy - s*0.11} r={s*0.015} fill={darken(ac, 20)} />
          </g>
        )
      case 'headband':
        return (
          <rect x={cx - faceRx - s*0.01} y={headY - faceRy*0.5 - s*0.02}
            width={(faceRx + s*0.01)*2} height={s*0.04} rx={s*0.02}
            fill={ac} />
        )
      case 'earring':
        return (
          <g>
            <circle cx={cx - faceRx - s*0.005} cy={headY + faceRy*0.3} r={s*0.018}
              fill={ac} stroke={darken(ac, 20)} strokeWidth={s*0.004} />
            <circle cx={cx + faceRx + s*0.005} cy={headY + faceRy*0.3} r={s*0.018}
              fill={ac} stroke={darken(ac, 20)} strokeWidth={s*0.004} />
          </g>
        )
      default:
        return null
    }
  }

  // Legs
  const renderLegs = () => {
    const bodyTop = headY + headR * 0.75
    const legTop = bodyTop + s * 0.32
    return (
      <g>
        <rect x={cx - s*0.12} y={legTop} width={s*0.1} height={s*0.12}
          rx={s*0.02} fill="#374151" />
        <rect x={cx + s*0.02} y={legTop} width={s*0.1} height={s*0.12}
          rx={s*0.02} fill="#374151" />
        {/* shoes */}
        <ellipse cx={cx - s*0.07} cy={legTop + s*0.13} rx={s*0.07} ry={s*0.025} fill="#111827" />
        <ellipse cx={cx + s*0.07} cy={legTop + s*0.13} rx={s*0.07} ry={s*0.025} fill="#111827" />
      </g>
    )
  }

  return (
    <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`}
      style={{ display: 'block', borderRadius: s * 0.08 }}>
      {renderBg()}
      {renderBody()}
      {renderLegs()}
      {renderNeck()}
      {renderHair()}
      {renderFace()}
      {renderCheeks()}
      {renderEyebrows()}
      {renderEyes()}
      {renderNose()}
      {renderMouth()}
      {renderAccessory()}
    </svg>
  )
}

// ── Color helpers ──────────────────────────
function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const n = parseInt(h.length === 3
    ? h.split('').map(c => c + c).join('') : h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, v))
    .toString(16).padStart(2, '0')).join('')
}
function darken(hex: string, amt: number): string {
  try {
    const [r, g, b] = hexToRgb(hex)
    return rgbToHex(r - amt, g - amt, b - amt)
  } catch { return hex }
}
function lighten(hex: string, amt: number): string {
  try {
    const [r, g, b] = hexToRgb(hex)
    return rgbToHex(r + amt, g + amt, b + amt)
  } catch { return hex }
}
