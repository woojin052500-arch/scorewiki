import { createBrowserClient } from '@supabase/ssr'
import type { UserRole } from '@/types/auth'

export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function getUserRole(): Promise<UserRole> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return 'user'
  const metaRole = user.app_metadata?.role as UserRole
  if (metaRole) return metaRole
  const { data } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  return (data?.role as UserRole) ?? 'user'
}

export async function getIsAdmin(): Promise<boolean> {
  const role = await getUserRole()
  return role === 'admin' || role === 'sub_admin'
}

export async function getMyPoints(): Promise<number> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return 0
  const { data } = await supabase
    .from('profiles').select('points').eq('id', user.id).single()
  return data?.points ?? 0
}

export interface WikiPost {
  id: number
  school_name: string
  board: '입시' | '자유'
  category: '면접' | '내신' | '팁' | '잡담' | '합격후기' | '학교자랑' | '오늘의질문'
  content: string
  likes_count: number
  upvotes_count: number
  downvotes_count: number
  score: number
  author_id: string | null
  author_nickname: string | null
  created_at: string
}

export interface Profile {
  id: string
  nickname: string
  role: UserRole
  is_admin: boolean
  points: number
  created_at: string
}