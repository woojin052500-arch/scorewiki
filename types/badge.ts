// Badge system type definitions

export type BadgeCategory = 'LEGACY' | 'ACADEMIC' | 'CHALLENGE' | 'SOCIAL' | 'SPECIAL'

export interface Badge {
  id: string           // e.g. 'FOUNDER'
  label: string        // display text e.g. 'FOUNDER'
  category: BadgeCategory
  description: string
  price: number        // in points (0 = free/granted only)
  grantOnly: boolean   // true = cannot purchase, admin-granted only
  icon?: string
  chipBackground?: string
  chipColor?: string
  cardGradient?: string
  accentColor?: string
}

export interface UserBadge {
  id: number
  user_id: string
  badge_id: string
  equipped_slot: 1 | 2 | null
  purchased_at: string
}

export interface BadgeState {
  myPoints: number
  ownedBadgeIds: Set<string>
  equippedSlot1: string | null  // badge_id in slot 1
  equippedSlot2: string | null  // badge_id in slot 2
}
