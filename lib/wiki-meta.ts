// 서버에서만 쓰는 Supabase REST 조회. anon 키는 공개 값이라 브라우저 번들에 있어도 안전하다.
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''

export interface WikiPostMeta {
  id: number
  school_name: string | null
  category: string | null
  board: string | null
  content: string | null
  created_at: string | null
  author_nickname: string | null
}

function restHeaders() {
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
  }
}

function isConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)
}

/** 상세 페이지 메타데이터용 단일 게시글 조회. 실패하면 null (메타데이터는 기본값으로 대체) */
export async function fetchPostMeta(id: string): Promise<WikiPostMeta | null> {
  if (!isConfigured() || !/^\d+$/.test(id)) return null

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/wiki_posts?select=id,school_name,category,board,content,created_at,author_nickname&id=eq.${id}&limit=1`,
      { headers: restHeaders(), next: { revalidate: 3600 } }
    )
    if (!res.ok) return null
    const rows = await res.json()
    if (!Array.isArray(rows) || rows.length === 0) return null
    return rows[0] as WikiPostMeta
  } catch {
    return null
  }
}

/** 사이트맵용 게시글 목록. 실패하면 빈 배열 (정적 URL만 담긴 사이트맵으로 대체) */
export async function fetchSitemapPosts(limit = 2000): Promise<Pick<WikiPostMeta, 'id' | 'created_at'>[]> {
  if (!isConfigured()) return []

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/wiki_posts?select=id,created_at&order=id.desc&limit=${limit}`,
      { headers: restHeaders(), next: { revalidate: 3600 } }
    )
    if (!res.ok) return []
    const rows = await res.json()
    if (!Array.isArray(rows)) return []
    return rows.filter((row: any) => Number.isInteger(row?.id))
  } catch {
    return []
  }
}
