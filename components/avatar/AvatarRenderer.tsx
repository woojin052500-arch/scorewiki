'use client'
// AvatarRenderer — Semi-realistic Zepeto/anime style
// Layered gradients, hair highlights, eye makeup, lip gloss, skin shading

import React from 'react'

export interface AvatarConfig {
  bg_type: 'solid' | 'gradient'
  bg_value: string
  bg_object: 'none' | 'stars' | 'hearts' | 'books' | 'confetti' | 'clouds'
  skin_color: string
  face_shape: 'oval' | 'round' | 'heart'
  hair_style: 'long' | 'short' | 'wavy' | 'bob' | 'ponytail' | 'twintail' | 'bun'
  hair_color: string
  hair_highlight: string
  eye_style: 'default' | 'sharp' | 'soft' | 'cat'
  eye_color: string
  eyeshadow_color: string
  eyebrow_style: 'default' | 'thick' | 'thin' | 'arch'
  mouth_style: 'natural' | 'smile' | 'pout'
  lip_color: string
  outfit_top: 'basic' | 'tube' | 'off_shoulder' | 'hoodie' | 'uniform' | 'dress'
  outfit_color: string
  accessory: 'none' | 'glasses' | 'earring' | 'necklace' | 'headband' | 'beret'
  accessory_color: string
  blush_color: string
}

export const DEFAULT_AVATAR: AvatarConfig = {
  bg_type: 'gradient', bg_value: '#d4e8f0', bg_object: 'none',
  skin_color: '#F5D5C0',
  face_shape: 'oval',
  hair_style: 'long', hair_color: '#6B3A2A', hair_highlight: '#C8935A',
  eye_style: 'default', eye_color: '#3D2B1F', eyeshadow_color: '#C084A0',
  eyebrow_style: 'default',
  mouth_style: 'natural', lip_color: '#D4617A',
  outfit_top: 'off_shoulder', outfit_color: '#1a1a1a',
  accessory: 'necklace', accessory_color: '#C0C0C0',
  blush_color: '#F4A0B0',
}

interface Props {
  config: AvatarConfig
  size?: number
  showBg?: boolean
}

function hex(h: string) {
  const c = h.replace('#','')
  const f = c.length===3 ? c.split('').map(x=>x+x).join('') : c
  const n = parseInt(f,16)
  return { r:(n>>16)&255, g:(n>>8)&255, b:n&255 }
}
function dk(h: string, a: number) {
  try { const {r,g,b}=hex(h); const v=(x:number)=>Math.max(0,x-a).toString(16).padStart(2,'0'); return `#${v(r)}${v(g)}${v(b)}` } catch{return h}
}
function lt(h: string, a: number) {
  try { const {r,g,b}=hex(h); const v=(x:number)=>Math.min(255,x+a).toString(16).padStart(2,'0'); return `#${v(r)}${v(g)}${v(b)}` } catch{return h}
}
function rgba(h: string, a: number) {
  try { const {r,g,b}=hex(h); return `rgba(${r},${g},${b},${a})` } catch{return h}
}

export default function AvatarRenderer({ config, size=320, showBg=true }: Props) {
  const W = size, H = size
  const cx = W/2
  const uid = Math.random().toString(36).slice(2,7)

  // Layout — realistic proportions
  const faceW  = W * 0.52
  const faceH  = H * 0.60
  const faceCX = cx
  const faceCY = H * 0.40
  const jawY   = faceCY + faceH * 0.48

  // Eye positions
  const eyeY    = faceCY - faceH * 0.08
  const eyeGap  = faceW  * 0.28
  const eyeW    = faceW  * 0.22
  const eyeH    = faceH  * 0.10

  // Nose
  const noseY = faceCY + faceH * 0.18
  // Lips
  const lipY  = faceCY + faceH * 0.36
  // Brow
  const browY = eyeY - eyeH * 1.6

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}
      style={{ display:'block', borderRadius: W*0.08 }}>
      <defs>
        {/* BG */}
        <linearGradient id={`${uid}bg`} x1="0%" y1="0%" x2="60%" y2="100%">
          <stop offset="0%" stopColor={lt(config.bg_value, 35)}/>
          <stop offset="100%" stopColor={dk(config.bg_value, 10)}/>
        </linearGradient>
        {/* Skin */}
        <radialGradient id={`${uid}sk`} cx="42%" cy="36%" r="62%">
          <stop offset="0%" stopColor={lt(config.skin_color,22)}/>
          <stop offset="60%" stopColor={config.skin_color}/>
          <stop offset="100%" stopColor={dk(config.skin_color,18)}/>
        </radialGradient>
        {/* Skin shadow (sides of face) */}
        <radialGradient id={`${uid}sks`} cx="50%" cy="50%" r="50%">
          <stop offset="60%" stopColor="transparent"/>
          <stop offset="100%" stopColor={rgba(dk(config.skin_color,30),0.35)}/>
        </radialGradient>
        {/* Hair base */}
        <linearGradient id={`${uid}hr`} x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor={lt(config.hair_color,18)}/>
          <stop offset="40%" stopColor={config.hair_color}/>
          <stop offset="100%" stopColor={dk(config.hair_color,25)}/>
        </linearGradient>
        {/* Hair highlight */}
        <linearGradient id={`${uid}hh`} x1="0%" y1="0%" x2="80%" y2="50%">
          <stop offset="0%" stopColor={rgba(config.hair_highlight,0.85)}/>
          <stop offset="50%" stopColor={rgba(lt(config.hair_highlight,20),0.4)}/>
          <stop offset="100%" stopColor="transparent"/>
        </linearGradient>
        {/* Iris */}
        <radialGradient id={`${uid}ir`} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor={lt(config.eye_color,35)}/>
          <stop offset="45%" stopColor={config.eye_color}/>
          <stop offset="100%" stopColor={dk(config.eye_color,20)}/>
        </radialGradient>
        {/* Eye shadow */}
        <linearGradient id={`${uid}es`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={rgba(config.eyeshadow_color,0.7)}/>
          <stop offset="100%" stopColor="transparent"/>
        </linearGradient>
        {/* Lip */}
        <linearGradient id={`${uid}lp`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={lt(config.lip_color,15)}/>
          <stop offset="50%" stopColor={config.lip_color}/>
          <stop offset="100%" stopColor={dk(config.lip_color,20)}/>
        </linearGradient>
        {/* Lip gloss */}
        <linearGradient id={`${uid}lg`} x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor={rgba('#fff',0.55)}/>
          <stop offset="100%" stopColor="transparent"/>
        </linearGradient>
        {/* Body */}
        <linearGradient id={`${uid}bd`} x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor={lt(config.outfit_color,20)}/>
          <stop offset="100%" stopColor={dk(config.outfit_color,20)}/>
        </linearGradient>
        {/* Neck / chest skin */}
        <linearGradient id={`${uid}ns`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={config.skin_color}/>
          <stop offset="100%" stopColor={dk(config.skin_color,12)}/>
        </linearGradient>
        {/* Clip */}
        <clipPath id={`${uid}cl`}>
          <rect width={W} height={H} rx={W*0.08}/>
        </clipPath>
      </defs>

      <g clipPath={`url(#${uid}cl)`}>

        {/* ── BACKGROUND ── */}
        {showBg && (
          <rect width={W} height={H}
            fill={config.bg_type==='gradient' ? `url(#${uid}bg)` : config.bg_value}/>
        )}

        {/* BG Object */}
        {showBg && config.bg_object==='stars' && [
          [0.1,0.08],[0.88,0.06],[0.92,0.8],[0.05,0.85],[0.5,0.94]
        ].map(([x,y],i)=>(
          <text key={i} x={x*W} y={y*H} fontSize={W*0.05} textAnchor="middle"
            fill="#f8cc5a" opacity={0.4}>★</text>
        ))}
        {showBg && config.bg_object==='hearts' && [
          [0.08,0.1],[0.9,0.08],[0.92,0.82],[0.06,0.86],[0.5,0.95]
        ].map(([x,y],i)=>(
          <text key={i} x={x*W} y={y*H} fontSize={W*0.055} textAnchor="middle"
            fill="#f87171" opacity={0.35}>♥</text>
        ))}

        {/* ── SHOULDERS / BODY ── */}
        {(() => {
          const shoulderY = jawY + H*0.04
          const bodyBottom = H*0.98
          const sw = W*0.7  // shoulder width
          const neckW = W*0.14

          const neck = (
            <path d={`M${cx-neckW*0.5} ${jawY+H*0.01}
              L${cx-neckW*0.45} ${shoulderY+H*0.06}
              L${cx+neckW*0.45} ${shoulderY+H*0.06}
              L${cx+neckW*0.5} ${jawY+H*0.01} Z`}
              fill={`url(#${uid}ns)`}/>
          )

          switch(config.outfit_top) {
            case 'off_shoulder': return (
              <g>
                {/* Chest / décolletage skin */}
                <path d={`
                  M${cx-sw*0.5} ${shoulderY+H*0.04}
                  Q${cx-sw*0.42} ${shoulderY}
                  ${cx-neckW*0.7} ${shoulderY+H*0.06}
                  L${cx+neckW*0.7} ${shoulderY+H*0.06}
                  Q${cx+sw*0.42} ${shoulderY}
                  ${cx+sw*0.5} ${shoulderY+H*0.04}
                  L${cx+sw*0.52} ${bodyBottom}
                  L${cx-sw*0.52} ${bodyBottom} Z`}
                  fill={`url(#${uid}ns)`}/>
                {/* Collarbone subtle lines */}
                <path d={`M${cx-neckW*0.5} ${shoulderY+H*0.065}
                  Q${cx-sw*0.25} ${shoulderY+H*0.04}
                  ${cx-sw*0.48} ${shoulderY+H*0.055}`}
                  fill="none" stroke={rgba(dk(config.skin_color,25),0.3)}
                  strokeWidth={W*0.008} strokeLinecap="round"/>
                <path d={`M${cx+neckW*0.5} ${shoulderY+H*0.065}
                  Q${cx+sw*0.25} ${shoulderY+H*0.04}
                  ${cx+sw*0.48} ${shoulderY+H*0.055}`}
                  fill="none" stroke={rgba(dk(config.skin_color,25),0.3)}
                  strokeWidth={W*0.008} strokeLinecap="round"/>
                {/* Outfit — off-shoulder top */}
                <path d={`
                  M${cx-sw*0.52} ${shoulderY+H*0.18}
                  L${cx-sw*0.52} ${bodyBottom}
                  L${cx+sw*0.52} ${bodyBottom}
                  L${cx+sw*0.52} ${shoulderY+H*0.18}
                  Q${cx+sw*0.3} ${shoulderY+H*0.12}
                  ${cx+neckW*0.8} ${shoulderY+H*0.16}
                  Q${cx} ${shoulderY+H*0.17}
                  ${cx-neckW*0.8} ${shoulderY+H*0.16}
                  Q${cx-sw*0.3} ${shoulderY+H*0.12}
                  ${cx-sw*0.52} ${shoulderY+H*0.18} Z`}
                  fill={`url(#${uid}bd)`}/>
                {/* Ruched neckline detail */}
                <path d={`M${cx-neckW*0.8} ${shoulderY+H*0.16}
                  Q${cx} ${shoulderY+H*0.21}
                  ${cx+neckW*0.8} ${shoulderY+H*0.16}`}
                  fill="none" stroke={rgba('#fff',0.2)} strokeWidth={W*0.008}/>
                {/* Bow/tie detail */}
                <path d={`M${cx-W*0.04} ${shoulderY+H*0.2}
                  L${cx-W*0.01} ${shoulderY+H*0.23}
                  L${cx-W*0.04} ${shoulderY+H*0.26} Z`}
                  fill="white" opacity={0.7}/>
                <path d={`M${cx+W*0.04} ${shoulderY+H*0.2}
                  L${cx+W*0.01} ${shoulderY+H*0.23}
                  L${cx+W*0.04} ${shoulderY+H*0.26} Z`}
                  fill="white" opacity={0.7}/>
                {neck}
              </g>
            )
            case 'tube': return (
              <g>
                <path d={`M${cx-sw*0.46} ${shoulderY+H*0.1}
                  L${cx-sw*0.5} ${bodyBottom}
                  L${cx+sw*0.5} ${bodyBottom}
                  L${cx+sw*0.46} ${shoulderY+H*0.1}
                  Q${cx} ${shoulderY+H*0.07}
                  ${cx-sw*0.46} ${shoulderY+H*0.1} Z`}
                  fill={`url(#${uid}bd)`}/>
                {/* Skin above tube */}
                <path d={`M${cx-sw*0.5} ${shoulderY}
                  Q${cx-sw*0.4} ${shoulderY-H*0.02}
                  ${cx-neckW*0.6} ${shoulderY+H*0.08}
                  L${cx+neckW*0.6} ${shoulderY+H*0.08}
                  Q${cx+sw*0.4} ${shoulderY-H*0.02}
                  ${cx+sw*0.5} ${shoulderY} Z`}
                  fill={`url(#${uid}ns)`}/>
                {neck}
              </g>
            )
            case 'hoodie': return (
              <g>
                <path d={`M${cx-sw*0.55} ${shoulderY+H*0.02}
                  L${cx-sw*0.58} ${bodyBottom}
                  L${cx+sw*0.58} ${bodyBottom}
                  L${cx+sw*0.55} ${shoulderY+H*0.02}
                  Q${cx+sw*0.3} ${shoulderY-H*0.01}
                  ${cx+neckW*0.7} ${shoulderY+H*0.08}
                  Q${cx} ${shoulderY+H*0.1}
                  ${cx-neckW*0.7} ${shoulderY+H*0.08}
                  Q${cx-sw*0.3} ${shoulderY-H*0.01}
                  ${cx-sw*0.55} ${shoulderY+H*0.02} Z`}
                  fill={`url(#${uid}bd)`}/>
                <rect x={cx-W*0.1} y={shoulderY+H*0.45}
                  width={W*0.2} height={H*0.12} rx={W*0.025}
                  fill={dk(config.outfit_color,20)}/>
                {neck}
              </g>
            )
            case 'uniform': return (
              <g>
                <path d={`M${cx-sw*0.52} ${shoulderY}
                  L${cx-sw*0.52} ${bodyBottom}
                  L${cx+sw*0.52} ${bodyBottom}
                  L${cx+sw*0.52} ${shoulderY} Z`}
                  fill="#1e3a8a"/>
                {/* White shirt */}
                <path d={`M${cx-W*0.07} ${shoulderY+H*0.02}
                  L${cx-W*0.05} ${bodyBottom}
                  L${cx+W*0.05} ${bodyBottom}
                  L${cx+W*0.07} ${shoulderY+H*0.02} Z`}
                  fill="#f8fafc"/>
                {/* Ribbon */}
                <path d={`M${cx-W*0.05} ${shoulderY+H*0.05}
                  L${cx} ${shoulderY+H*0.1}
                  L${cx+W*0.05} ${shoulderY+H*0.05}
                  L${cx+W*0.02} ${shoulderY+H*0.18}
                  L${cx} ${shoulderY+H*0.2}
                  L${cx-W*0.02} ${shoulderY+H*0.18} Z`}
                  fill="#dc2626"/>
                {neck}
              </g>
            )
            default: return (
              <g>
                <path d={`M${cx-sw*0.52} ${shoulderY}
                  L${cx-sw*0.52} ${bodyBottom}
                  L${cx+sw*0.52} ${bodyBottom}
                  L${cx+sw*0.52} ${shoulderY}
                  Q${cx} ${shoulderY+H*0.04}
                  ${cx-sw*0.52} ${shoulderY} Z`}
                  fill={`url(#${uid}bd)`}/>
                {neck}
              </g>
            )
          }
        })()}

        {/* ── HAIR (back / behind face) ── */}
        {(() => {
          const hc = config.hair_color
          const hTop = faceCY - faceH*0.48
          const hSide = faceW*0.52 + W*0.02

          switch(config.hair_style) {
            case 'long': return (
              <g>
                {/* Main long hair left */}
                <path d={`M${cx-hSide*0.9} ${faceCY-faceH*0.35}
                  Q${cx-hSide*1.1} ${faceCY+faceH*0.2}
                  ${cx-hSide*0.95} ${faceCY+faceH*0.8}
                  Q${cx-hSide*0.85} ${H*0.92}
                  ${cx-hSide*0.5} ${H*0.98}
                  L${cx-hSide*0.55} ${faceCY+faceH*0.5}
                  Q${cx-hSide*0.6} ${faceCY}
                  ${cx-hSide*0.55} ${faceCY-faceH*0.2} Z`}
                  fill={`url(#${uid}hr)`}/>
                {/* Main long hair right */}
                <path d={`M${cx+hSide*0.9} ${faceCY-faceH*0.35}
                  Q${cx+hSide*1.1} ${faceCY+faceH*0.2}
                  ${cx+hSide*0.95} ${faceCY+faceH*0.8}
                  Q${cx+hSide*0.85} ${H*0.92}
                  ${cx+hSide*0.5} ${H*0.98}
                  L${cx+hSide*0.55} ${faceCY+faceH*0.5}
                  Q${cx+hSide*0.6} ${faceCY}
                  ${cx+hSide*0.55} ${faceCY-faceH*0.2} Z`}
                  fill={`url(#${uid}hr)`}/>
              </g>
            )
            case 'wavy': return (
              <g>
                <path d={`M${cx-hSide*0.9} ${faceCY-faceH*0.3}
                  Q${cx-hSide*1.15} ${faceCY+faceH*0.1}
                  ${cx-hSide*0.9} ${faceCY+faceH*0.5}
                  Q${cx-hSide*1.1} ${faceCY+faceH*0.9}
                  ${cx-hSide*0.6} ${H*0.96}
                  L${cx-hSide*0.55} ${faceCY+faceH*0.4}
                  Q${cx-hSide*0.7} ${faceCY-faceH*0.1}
                  ${cx-hSide*0.55} ${faceCY-faceH*0.25} Z`}
                  fill={`url(#${uid}hr)`}/>
                <path d={`M${cx+hSide*0.9} ${faceCY-faceH*0.3}
                  Q${cx+hSide*1.15} ${faceCY+faceH*0.1}
                  ${cx+hSide*0.9} ${faceCY+faceH*0.5}
                  Q${cx+hSide*1.1} ${faceCY+faceH*0.9}
                  ${cx+hSide*0.6} ${H*0.96}
                  L${cx+hSide*0.55} ${faceCY+faceH*0.4}
                  Q${cx+hSide*0.7} ${faceCY-faceH*0.1}
                  ${cx+hSide*0.55} ${faceCY-faceH*0.25} Z`}
                  fill={`url(#${uid}hr)`}/>
              </g>
            )
            case 'bob': return (
              <g>
                <path d={`M${cx-hSide*0.9} ${faceCY-faceH*0.3}
                  Q${cx-hSide*1.05} ${faceCY+faceH*0.1}
                  ${cx-hSide*0.95} ${faceCY+faceH*0.45}
                  L${cx-hSide*0.5} ${faceCY+faceH*0.5}
                  L${cx-hSide*0.52} ${faceCY-faceH*0.2} Z`}
                  fill={`url(#${uid}hr)`}/>
                <path d={`M${cx+hSide*0.9} ${faceCY-faceH*0.3}
                  Q${cx+hSide*1.05} ${faceCY+faceH*0.1}
                  ${cx+hSide*0.95} ${faceCY+faceH*0.45}
                  L${cx+hSide*0.5} ${faceCY+faceH*0.5}
                  L${cx+hSide*0.52} ${faceCY-faceH*0.2} Z`}
                  fill={`url(#${uid}hr)`}/>
              </g>
            )
            default: return (
              <g>
                <path d={`M${cx-hSide*0.88} ${faceCY-faceH*0.32}
                  Q${cx-hSide*1.08} ${faceCY+faceH*0.15}
                  ${cx-hSide*0.92} ${faceCY+faceH*0.75}
                  L${cx-hSide*0.55} ${faceCY+faceH*0.5}
                  Q${cx-hSide*0.58} ${faceCY}
                  ${cx-hSide*0.54} ${faceCY-faceH*0.22} Z`}
                  fill={`url(#${uid}hr)`}/>
                <path d={`M${cx+hSide*0.88} ${faceCY-faceH*0.32}
                  Q${cx+hSide*1.08} ${faceCY+faceH*0.15}
                  ${cx+hSide*0.92} ${faceCY+faceH*0.75}
                  L${cx+hSide*0.55} ${faceCY+faceH*0.5}
                  Q${cx+hSide*0.58} ${faceCY}
                  ${cx+hSide*0.54} ${faceCY-faceH*0.22} Z`}
                  fill={`url(#${uid}hr)`}/>
              </g>
            )
          }
        })()}

        {/* ── FACE ── */}
        {(() => {
          let facePath = ''
          if (config.face_shape === 'oval') {
            facePath = `M${faceCX} ${faceCY-faceH*0.5}
              C${faceCX+faceW*0.55} ${faceCY-faceH*0.5}
               ${faceCX+faceW*0.5} ${faceCY+faceH*0.45}
               ${faceCX} ${faceCY+faceH*0.52}
              C${faceCX-faceW*0.5} ${faceCY+faceH*0.45}
               ${faceCX-faceW*0.55} ${faceCY-faceH*0.5}
               ${faceCX} ${faceCY-faceH*0.5} Z`
          } else if (config.face_shape === 'heart') {
            facePath = `M${faceCX} ${faceCY+faceH*0.52}
              C${faceCX-faceW*0.55} ${faceCY+faceH*0.15}
               ${faceCX-faceW*0.58} ${faceCY-faceH*0.25}
               ${faceCX-faceW*0.3} ${faceCY-faceH*0.44}
              C${faceCX-faceW*0.05} ${faceCY-faceH*0.56}
               ${faceCX} ${faceCY-faceH*0.4}
               ${faceCX} ${faceCY-faceH*0.36}
              C${faceCX} ${faceCY-faceH*0.4}
               ${faceCX+faceW*0.05} ${faceCY-faceH*0.56}
               ${faceCX+faceW*0.3} ${faceCY-faceH*0.44}
              C${faceCX+faceW*0.58} ${faceCY-faceH*0.25}
               ${faceCX+faceW*0.55} ${faceCY+faceH*0.15}
               ${faceCX} ${faceCY+faceH*0.52} Z`
          } else {
            facePath = `M${faceCX} ${faceCY-faceH*0.5}
              C${faceCX+faceW*0.52} ${faceCY-faceH*0.5}
               ${faceCX+faceW*0.5} ${faceCY+faceH*0.3}
               ${faceCX+faceW*0.35} ${faceCY+faceH*0.5}
              C${faceCX+faceW*0.15} ${faceCY+faceH*0.58}
               ${faceCX-faceW*0.15} ${faceCY+faceH*0.58}
               ${faceCX-faceW*0.35} ${faceCY+faceH*0.5}
              C${faceCX-faceW*0.5} ${faceCY+faceH*0.3}
               ${faceCX-faceW*0.52} ${faceCY-faceH*0.5}
               ${faceCX} ${faceCY-faceH*0.5} Z`
          }
          return (
            <g>
              <path d={facePath} fill={`url(#${uid}sk)`}/>
              {/* Side shading */}
              <path d={facePath} fill={`url(#${uid}sks)`}/>
            </g>
          )
        })()}

        {/* ── HAIR (front / on face) ── */}
        {(() => {
          const hc = config.hair_color
          const hTop = faceCY - faceH*0.5
          const hSide = faceW*0.52

          const renderBangs = (style: string) => {
            switch(style) {
              case 'long': return (
                <g>
                  {/* Crown */}
                  <path d={`M${cx-hSide*0.95} ${faceCY-faceH*0.32}
                    Q${cx-hSide*0.8} ${hTop-H*0.16}
                    ${cx} ${hTop-H*0.18}
                    Q${cx+hSide*0.8} ${hTop-H*0.16}
                    ${cx+hSide*0.95} ${faceCY-faceH*0.32} Z`}
                    fill={`url(#${uid}hr)`}/>
                  {/* Parted bangs — left sweep */}
                  <path d={`M${cx-hSide*0.92} ${faceCY-faceH*0.28}
                    Q${cx-hSide*0.6} ${faceCY-faceH*0.52}
                    ${cx-W*0.04} ${faceCY-faceH*0.02}
                    Q${cx-W*0.08} ${faceCY-faceH*0.18}
                    ${cx-hSide*0.5} ${faceCY-faceH*0.42}
                    Q${cx-hSide*0.75} ${faceCY-faceH*0.52}
                    ${cx-hSide*0.92} ${faceCY-faceH*0.3} Z`}
                    fill={dk(hc,8)}/>
                  {/* Right fringe piece */}
                  <path d={`M${cx-W*0.04} ${faceCY-faceH*0.02}
                    Q${cx+W*0.1} ${faceCY-faceH*0.38}
                    ${cx+hSide*0.7} ${faceCY-faceH*0.45}
                    Q${cx+W*0.12} ${faceCY-faceH*0.3}
                    ${cx+W*0.04} ${faceCY-faceH*0.08}
                    Z`}
                    fill={dk(hc,5)}/>
                  {/* Highlight streak on crown */}
                  <path d={`M${cx-W*0.12} ${hTop-H*0.12}
                    Q${cx} ${hTop-H*0.2}
                    ${cx+W*0.08} ${hTop-H*0.1}`}
                    fill="none" stroke={rgba(config.hair_highlight,0.6)}
                    strokeWidth={W*0.025} strokeLinecap="round"/>
                  {/* Highlight streak 2 */}
                  <path d={`M${cx-W*0.05} ${hTop-H*0.08}
                    Q${cx+W*0.05} ${hTop-H*0.14}
                    ${cx+W*0.14} ${hTop-H*0.06}`}
                    fill="none" stroke={rgba(lt(config.hair_highlight,15),0.45)}
                    strokeWidth={W*0.015} strokeLinecap="round"/>
                  {/* Left side bang highlight */}
                  <path d={`M${cx-hSide*0.7} ${faceCY-faceH*0.48}
                    Q${cx-W*0.12} ${faceCY-faceH*0.3}
                    ${cx-W*0.06} ${faceCY-faceH*0.1}`}
                    fill="none" stroke={rgba(config.hair_highlight,0.5)}
                    strokeWidth={W*0.018} strokeLinecap="round"/>
                </g>
              )
              case 'short': return (
                <g>
                  <path d={`M${cx-hSide*0.95} ${faceCY-faceH*0.3}
                    Q${cx-hSide*0.85} ${hTop-H*0.12}
                    ${cx} ${hTop-H*0.14}
                    Q${cx+hSide*0.85} ${hTop-H*0.12}
                    ${cx+hSide*0.95} ${faceCY-faceH*0.3} Z`}
                    fill={`url(#${uid}hr)`}/>
                  {/* Bangs */}
                  <path d={`M${cx-hSide*0.9} ${faceCY-faceH*0.28}
                    Q${cx-hSide*0.6} ${faceCY-faceH*0.5}
                    ${cx} ${faceCY-faceH*0.12}
                    Q${cx+hSide*0.6} ${faceCY-faceH*0.5}
                    ${cx+hSide*0.9} ${faceCY-faceH*0.28} Z`}
                    fill={dk(hc,10)}/>
                  <path d={`M${cx-W*0.1} ${hTop-H*0.06}
                    Q${cx} ${hTop-H*0.16} ${cx+W*0.1} ${hTop-H*0.05}`}
                    fill="none" stroke={rgba(config.hair_highlight,0.55)}
                    strokeWidth={W*0.022} strokeLinecap="round"/>
                </g>
              )
              case 'wavy': return (
                <g>
                  <path d={`M${cx-hSide*0.95} ${faceCY-faceH*0.3}
                    Q${cx-hSide*0.75} ${hTop-H*0.16}
                    ${cx} ${hTop-H*0.18}
                    Q${cx+hSide*0.75} ${hTop-H*0.16}
                    ${cx+hSide*0.95} ${faceCY-faceH*0.3} Z`}
                    fill={`url(#${uid}hr)`}/>
                  <path d={`M${cx-hSide*0.9} ${faceCY-faceH*0.26}
                    Q${cx-hSide*0.5} ${faceCY-faceH*0.54}
                    ${cx-W*0.02} ${faceCY-faceH*0.08}
                    Q${cx+W*0.06} ${faceCY-faceH*0.38}
                    ${cx+hSide*0.9} ${faceCY-faceH*0.26} Z`}
                    fill={dk(hc,8)}/>
                  <path d={`M${cx-W*0.15} ${hTop-H*0.1}
                    Q${cx-W*0.04} ${hTop-H*0.2}
                    ${cx+W*0.1} ${hTop-H*0.08}`}
                    fill="none" stroke={rgba(config.hair_highlight,0.58)}
                    strokeWidth={W*0.026} strokeLinecap="round"/>
                </g>
              )
              case 'bob': return (
                <g>
                  <path d={`M${cx-hSide*0.95} ${faceCY-faceH*0.28}
                    Q${cx-hSide*0.8} ${hTop-H*0.1}
                    ${cx} ${hTop-H*0.12}
                    Q${cx+hSide*0.8} ${hTop-H*0.1}
                    ${cx+hSide*0.95} ${faceCY-faceH*0.28} Z`}
                    fill={`url(#${uid}hr)`}/>
                  <path d={`M${cx-hSide*0.92} ${faceCY-faceH*0.26}
                    Q${cx-hSide*0.55} ${faceCY-faceH*0.52}
                    ${cx} ${faceCY-faceH*0.14}
                    Q${cx+hSide*0.55} ${faceCY-faceH*0.52}
                    ${cx+hSide*0.92} ${faceCY-faceH*0.26} Z`}
                    fill={dk(hc,10)}/>
                  <path d={`M${cx-W*0.08} ${hTop-H*0.05}
                    Q${cx} ${hTop-H*0.14} ${cx+W*0.08} ${hTop-H*0.04}`}
                    fill="none" stroke={rgba(config.hair_highlight,0.55)}
                    strokeWidth={W*0.024} strokeLinecap="round"/>
                </g>
              )
              case 'bun': return (
                <g>
                  <path d={`M${cx-hSide*0.9} ${faceCY-faceH*0.3}
                    Q${cx-hSide*0.7} ${hTop}
                    ${cx} ${hTop+H*0.01}
                    Q${cx+hSide*0.7} ${hTop}
                    ${cx+hSide*0.9} ${faceCY-faceH*0.3} Z`}
                    fill={`url(#${uid}hr)`}/>
                  {/* Bun */}
                  <circle cx={cx} cy={hTop-H*0.12} r={faceW*0.22} fill={`url(#${uid}hr)`}/>
                  <circle cx={cx-W*0.04} cy={hTop-H*0.14} r={faceW*0.1}
                    fill={rgba(config.hair_highlight,0.4)}/>
                  {/* Hair tie */}
                  <ellipse cx={cx} cy={hTop-H*0.01} rx={faceW*0.12} ry={H*0.025}
                    fill={dk(hc,30)}/>
                  <path d={`M${cx-W*0.06} ${faceCY-faceH*0.2}
                    Q${cx-W*0.02} ${faceCY-faceH*0.48}
                    ${cx+W*0.04} ${faceCY-faceH*0.1}`}
                    fill="none" stroke={rgba(config.hair_highlight,0.5)}
                    strokeWidth={W*0.02} strokeLinecap="round"/>
                </g>
              )
              case 'ponytail': return (
                <g>
                  <path d={`M${cx-hSide*0.9} ${faceCY-faceH*0.3}
                    Q${cx-hSide*0.8} ${hTop-H*0.12}
                    ${cx} ${hTop-H*0.14}
                    Q${cx+hSide*0.8} ${hTop-H*0.12}
                    ${cx+hSide*0.9} ${faceCY-faceH*0.3} Z`}
                    fill={`url(#${uid}hr)`}/>
                  {/* Ponytail */}
                  <path d={`M${cx+hSide*0.5} ${hTop}
                    Q${cx+hSide*0.9} ${faceCY}
                    ${cx+hSide*0.7} ${faceCY+faceH*0.8}
                    Q${cx+hSide*0.6} ${H*0.9}
                    ${cx+hSide*0.45} ${H*0.96}
                    Q${cx+hSide*0.5} ${faceCY+faceH*0.5}
                    ${cx+hSide*0.55} ${hTop+H*0.02} Z`}
                    fill={`url(#${uid}hr)`}/>
                  {/* Highlight on ponytail */}
                  <path d={`M${cx+hSide*0.65} ${faceCY-faceH*0.1}
                    Q${cx+hSide*0.8} ${faceCY+faceH*0.4}
                    ${cx+hSide*0.6} ${faceCY+faceH*0.7}`}
                    fill="none" stroke={rgba(config.hair_highlight,0.5)}
                    strokeWidth={W*0.022} strokeLinecap="round"/>
                  {/* Bangs */}
                  <path d={`M${cx-hSide*0.88} ${faceCY-faceH*0.26}
                    Q${cx-hSide*0.55} ${faceCY-faceH*0.52}
                    ${cx} ${faceCY-faceH*0.12}
                    Q${cx+hSide*0.4} ${faceCY-faceH*0.48}
                    ${cx+hSide*0.82} ${faceCY-faceH*0.26} Z`}
                    fill={dk(hc,8)}/>
                  <path d={`M${cx-W*0.1} ${hTop-H*0.08}
                    Q${cx} ${hTop-H*0.16} ${cx+W*0.08} ${hTop-H*0.07}`}
                    fill="none" stroke={rgba(config.hair_highlight,0.55)}
                    strokeWidth={W*0.022} strokeLinecap="round"/>
                </g>
              )
              case 'twintail': return (
                <g>
                  <path d={`M${cx-hSide*0.9} ${faceCY-faceH*0.28}
                    Q${cx-hSide*0.8} ${hTop-H*0.1}
                    ${cx} ${hTop-H*0.12}
                    Q${cx+hSide*0.8} ${hTop-H*0.1}
                    ${cx+hSide*0.9} ${faceCY-faceH*0.28} Z`}
                    fill={`url(#${uid}hr)`}/>
                  {/* Left tail */}
                  <path d={`M${cx-hSide*0.85} ${faceCY-faceH*0.1}
                    Q${cx-hSide*1.15} ${faceCY+faceH*0.3}
                    ${cx-hSide*0.95} ${faceCY+faceH*0.9}
                    Q${cx-hSide*0.82} ${faceCY+faceH*1.1}
                    ${cx-hSide*0.65} ${H*0.96}
                    Q${cx-hSide*0.68} ${faceCY+faceH*0.7}
                    ${cx-hSide*0.72} ${faceCY+faceH*0.1}
                    Q${cx-hSide*0.78} ${faceCY-faceH*0.08}
                    ${cx-hSide*0.85} ${faceCY-faceH*0.1} Z`}
                    fill={`url(#${uid}hr)`}/>
                  {/* Right tail */}
                  <path d={`M${cx+hSide*0.85} ${faceCY-faceH*0.1}
                    Q${cx+hSide*1.15} ${faceCY+faceH*0.3}
                    ${cx+hSide*0.95} ${faceCY+faceH*0.9}
                    Q${cx+hSide*0.82} ${faceCY+faceH*1.1}
                    ${cx+hSide*0.65} ${H*0.96}
                    Q${cx+hSide*0.68} ${faceCY+faceH*0.7}
                    ${cx+hSide*0.72} ${faceCY+faceH*0.1}
                    Q${cx+hSide*0.78} ${faceCY-faceH*0.08}
                    ${cx+hSide*0.85} ${faceCY-faceH*0.1} Z`}
                    fill={`url(#${uid}hr)`}/>
                  {/* Bangs */}
                  <path d={`M${cx-hSide*0.88} ${faceCY-faceH*0.24}
                    Q${cx-hSide*0.55} ${faceCY-faceH*0.52}
                    ${cx} ${faceCY-faceH*0.14}
                    Q${cx+hSide*0.55} ${faceCY-faceH*0.52}
                    ${cx+hSide*0.88} ${faceCY-faceH*0.24} Z`}
                    fill={dk(hc,8)}/>
                  <path d={`M${cx-W*0.1} ${hTop-H*0.06}
                    Q${cx} ${hTop-H*0.14} ${cx+W*0.08} ${hTop-H*0.05}`}
                    fill="none" stroke={rgba(config.hair_highlight,0.55)}
                    strokeWidth={W*0.022} strokeLinecap="round"/>
                </g>
              )
              default: return null
            }
          }
          return renderBangs(config.hair_style)
        })()}

        {/* ── BLUSH ── */}
        <ellipse cx={cx-faceW*0.38} cy={faceCY+faceH*0.12}
          rx={faceW*0.16} ry={faceH*0.08}
          fill={rgba(config.blush_color,0.38)}/>
        <ellipse cx={cx+faceW*0.38} cy={faceCY+faceH*0.12}
          rx={faceW*0.16} ry={faceH*0.08}
          fill={rgba(config.blush_color,0.38)}/>

        {/* ── EYEBROWS ── */}
        {[-1,1].map(side=>{
          const ex = cx + side*eyeGap
          const bw = eyeW*0.95
          const bcol = config.hair_color === '#e8e8e8' ? '#888' : dk(config.hair_color, 5)
          switch(config.eyebrow_style) {
            case 'thick': return (
              <path key={side}
                d={side===-1
                  ? `M${ex-bw} ${browY+4} Q${ex-bw*0.1} ${browY-eyeH*1.1} ${ex+bw*0.6} ${browY+3}`
                  : `M${ex-bw*0.6} ${browY+3} Q${ex+bw*0.1} ${browY-eyeH*1.1} ${ex+bw} ${browY+4}`}
                fill="none" stroke={bcol}
                strokeWidth={W*0.032} strokeLinecap="round"/>
            )
            case 'thin': return (
              <path key={side}
                d={side===-1
                  ? `M${ex-bw} ${browY+2} Q${ex-bw*0.1} ${browY-eyeH*0.7} ${ex+bw*0.6} ${browY+1}`
                  : `M${ex-bw*0.6} ${browY+1} Q${ex+bw*0.1} ${browY-eyeH*0.7} ${ex+bw} ${browY+2}`}
                fill="none" stroke={bcol}
                strokeWidth={W*0.012} strokeLinecap="round"/>
            )
            case 'arch': return (
              <path key={side}
                d={side===-1
                  ? `M${ex-bw} ${browY+5} Q${ex-bw*0.3} ${browY-eyeH*1.4} ${ex+bw*0.6} ${browY+4}`
                  : `M${ex-bw*0.6} ${browY+4} Q${ex+bw*0.3} ${browY-eyeH*1.4} ${ex+bw} ${browY+5}`}
                fill="none" stroke={bcol}
                strokeWidth={W*0.022} strokeLinecap="round"/>
            )
            default: return (
              <path key={side}
                d={side===-1
                  ? `M${ex-bw} ${browY+3} Q${ex-bw*0.1} ${browY-eyeH*0.9} ${ex+bw*0.6} ${browY+2}`
                  : `M${ex-bw*0.6} ${browY+2} Q${ex+bw*0.1} ${browY-eyeH*0.9} ${ex+bw} ${browY+3}`}
                fill="none" stroke={bcol}
                strokeWidth={W*0.022} strokeLinecap="round"/>
            )
          }
        })}

        {/* ── EYES ── */}
        {[-1,1].map(side=>{
          const ex = cx + side*eyeGap
          const sw2 = eyeW
          const sh  = eyeH

          const esY = browY + eyeH*0.5
          const esH = eyeY - esY + sh*0.6

          return (
            <g key={side}>
              {/* Eye shadow */}
              <ellipse cx={ex} cy={esY+esH*0.5} rx={sw2*1.1} ry={esH*0.65}
                fill={rgba(config.eyeshadow_color, 0.32)}/>

              {/* White sclera */}
              <path d={config.eye_style==='cat'
                ? `M${ex-sw2} ${eyeY+sh*0.15} Q${ex-sw2*0.3} ${eyeY-sh*1.1} ${ex} ${eyeY-sh*0.2}
                   Q${ex+sw2*0.3} ${eyeY-sh*1.1} ${ex+sw2} ${eyeY-sh*0.1}
                   Q${ex} ${eyeY+sh*0.8} ${ex-sw2} ${eyeY+sh*0.15} Z`
                : `M${ex-sw2} ${eyeY+sh*0.1}
                   Q${ex-sw2*0.5} ${eyeY-sh*1.05}
                   ${ex} ${eyeY-sh*0.25}
                   Q${ex+sw2*0.5} ${eyeY-sh*1.05}
                   ${ex+sw2} ${eyeY+sh*0.1}
                   Q${ex} ${eyeY+sh*0.75}
                   ${ex-sw2} ${eyeY+sh*0.1} Z`}
                fill="#fff"/>

              {/* Iris */}
              <ellipse cx={ex} cy={eyeY+sh*0.06} rx={sw2*0.6} ry={sh*0.72}
                fill={`url(#${uid}ir)`}/>
              {/* Pupil */}
              <ellipse cx={ex} cy={eyeY+sh*0.1} rx={sw2*0.3} ry={sh*0.38}
                fill="#0a0410"/>
              {/* Iris ring */}
              <ellipse cx={ex} cy={eyeY+sh*0.06} rx={sw2*0.6} ry={sh*0.72}
                fill="none" stroke={rgba(dk(config.eye_color,30),0.5)} strokeWidth={W*0.004}/>

              {/* Big sparkle */}
              <ellipse cx={ex+sw2*0.18} cy={eyeY-sh*0.28}
                rx={sw2*0.22} ry={sh*0.24} fill="white" opacity={0.95}/>
              {/* Small sparkle */}
              <circle cx={ex-sw2*0.22} cy={eyeY+sh*0.05}
                r={sw2*0.1} fill="white" opacity={0.75}/>
              {/* Micro sparkle */}
              <circle cx={ex+sw2*0.35} cy={eyeY+sh*0.22}
                r={sw2*0.05} fill="white" opacity={0.6}/>

              {/* Upper eyelid dark line */}
              <path d={config.eye_style==='cat'
                ? `M${ex-sw2} ${eyeY+sh*0.15}
                   Q${ex-sw2*0.3} ${eyeY-sh*1.15}
                   ${ex} ${eyeY-sh*0.2}
                   Q${ex+sw2*0.3} ${eyeY-sh*1.15}
                   ${ex+sw2} ${eyeY-sh*0.1}
                   L${ex+sw2*1.15} ${eyeY-sh*0.3}`
                : `M${ex-sw2} ${eyeY+sh*0.1}
                   Q${ex-sw2*0.4} ${eyeY-sh*1.1}
                   ${ex} ${eyeY-sh*0.25}
                   Q${ex+sw2*0.4} ${eyeY-sh*1.1}
                   ${ex+sw2} ${eyeY+sh*0.1}`}
                fill="none" stroke="#1a0a1a" strokeWidth={W*0.018} strokeLinecap="round"/>

              {/* Lash flicks */}
              {[-0.7,-0.3,0.1,0.5,0.85].map((t,i)=>{
                const lx = ex + t*sw2
                const ly = eyeY - sh*(0.85+Math.abs(t-0.1)*0.3)
                const angle = (t-0.1)*0.6
                return (
                  <line key={i}
                    x1={lx} y1={ly}
                    x2={lx+Math.sin(angle)*W*0.018}
                    y2={ly-Math.cos(angle)*H*0.025}
                    stroke="#1a0a1a" strokeWidth={W*0.008} strokeLinecap="round"/>
                )
              })}

              {/* Lower lash line (subtle) */}
              <path d={`M${ex-sw2*0.85} ${eyeY+sh*0.55}
                Q${ex} ${eyeY+sh*0.85} ${ex+sw2*0.85} ${eyeY+sh*0.55}`}
                fill="none" stroke={rgba('#2a1a1a',0.35)} strokeWidth={W*0.006}/>

              {/* Inner corner highlight */}
              <ellipse cx={ex-sw2*0.72} cy={eyeY+sh*0.15}
                rx={sw2*0.08} ry={sh*0.12} fill="white" opacity={0.55}/>
            </g>
          )
        })}

        {/* ── NOSE ── */}
        {(() => {
          const noseX = cx
          const noseW = faceW*0.12
          return (
            <g>
              <path d={`M${noseX-noseW*0.5} ${faceCY-faceH*0.05}
                Q${noseX-noseW*0.6} ${noseY}
                ${noseX-noseW*0.45} ${noseY+H*0.01}`}
                fill="none" stroke={rgba(dk(config.skin_color,22),0.28)}
                strokeWidth={W*0.007} strokeLinecap="round"/>
              <path d={`M${noseX+noseW*0.5} ${faceCY-faceH*0.05}
                Q${noseX+noseW*0.6} ${noseY}
                ${noseX+noseW*0.45} ${noseY+H*0.01}`}
                fill="none" stroke={rgba(dk(config.skin_color,22),0.28)}
                strokeWidth={W*0.007} strokeLinecap="round"/>
              {/* Nose tip highlight */}
              <ellipse cx={noseX} cy={noseY+H*0.015}
                rx={noseW*0.4} ry={H*0.012}
                fill={rgba(lt(config.skin_color,25),0.55)}/>
              {/* Nostrils */}
              <ellipse cx={noseX-noseW*0.38} cy={noseY+H*0.008}
                rx={noseW*0.18} ry={H*0.01}
                fill={rgba(dk(config.skin_color,35),0.55)}/>
              <ellipse cx={noseX+noseW*0.38} cy={noseY+H*0.008}
                rx={noseW*0.18} ry={H*0.01}
                fill={rgba(dk(config.skin_color,35),0.55)}/>
            </g>
          )
        })()}

        {/* ── LIPS ── */}
        {(() => {
          const lw = faceW*0.26
          const lh = faceH*0.065
          switch(config.mouth_style) {
            case 'smile': return (
              <g>
                {/* Upper lip */}
                <path d={`M${cx-lw} ${lipY}
                  Q${cx-lw*0.55} ${lipY-lh*0.8}
                  ${cx-lw*0.15} ${lipY-lh*0.5}
                  Q${cx} ${lipY-lh*0.9}
                  ${cx+lw*0.15} ${lipY-lh*0.5}
                  Q${cx+lw*0.55} ${lipY-lh*0.8}
                  ${cx+lw} ${lipY}
                  Q${cx+lw*0.5} ${lipY+lh*0.3}
                  ${cx} ${lipY+lh*0.35}
                  Q${cx-lw*0.5} ${lipY+lh*0.3} ${cx-lw} ${lipY} Z`}
                  fill={`url(#${uid}lp)`}/>
                {/* Lower lip */}
                <path d={`M${cx-lw} ${lipY}
                  Q${cx-lw*0.3} ${lipY+lh*1.5}
                  ${cx} ${lipY+lh*1.6}
                  Q${cx+lw*0.3} ${lipY+lh*1.5}
                  ${cx+lw} ${lipY} Z`}
                  fill={config.lip_color}/>
                {/* Smile line */}
                <path d={`M${cx-lw*0.95} ${lipY+lh*0.1}
                  Q${cx} ${lipY+lh*1.0} ${cx+lw*0.95} ${lipY+lh*0.1}`}
                  fill="none" stroke={rgba(dk(config.lip_color,30),0.6)}
                  strokeWidth={W*0.006}/>
                {/* Gloss */}
                <ellipse cx={cx-lw*0.2} cy={lipY+lh*1.25}
                  rx={lw*0.3} ry={lh*0.22} fill={rgba('#fff',0.5)}/>
              </g>
            )
            case 'pout': return (
              <g>
                <path d={`M${cx-lw*0.95} ${lipY+lh*0.1}
                  Q${cx-lw*0.5} ${lipY-lh*0.6}
                  ${cx-lw*0.12} ${lipY-lh*0.35}
                  Q${cx} ${lipY-lh*0.75}
                  ${cx+lw*0.12} ${lipY-lh*0.35}
                  Q${cx+lw*0.5} ${lipY-lh*0.6}
                  ${cx+lw*0.95} ${lipY+lh*0.1}
                  Q${cx+lw*0.4} ${lipY+lh*0.45}
                  ${cx} ${lipY+lh*0.5}
                  Q${cx-lw*0.4} ${lipY+lh*0.45}
                  ${cx-lw*0.95} ${lipY+lh*0.1} Z`}
                  fill={`url(#${uid}lp)`}/>
                <path d={`M${cx-lw*0.95} ${lipY+lh*0.1}
                  Q${cx-lw*0.4} ${lipY+lh*1.7}
                  ${cx} ${lipY+lh*1.85}
                  Q${cx+lw*0.4} ${lipY+lh*1.7}
                  ${cx+lw*0.95} ${lipY+lh*0.1} Z`}
                  fill={lt(config.lip_color,8)}/>
                <ellipse cx={cx} cy={lipY+lh*1.35}
                  rx={lw*0.35} ry={lh*0.2} fill={rgba('#fff',0.52)}/>
              </g>
            )
            default: return (
              <g>
                {/* Upper lip */}
                <path d={`M${cx-lw} ${lipY}
                  Q${cx-lw*0.5} ${lipY-lh*0.7}
                  ${cx-lw*0.12} ${lipY-lh*0.4}
                  Q${cx} ${lipY-lh*0.8}
                  ${cx+lw*0.12} ${lipY-lh*0.4}
                  Q${cx+lw*0.5} ${lipY-lh*0.7}
                  ${cx+lw} ${lipY}
                  Q${cx} ${lipY+lh*0.4} ${cx-lw} ${lipY} Z`}
                  fill={`url(#${uid}lp)`}/>
                {/* Lower lip */}
                <path d={`M${cx-lw} ${lipY}
                  Q${cx-lw*0.35} ${lipY+lh*1.55}
                  ${cx} ${lipY+lh*1.65}
                  Q${cx+lw*0.35} ${lipY+lh*1.55}
                  ${cx+lw} ${lipY} Z`}
                  fill={lt(config.lip_color,5)}/>
                {/* Cupid line */}
                <path d={`M${cx-lw*0.95} ${lipY+lh*0.05}
                  L${cx+lw*0.95} ${lipY+lh*0.05}`}
                  fill="none" stroke={rgba(dk(config.lip_color,25),0.45)}
                  strokeWidth={W*0.005}/>
                {/* Gloss highlight */}
                <ellipse cx={cx-lw*0.18} cy={lipY+lh*1.2}
                  rx={lw*0.28} ry={lh*0.18} fill={rgba('#fff',0.52)}/>
                <ellipse cx={cx+lw*0.25} cy={lipY+lh*1.35}
                  rx={lw*0.12} ry={lh*0.1} fill={rgba('#fff',0.35)}/>
              </g>
            )
          }
        })()}

        {/* ── ACCESSORIES ── */}
        {(() => {
          const ac = config.accessory_color
          switch(config.accessory) {
            case 'glasses': return (
              <g>
                {[-1,1].map(side=>{
                  const ex2 = cx + side*eyeGap
                  return (
                    <rect key={side}
                      x={ex2-eyeW*1.1} y={eyeY-eyeH*1.08}
                      width={eyeW*2.2} height={eyeH*2.18} rx={eyeW*0.35}
                      fill="none" stroke={ac} strokeWidth={W*0.012}/>
                  )
                })}
                <line x1={cx-eyeGap+eyeW*1.1} y1={eyeY}
                  x2={cx+eyeGap-eyeW*1.1} y2={eyeY}
                  stroke={ac} strokeWidth={W*0.01}/>
                <line x1={cx-eyeGap-eyeW*1.1} y1={eyeY}
                  x2={cx-faceW*0.54} y2={eyeY}
                  stroke={ac} strokeWidth={W*0.01}/>
                <line x1={cx+eyeGap+eyeW*1.1} y1={eyeY}
                  x2={cx+faceW*0.54} y2={eyeY}
                  stroke={ac} strokeWidth={W*0.01}/>
              </g>
            )
            case 'earring': return (
              <g>
                {[-1,1].map(side=>(
                  <g key={side}>
                    <circle cx={cx+side*(faceW*0.52)} cy={faceCY+faceH*0.2}
                      r={W*0.022} fill={ac}
                      stroke={dk(ac,20)} strokeWidth={W*0.005}/>
                    <line x1={cx+side*(faceW*0.52)} y1={faceCY+faceH*0.2+W*0.022}
                      x2={cx+side*(faceW*0.52)} y2={faceCY+faceH*0.2+W*0.06}
                      stroke={ac} strokeWidth={W*0.006}/>
                    <circle cx={cx+side*(faceW*0.52)} cy={faceCY+faceH*0.2+W*0.07}
                      r={W*0.016} fill={lt(ac,20)}/>
                  </g>
                ))}
              </g>
            )
            case 'necklace': return (
              <g>
                {/* Chain */}
                <path d={`M${cx-faceW*0.18} ${jawY+H*0.1}
                  Q${cx} ${jawY+H*0.16} ${cx+faceW*0.18} ${jawY+H*0.1}`}
                  fill="none" stroke={ac}
                  strokeWidth={W*0.006} strokeDasharray={`${W*0.018} ${W*0.01}`}/>
                {/* Pendant */}
                <path d={`M${cx-W*0.018} ${jawY+H*0.16}
                  L${cx} ${jawY+H*0.25}
                  L${cx+W*0.018} ${jawY+H*0.16} Z`}
                  fill={ac}/>
                <line x1={cx} y1={jawY+H*0.15} x2={cx} y2={jawY+H*0.16}
                  stroke={ac} strokeWidth={W*0.01}/>
              </g>
            )
            case 'headband': return (
              <g>
                <path d={`M${cx-faceW*0.52} ${faceCY-faceH*0.32}
                  Q${cx} ${faceCY-faceH*0.62}
                  ${cx+faceW*0.52} ${faceCY-faceH*0.32}`}
                  fill="none" stroke={ac}
                  strokeWidth={W*0.05} strokeLinecap="round"/>
              </g>
            )
            case 'beret': return (
              <g>
                <ellipse cx={cx+faceW*0.15} cy={faceCY-faceH*0.46}
                  rx={faceW*0.42} ry={faceH*0.2}
                  fill={ac}/>
                <ellipse cx={cx+faceW*0.28} cy={faceCY-faceH*0.52}
                  rx={faceW*0.1} ry={faceH*0.04}
                  fill={rgba('#fff',0.3)}/>
                {/* Hat rim */}
                <ellipse cx={cx} cy={faceCY-faceH*0.42}
                  rx={faceW*0.52} ry={faceH*0.06}
                  fill={dk(ac,18)}/>
              </g>
            )
            default: return null
          }
        })()}

      </g>
    </svg>
  )
}
