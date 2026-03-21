import { createBrowserClient } from '@supabase/ssr'

export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function getIsAdmin(): Promise<boolean> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return false
  const { data } = await supabase
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .single()
  return data?.is_admin === true
}

export interface WikiPost {
  id: number
  school_name: string
  category: '면접' | '내신' | '팁'
  content: string
  likes_count: number
  author_id: string | null
  created_at: string
  profiles?: { nickname: string }
}

export interface Profile {
  id: string
  nickname: string
  is_admin: boolean
  created_at: string
}