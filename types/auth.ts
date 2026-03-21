export type UserRole = 'user' | 'sub_admin' | 'admin'

export interface UserProfile {
  id: string
  nickname: string
  role: UserRole
  is_admin: boolean
  created_at: string
}

export function canDelete(role: UserRole): boolean {
  return role === 'admin' || role === 'sub_admin'
}

export function canManageNotices(role: UserRole): boolean {
  return role === 'admin'
}

export function canEditPosts(role: UserRole): boolean {
  return role === 'admin' || role === 'sub_admin'
}