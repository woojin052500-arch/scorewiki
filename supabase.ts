import { createBrowserClient } from '@supabase/ssr'

export const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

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
  created_at: string
}
