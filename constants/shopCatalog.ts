export interface NameColorOption {
  id: string
  label: string
  value: string
  price: number
}

export interface FrameOption {
  id: string
  label: string
  style: 'classic' | 'gold' | 'neon'
  color: string
  price: number
}

export interface EffectOption {
  id: string
  label: string
  value: 'none' | 'stars' | 'hearts' | 'books' | 'confetti' | 'clouds'
  price: number
}

export interface UniformPreset {
  id: string
  label: string
  schoolType: string
  schoolName: string
  outfitColor: string
  bgValue: string
  bgType: 'solid' | 'gradient'
  bgObject?: 'none' | 'stars' | 'hearts' | 'books' | 'confetti' | 'clouds'
  accessory?: 'none' | 'glasses' | 'earring' | 'necklace' | 'headband' | 'beret'
  accessoryColor?: string
  accentColor?: string
  price: number
}

export const NAME_COLOR_OPTIONS: NameColorOption[] = [
  { id: 'name_default', label: '기본 블랙', value: '#191f28', price: 0 },
  { id: 'name_blue', label: '로열 블루', value: '#2563eb', price: 400 },
  { id: 'name_red', label: '크림슨', value: '#dc2626', price: 400 },
  { id: 'name_green', label: '에메랄드', value: '#059669', price: 400 },
  { id: 'name_rainbow', label: '레인보우', value: 'linear', price: 1200 },
]

export const FRAME_OPTIONS: FrameOption[] = [
  { id: 'frame_classic', label: '클래식', style: 'classic', color: '#ffffff', price: 0 },
  { id: 'frame_gold', label: '골드', style: 'gold', color: '#f59e0b', price: 900 },
  { id: 'frame_neon', label: '네온', style: 'neon', color: '#3b82f6', price: 1400 },
]

export const EFFECT_OPTIONS: EffectOption[] = [
  { id: 'effect_none', label: '없음', value: 'none', price: 0 },
  { id: 'effect_stars', label: '별빛', value: 'stars', price: 500 },
  { id: 'effect_books', label: '북샤워', value: 'books', price: 700 },
  { id: 'effect_confetti', label: '컨페티', value: 'confetti', price: 950 },
  { id: 'effect_clouds', label: '구름', value: 'clouds', price: 500 },
]

export const UNIFORM_PRESETS: UniformPreset[] = [
  {
    id: 'uniform_science',
    label: '과고 시그니처',
    schoolType: '특목고 교복 파츠',
    schoolName: '경기과고 무드',
    outfitColor: '#1e3a8a',
    bgValue: '#c7d2fe',
    bgType: 'gradient',
    bgObject: 'books',
    accessory: 'glasses',
    accessoryColor: '#1e3a8a',
    accentColor: '#1d4ed8',
    price: 2800,
  },
  {
    id: 'uniform_foreign',
    label: '외고 시그니처',
    schoolType: '특목고 교복 파츠',
    schoolName: '대원외고 무드',
    outfitColor: '#7f1d1d',
    bgValue: '#fecdd3',
    bgType: 'gradient',
    bgObject: 'stars',
    accessory: 'beret',
    accessoryColor: '#7f1d1d',
    accentColor: '#be123c',
    price: 3200,
  },
  {
    id: 'uniform_kkgscience',
    label: '경기과고 에디션',
    schoolType: '특목고 교복 파츠',
    schoolName: '경기과학고 지원자 전용',
    outfitColor: '#153e75',
    bgValue: '#bfdbfe',
    bgType: 'gradient',
    bgObject: 'books',
    accessory: 'glasses',
    accessoryColor: '#0f172a',
    accentColor: '#1d4ed8',
    price: 5000,
  },
  {
    id: 'uniform_seoulscience',
    label: '서울과고 에디션',
    schoolType: '특목고 교복 파츠',
    schoolName: '서울과학고 지원자 전용',
    outfitColor: '#1e40af',
    bgValue: '#dbeafe',
    bgType: 'gradient',
    bgObject: 'stars',
    accessory: 'necklace',
    accessoryColor: '#93c5fd',
    accentColor: '#2563eb',
    price: 5000,
  },
  {
    id: 'uniform_hansungscience',
    label: '한성과고 에디션',
    schoolType: '특목고 교복 파츠',
    schoolName: '한성과학고 지원자 전용',
    outfitColor: '#0f766e',
    bgValue: '#99f6e4',
    bgType: 'gradient',
    bgObject: 'confetti',
    accessory: 'glasses',
    accessoryColor: '#115e59',
    accentColor: '#0f766e',
    price: 4200,
  },
  {
    id: 'uniform_minjok',
    label: '민사고 에디션',
    schoolType: '자사고 교복 파츠',
    schoolName: '민족사관고 지원자 전용',
    outfitColor: '#3f3f46',
    bgValue: '#e4e4e7',
    bgType: 'gradient',
    bgObject: 'clouds',
    accessory: 'necklace',
    accessoryColor: '#52525b',
    accentColor: '#3f3f46',
    price: 4500,
  },
  {
    id: 'uniform_sangsan',
    label: '상산고 에디션',
    schoolType: '자사고 교복 파츠',
    schoolName: '상산고 지원자 전용',
    outfitColor: '#991b1b',
    bgValue: '#fee2e2',
    bgType: 'gradient',
    bgObject: 'hearts',
    accessory: 'headband',
    accessoryColor: '#7f1d1d',
    accentColor: '#b91c1c',
    price: 3600,
  },
]

export const SHOP_TABS = [
  { key: 'identity', label: '명예와 과시' },
  { key: 'academic', label: '학업적 실리' },
  { key: 'community', label: '커뮤니티 경제' },
] as const

export type ShopTabKey = typeof SHOP_TABS[number]['key']
