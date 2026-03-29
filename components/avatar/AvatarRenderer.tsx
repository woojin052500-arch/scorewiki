'use client'

import dynamic from 'next/dynamic'
import type { AvatarConfig } from './AvatarConfig'
import { DEFAULT_AVATAR } from './AvatarConfig'
import AvatarRendererSVG from './AvatarRendererSVG'

const AvatarRenderer3D = dynamic(() => import('./AvatarRenderer3D'), {
  ssr: false,
  loading: () => (
    <AvatarRendererSVG config={DEFAULT_AVATAR} size={320} showBg />
  ),
})

interface Props {
  config: AvatarConfig
  size?: number
  showBg?: boolean
  autoRotate?: boolean
}

export type { AvatarConfig }
export { DEFAULT_AVATAR }

export default function AvatarRenderer({
  config,
  size = 320,
  showBg = true,
  autoRotate = true,
}: Props) {
  if (size < 100) {
    return <AvatarRendererSVG config={config} size={size} showBg={showBg} />
  }

  return (
    <AvatarRenderer3D
      config={config}
      size={size}
      showBg={showBg}
      autoRotate={autoRotate}
    />
  )
}
