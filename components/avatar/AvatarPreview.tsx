// AvatarPreview — tiny avatar shown next to nickname in post lists
// Fetches customization from DB and renders mini SVG avatar

'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import AvatarRenderer, { AvatarConfig, DEFAULT_AVATAR } from './AvatarRenderer'

interface Props {
  userId: string
  size?: number
}

export default function AvatarPreview({ userId, size = 36 }: Props) {
  const [config, setConfig] = useState<AvatarConfig>(DEFAULT_AVATAR)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!userId) return
    supabase
      .from('profile_customization')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setConfig({
            bg_type: data.bg_type ?? 'solid',
            bg_value: data.bg_value ?? '#e8f4fd',
            bg_object: data.bg_object ?? 'none',
            skin_color: data.skin_color ?? '#FFDBB8',
            face_shape: data.face_shape ?? 'round',
            hair_style: data.hair_style ?? 'default',
            hair_color: data.hair_color ?? '#2d1b00',
            eye_style: data.eye_style ?? 'default',
            eyebrow_style: data.eyebrow_style ?? 'default',
            mouth_style: data.mouth_style ?? 'default',
            outfit_top: data.outfit_top ?? 'basic',
            outfit_color: data.outfit_color ?? '#3182f6',
            accessory: data.accessory ?? 'none',
            accessory_color: data.accessory_color ?? '#ffd700',
          })
        }
        setLoaded(true)
      })
  }, [userId])

  if (!loaded) {
    return (
      <div style={{ width: size, height: size, borderRadius: '50%',
        background: '#f2f4f6', flexShrink: 0 }} />
    )
  }

  return (
    <div style={{ width: size, height: size, borderRadius: '50%',
      overflow: 'hidden', flexShrink: 0, border: '1.5px solid #e5e8eb' }}>
      <AvatarRenderer config={config} size={size} showBg />
    </div>
  )
}
