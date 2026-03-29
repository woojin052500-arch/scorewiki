// AvatarConfig.ts — 공통 타입 정의 (SVG + Three.js 공용)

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
  bg_type: 'gradient',
  bg_value: '#d4e8f0',
  bg_object: 'none',
  skin_color: '#F5D5C0',
  face_shape: 'oval',
  hair_style: 'long',
  hair_color: '#6B3A2A',
  hair_highlight: '#C8935A',
  eye_style: 'default',
  eye_color: '#3D2B1F',
  eyeshadow_color: '#C084A0',
  eyebrow_style: 'default',
  mouth_style: 'natural',
  lip_color: '#D4617A',
  outfit_top: 'off_shoulder',
  outfit_color: '#1a1a1a',
  accessory: 'necklace',
  accessory_color: '#C0C0C0',
  blush_color: '#F4A0B0',
}
