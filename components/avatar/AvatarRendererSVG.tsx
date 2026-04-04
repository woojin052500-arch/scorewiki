'use client'
// AvatarRendererSVG.tsx — 미니 아이콘용 SVG 렌더러 (기존 AvatarRenderer.tsx 내용)
// size < 100px 일 때 AvatarRenderer.tsx에서 자동으로 이 컴포넌트를 사용

import React from 'react'
import { AvatarConfig } from './AvatarConfig'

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

export default function AvatarRendererSVG({ config, size=320, showBg=true }: Props) {
  const W = size, H = size
  const cx = W/2
  const uid = Math.random().toString(36).slice(2,7)

  const faceW  = W * 0.52
  const faceH  = H * 0.60
  const faceCX = cx
  const faceCY = H * 0.40
  const jawY   = faceCY + faceH * 0.48

  const eyeY    = faceCY - faceH * 0.08
  const eyeGap  = faceW  * 0.28
  const eyeW    = faceW  * 0.22
  const eyeH    = faceH  * 0.10

  const noseY = faceCY + faceH * 0.18
  const lipY  = faceCY + faceH * 0.36
  const browY = eyeY - eyeH * 1.6

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}
      style={{ display:'block', borderRadius: W*0.08 }}>
      <defs>
        <linearGradient id={`${uid}bg`} x1="0%" y1="0%" x2="60%" y2="100%">
          <stop offset="0%" stopColor={lt(config.bg_value, 35)}/>
          <stop offset="100%" stopColor={dk(config.bg_value, 10)}/>
        </linearGradient>
        <radialGradient id={`${uid}sk`} cx="42%" cy="36%" r="62%">
          <stop offset="0%" stopColor={lt(config.skin_color,22)}/>
          <stop offset="60%" stopColor={config.skin_color}/>
          <stop offset="100%" stopColor={dk(config.skin_color,18)}/>
        </radialGradient>
        <radialGradient id={`${uid}sks`} cx="50%" cy="50%" r="50%">
          <stop offset="60%" stopColor="transparent"/>
          <stop offset="100%" stopColor={rgba(dk(config.skin_color,30),0.35)}/>
        </radialGradient>
        <linearGradient id={`${uid}hr`} x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor={lt(config.hair_color,18)}/>
          <stop offset="40%" stopColor={config.hair_color}/>
          <stop offset="100%" stopColor={dk(config.hair_color,25)}/>
        </linearGradient>
        <radialGradient id={`${uid}ir`} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor={lt(config.eye_color,35)}/>
          <stop offset="45%" stopColor={config.eye_color}/>
          <stop offset="100%" stopColor={dk(config.eye_color,20)}/>
        </radialGradient>
        <linearGradient id={`${uid}es`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={rgba(config.eyeshadow_color,0.7)}/>
          <stop offset="100%" stopColor="transparent"/>
        </linearGradient>
        <linearGradient id={`${uid}lp`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={lt(config.lip_color,15)}/>
          <stop offset="50%" stopColor={config.lip_color}/>
          <stop offset="100%" stopColor={dk(config.lip_color,20)}/>
        </linearGradient>
        <linearGradient id={`${uid}bd`} x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stopColor={lt(config.outfit_color,20)}/>
          <stop offset="100%" stopColor={dk(config.outfit_color,20)}/>
        </linearGradient>
        <linearGradient id={`${uid}ns`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={config.skin_color}/>
          <stop offset="100%" stopColor={dk(config.skin_color,12)}/>
        </linearGradient>
        <clipPath id={`${uid}cl`}>
          <rect width={W} height={H} rx={W*0.08}/>
        </clipPath>
      </defs>

      <g clipPath={`url(#${uid}cl)`}>
        {showBg && (
          <rect width={W} height={H}
            fill={config.bg_type==='gradient' ? `url(#${uid}bg)` : config.bg_value}/>
        )}

        {showBg && config.bg_object === 'stars' && (
          <>
            {[0.14,0.3,0.46,0.72,0.86].map((x, i) => (
              <circle key={`star-${i}`} cx={W*x} cy={H*(i % 2 === 0 ? 0.16 : 0.28)} r={W*0.015} fill="#fff8c2" opacity="0.9" />
            ))}
          </>
        )}

        {showBg && config.bg_object === 'confetti' && (
          <>
            {[
              ['#fb7185',0.16,0.18],['#60a5fa',0.34,0.12],['#fbbf24',0.78,0.18],
              ['#34d399',0.2,0.34],['#c084fc',0.82,0.32],['#f97316',0.62,0.1],
            ].map(([color, x, y], i) => (
              <rect key={`confetti-${i}`} x={W*Number(x)} y={H*Number(y)} width={W*0.03} height={H*0.015}
                rx={W*0.005} fill={String(color)} opacity="0.9" transform={`rotate(${i % 2 === 0 ? 26 : -24} ${W*Number(x)} ${H*Number(y)})`} />
            ))}
          </>
        )}

        {showBg && config.bg_object === 'books' && (
          <>
            {[
              ['#2563eb',0.12,0.18],['#16a34a',0.78,0.16],['#ef4444',0.2,0.34],['#f59e0b',0.72,0.32],
            ].map(([color, x, y], i) => (
              <g key={`book-${i}`} transform={`translate(${W*Number(x)} ${H*Number(y)}) rotate(${i % 2 === 0 ? -18 : 18})`}>
                <rect width={W*0.06} height={H*0.08} rx={W*0.01} fill={String(color)} opacity="0.92" />
                <rect x={W*0.01} y={H*0.01} width={W*0.01} height={H*0.06} fill="rgba(255,255,255,0.55)" />
              </g>
            ))}
          </>
        )}

        {showBg && config.bg_object === 'clouds' && (
          <>
            {[0.18,0.5,0.8].map((x, i) => (
              <g key={`cloud-${i}`} opacity="0.82">
                <ellipse cx={W*x} cy={H*(i % 2 === 0 ? 0.16 : 0.28)} rx={W*0.08} ry={H*0.04} fill={rgba('#ffffff',0.92)} />
                <ellipse cx={W*x-W*0.045} cy={H*(i % 2 === 0 ? 0.17 : 0.29)} rx={W*0.05} ry={H*0.03} fill={rgba('#ffffff',0.92)} />
                <ellipse cx={W*x+W*0.045} cy={H*(i % 2 === 0 ? 0.17 : 0.29)} rx={W*0.05} ry={H*0.03} fill={rgba('#ffffff',0.92)} />
              </g>
            ))}
          </>
        )}

        {showBg && config.bg_object === 'hearts' && (
          <>
            {[0.18,0.32,0.74,0.86].map((x, i) => (
              <text key={`heart-${i}`} x={W*x} y={H*(i % 2 === 0 ? 0.18 : 0.32)} fontSize={W*0.08} textAnchor="middle" fill={i % 2 === 0 ? '#fb7185' : '#f9a8d4'} opacity="0.85">
                ♥
              </text>
            ))}
          </>
        )}

        {/* Body */}
        {(() => {
          const shoulderY = jawY + H*0.04
          const bodyBottom = H*0.98
          const sw = W*0.7
          const neckW = W*0.14
          const neck = (
            <path d={`M${cx-neckW*0.5} ${jawY+H*0.01}
              L${cx-neckW*0.45} ${shoulderY+H*0.06}
              L${cx+neckW*0.45} ${shoulderY+H*0.06}
              L${cx+neckW*0.5} ${jawY+H*0.01} Z`}
              fill={`url(#${uid}ns)`}/>
          )
          return (
            <g>
              <path d={`M${cx-sw*0.52} ${shoulderY} L${cx-sw*0.52} ${bodyBottom}
                L${cx+sw*0.52} ${bodyBottom} L${cx+sw*0.52} ${shoulderY}
                Q${cx} ${shoulderY+H*0.04} ${cx-sw*0.52} ${shoulderY} Z`}
                fill={`url(#${uid}bd)`}/>
              {neck}
            </g>
          )
        })()}

        {config.outfit_top === 'uniform' && (
          <>
            <rect x={cx-W*0.05} y={H*0.69} width={W*0.1} height={H*0.17} rx={W*0.015} fill="#f8fafc" />
            <path d={`M${cx-W*0.045} ${H*0.67} L${cx} ${H*0.74} L${cx+W*0.045} ${H*0.67}`} fill="#dc2626" opacity="0.95" />
          </>
        )}

        {config.accessory === 'glasses' && (
          <>
            <ellipse cx={cx-eyeGap} cy={eyeY+eyeH*0.06} rx={eyeW*0.92} ry={eyeH*0.86} fill="none" stroke={config.accessory_color} strokeWidth={W*0.012} />
            <ellipse cx={cx+eyeGap} cy={eyeY+eyeH*0.06} rx={eyeW*0.92} ry={eyeH*0.86} fill="none" stroke={config.accessory_color} strokeWidth={W*0.012} />
            <path d={`M${cx-eyeW*0.14} ${eyeY-eyeH*0.02} L${cx+eyeW*0.14} ${eyeY-eyeH*0.02}`} stroke={config.accessory_color} strokeWidth={W*0.01} strokeLinecap="round" />
          </>
        )}

        {config.accessory === 'headband' && (
          <path d={`M${cx-faceW*0.56} ${faceCY-faceH*0.43} Q${cx} ${faceCY-faceH*0.7} ${cx+faceW*0.56} ${faceCY-faceH*0.43}`}
            fill="none" stroke={config.accessory_color} strokeWidth={W*0.028} strokeLinecap="round" />
        )}

        {config.accessory === 'beret' && (
          <>
            <ellipse cx={cx+W*0.06} cy={faceCY-faceH*0.48} rx={faceW*0.38} ry={faceH*0.12} fill={config.accessory_color} />
            <rect x={cx+W*0.03} y={faceCY-faceH*0.61} width={W*0.03} height={H*0.04} rx={W*0.01} fill={dk(config.accessory_color,30)} />
          </>
        )}

        {config.accessory === 'earring' && (
          <>
            <circle cx={cx-faceW*0.55} cy={faceCY+faceH*0.12} r={W*0.018} fill={config.accessory_color} />
            <circle cx={cx+faceW*0.55} cy={faceCY+faceH*0.12} r={W*0.018} fill={config.accessory_color} />
          </>
        )}

        {config.accessory === 'necklace' && (
          <>
            <path d={`M${cx-faceW*0.22} ${jawY+H*0.11} Q${cx} ${jawY+H*0.22} ${cx+faceW*0.22} ${jawY+H*0.11}`}
              fill="none" stroke={config.accessory_color} strokeWidth={W*0.012} />
            <circle cx={cx} cy={jawY+H*0.2} r={W*0.018} fill={config.accessory_color} />
          </>
        )}

        {/* Hair back */}
        {(() => {
          const hSide = faceW*0.52 + W*0.02
          return (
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
        })()}

        {/* Face */}
        <ellipse cx={faceCX} cy={faceCY} rx={faceW*0.5} ry={faceH*0.5}
          fill={`url(#${uid}sk)`}/>
        <ellipse cx={faceCX} cy={faceCY} rx={faceW*0.5} ry={faceH*0.5}
          fill={`url(#${uid}sks)`}/>

        {/* Hair front */}
        {(() => {
          const hc = config.hair_color
          const hTop = faceCY - faceH*0.5
          const hSide = faceW*0.52
          return (
            <g>
              <path d={`M${cx-hSide*0.95} ${faceCY-faceH*0.32}
                Q${cx-hSide*0.8} ${hTop-H*0.16} ${cx} ${hTop-H*0.18}
                Q${cx+hSide*0.8} ${hTop-H*0.16} ${cx+hSide*0.95} ${faceCY-faceH*0.32} Z`}
                fill={`url(#${uid}hr)`}/>
              <path d={`M${cx-hSide*0.92} ${faceCY-faceH*0.28}
                Q${cx-hSide*0.6} ${faceCY-faceH*0.52}
                ${cx-W*0.04} ${faceCY-faceH*0.02}
                Q${cx-W*0.08} ${faceCY-faceH*0.18}
                ${cx-hSide*0.5} ${faceCY-faceH*0.42}
                Q${cx-hSide*0.75} ${faceCY-faceH*0.52}
                ${cx-hSide*0.92} ${faceCY-faceH*0.3} Z`}
                fill={dk(hc,8)}/>
              <path d={`M${cx-W*0.04} ${faceCY-faceH*0.02}
                Q${cx+W*0.1} ${faceCY-faceH*0.38}
                ${cx+hSide*0.7} ${faceCY-faceH*0.45}
                Q${cx+W*0.12} ${faceCY-faceH*0.3}
                ${cx+W*0.04} ${faceCY-faceH*0.08} Z`}
                fill={dk(hc,5)}/>
              <path d={`M${cx-W*0.12} ${hTop-H*0.12}
                Q${cx} ${hTop-H*0.2} ${cx+W*0.08} ${hTop-H*0.1}`}
                fill="none" stroke={rgba(config.hair_highlight,0.6)}
                strokeWidth={W*0.025} strokeLinecap="round"/>
            </g>
          )
        })()}

        {/* Blush */}
        <ellipse cx={cx-faceW*0.38} cy={faceCY+faceH*0.12}
          rx={faceW*0.16} ry={faceH*0.08} fill={rgba(config.blush_color,0.38)}/>
        <ellipse cx={cx+faceW*0.38} cy={faceCY+faceH*0.12}
          rx={faceW*0.16} ry={faceH*0.08} fill={rgba(config.blush_color,0.38)}/>

        {/* Eyebrows */}
        {[-1,1].map(side=>{
          const ex = cx + side*eyeGap
          const bw = eyeW*0.95
          const bcol = dk(config.hair_color, 5)
          return (
            <path key={side}
              d={side===-1
                ? `M${ex-bw} ${browY+3} Q${ex-bw*0.1} ${browY-eyeH*0.9} ${ex+bw*0.6} ${browY+2}`
                : `M${ex-bw*0.6} ${browY+2} Q${ex+bw*0.1} ${browY-eyeH*0.9} ${ex+bw} ${browY+3}`}
              fill="none" stroke={bcol} strokeWidth={W*0.022} strokeLinecap="round"/>
          )
        })}

        {/* Eyes */}
        {[-1,1].map(side=>{
          const ex = cx + side*eyeGap
          const sw2 = eyeW, sh = eyeH
          return (
            <g key={side}>
              <ellipse cx={ex} cy={browY+eyeH*0.5+(eyeY-browY-eyeH*0.5)*0.5}
                rx={sw2*1.1} ry={(eyeY-browY)*0.4}
                fill={rgba(config.eyeshadow_color, 0.32)}/>
              <path d={`M${ex-sw2} ${eyeY+sh*0.1}
                Q${ex-sw2*0.5} ${eyeY-sh*1.05} ${ex} ${eyeY-sh*0.25}
                Q${ex+sw2*0.5} ${eyeY-sh*1.05} ${ex+sw2} ${eyeY+sh*0.1}
                Q${ex} ${eyeY+sh*0.75} ${ex-sw2} ${eyeY+sh*0.1} Z`}
                fill="#fff"/>
              <ellipse cx={ex} cy={eyeY+sh*0.06} rx={sw2*0.6} ry={sh*0.72}
                fill={`url(#${uid}ir)`}/>
              <ellipse cx={ex} cy={eyeY+sh*0.1} rx={sw2*0.3} ry={sh*0.38} fill="#0a0410"/>
              <ellipse cx={ex+sw2*0.18} cy={eyeY-sh*0.28}
                rx={sw2*0.22} ry={sh*0.24} fill="white" opacity={0.95}/>
              <circle cx={ex-sw2*0.22} cy={eyeY+sh*0.05} r={sw2*0.1} fill="white" opacity={0.75}/>
              <path d={`M${ex-sw2} ${eyeY+sh*0.1}
                Q${ex-sw2*0.4} ${eyeY-sh*1.1} ${ex} ${eyeY-sh*0.25}
                Q${ex+sw2*0.4} ${eyeY-sh*1.1} ${ex+sw2} ${eyeY+sh*0.1}`}
                fill="none" stroke="#1a0a1a" strokeWidth={W*0.018} strokeLinecap="round"/>
            </g>
          )
        })}

        {/* Nose */}
        <ellipse cx={cx} cy={noseY+H*0.015} rx={faceW*0.048} ry={H*0.012}
          fill={rgba(lt(config.skin_color,25),0.55)}/>
        <ellipse cx={cx-faceW*0.045} cy={noseY+H*0.008} rx={faceW*0.022} ry={H*0.01}
          fill={rgba(dk(config.skin_color,35),0.55)}/>
        <ellipse cx={cx+faceW*0.045} cy={noseY+H*0.008} rx={faceW*0.022} ry={H*0.01}
          fill={rgba(dk(config.skin_color,35),0.55)}/>

        {/* Lips */}
        {(() => {
          const lw = faceW*0.26, lh = faceH*0.065
          return (
            <g>
              <path d={`M${cx-lw} ${lipY}
                Q${cx-lw*0.5} ${lipY-lh*0.7} ${cx-lw*0.12} ${lipY-lh*0.4}
                Q${cx} ${lipY-lh*0.8} ${cx+lw*0.12} ${lipY-lh*0.4}
                Q${cx+lw*0.5} ${lipY-lh*0.7} ${cx+lw} ${lipY}
                Q${cx} ${lipY+lh*0.4} ${cx-lw} ${lipY} Z`}
                fill={`url(#${uid}lp)`}/>
              <path d={`M${cx-lw} ${lipY}
                Q${cx-lw*0.35} ${lipY+lh*1.55} ${cx} ${lipY+lh*1.65}
                Q${cx+lw*0.35} ${lipY+lh*1.55} ${cx+lw} ${lipY} Z`}
                fill={lt(config.lip_color,5)}/>
              <ellipse cx={cx-lw*0.18} cy={lipY+lh*1.2}
                rx={lw*0.28} ry={lh*0.18} fill={rgba('#fff',0.52)}/>
            </g>
          )
        })()}
      </g>
    </svg>
  )
}
