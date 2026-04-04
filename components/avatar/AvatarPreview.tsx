'use client'
// AvatarPreview — 게시글 카드 옆에 표시되는 미니 아바타 (SVG 버전 고정)
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import AvatarRendererSVG from './AvatarRendererSVG'
import { AvatarConfig, DEFAULT_AVATAR } from './AvatarConfig'

interface Props {
  userId: string
  size?: number
}

const avatarCache: Record<string, AvatarConfig> = {}

export function invalidateAvatarCache(userId?: string) {
  if (userId) {
    delete avatarCache[userId]
    return
  }
  Object.keys(avatarCache).forEach(key => delete avatarCache[key])
}

export default function AvatarPreview({ userId, size = 40 }: Props) {
  const [config, setConfig] = useState<AvatarConfig | null>(avatarCache[userId] ?? null)

  useEffect(() => {
    if (!userId || avatarCache[userId]) return
    const loadAvatar = () => supabase
      .from('profile_customization').select('*').eq('user_id', userId).maybeSingle()
      .then(({ data }) => {
        const cfg: AvatarConfig = data ? {
          bg_type:         data.bg_type          ?? 'solid',
          bg_value:        data.bg_value          ?? '#c8f0e8',
          bg_object:       data.bg_object        ?? 'none',
          skin_color:      data.skin_color        ?? '#FDDBB4',
          face_shape:      data.face_shape        ?? 'round',
          hair_style:      data.hair_style        ?? 'long',
          hair_color:      data.hair_color        ?? '#1a1a1a',
          hair_highlight:  data.hair_highlight    ?? 'none',
          eye_style:       data.eye_style         ?? 'default',
          eye_color:       data.eye_color         ?? '#3b2314',
          eyebrow_style:   data.eyebrow_style     ?? 'default',
          eyeshadow_color: data.eyeshadow_color   ?? 'none',
          mouth_style:     data.mouth_style       ?? 'smile',
          lip_color:       data.lip_color         ?? 'none',
          blush_color:     data.blush_color       ?? 'none',
          outfit_top:      data.outfit_top        ?? 'basic',
          outfit_color:    data.outfit_color      ?? '#3182f6',
          accessory:       data.accessory         ?? 'none',
          accessory_color: data.accessory_color   ?? '#ffd700',
        } : DEFAULT_AVATAR
        avatarCache[userId] = cfg
        setConfig(cfg)
      })
    void loadAvatar()

    const handleRefresh = (event: Event) => {
      const detail = (event as CustomEvent<{ userId?: string }>).detail
      if (!detail?.userId || detail.userId === userId) {
        invalidateAvatarCache(userId)
        void loadAvatar()
      }
    }

    window.addEventListener('avatar-updated', handleRefresh as EventListener)
    return () => window.removeEventListener('avatar-updated', handleRefresh as EventListener)
  }, [userId])

  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      overflow: 'hidden', flexShrink: 0,
      border: '1.5px solid #e5e8eb',
      background: config?.bg_value ?? '#c8f0e8',
    }}>
      {config && (
        // 미니 아이콘은 항상 SVG (성능)
        <AvatarRendererSVG config={config} size={size} showBg />
      )}
    </div>
  )
}
