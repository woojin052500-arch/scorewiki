'use client'
/**
 * AvatarRenderer.tsx — 사이즈별 자동 분기
 *
 * size < 100  → AvatarRendererSVG  (미니 아이콘, 카드 썸네일용)
 * size >= 100 → AvatarRenderer3D   (프로필 페이지, 커스터마이저용)
 *
 * 이유: Three.js WebGL은 초기화 비용이 있어서
 * 40~80px짜리 미니 아이콘에 쓰면 오히려 성능이 나빠짐.
 * 미니는 기존 SVG 유지, 큰 뷰만 3D로 업그레이드.
 */

import dynamic from 'next/dynamic'
import { AvatarConfig, DEFAULT_AVATAR } from './AvatarConfig'
import AvatarRendererSVG from './AvatarRendererSVG'

// Three.js는 SSR 불가 (window/WebGL 필요) → dynamic import로 클라이언트에서만 로드
// ssr: false 필수!
const AvatarRenderer3D = dynamic(() => import('./AvatarRenderer3D'), {
  ssr: false,
  loading: () => (
    // 로딩 중 플레이스홀더 (SVG로 미리 보여줌)
    <AvatarRendererSVG config={DEFAULT_AVATAR} size={320} showBg />
  ),
})

interface Props {
  config: AvatarConfig
  size?: number
  showBg?: boolean
  autoRotate?: boolean
}

export { AvatarConfig, DEFAULT_AVATAR }

export default function AvatarRenderer({
  config,
  size = 320,
  showBg = true,
  autoRotate = true,
}: Props) {
  // 100px 미만은 SVG (카드 미니 아이콘)
  if (size < 100) {
    return <AvatarRendererSVG config={config} size={size} showBg={showBg} />
  }

  // 100px 이상은 Three.js 3D
  return (
    <AvatarRenderer3D
      config={config}
      size={size}
      showBg={showBg}
      autoRotate={autoRotate}
    />
  )
}
