// app/api/posts/delete/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getVerifiedActiveUser, checkRateLimit } from '@/lib/validate'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function POST(req: NextRequest) {
  try {
    const user = await getVerifiedActiveUser(req)
    if (!user) return NextResponse.json({ message: '로그인이 필요해요.' }, { status: 401 })

    if (!checkRateLimit(`delete:${user.id}`, 10, 60_000)) {
      return NextResponse.json({ message: '요청이 너무 많아요.' }, { status: 429 })
    }

    const { postId } = await req.json()
    if (!postId || typeof postId !== 'number' || postId <= 0) {
      return NextResponse.json({ message: '유효하지 않은 게시글 ID예요.' }, { status: 400 })
    }

    const { data: post } = await supabaseAdmin
      .from('wiki_posts').select('author_id').eq('id', postId).single()
    if (!post) return NextResponse.json({ message: '게시글을 찾을 수 없어요.' }, { status: 404 })

    const { data: profile } = await supabaseAdmin
      .from('profiles').select('role').eq('id', user.id).single()
    const isAdmin = profile?.role === 'admin'
    const isOwner = post.author_id === user.id

    if (!isAdmin && !isOwner) {
      return NextResponse.json({ message: '삭제 권한이 없어요.' }, { status: 403 })
    }

    const { error } = await supabaseAdmin
      .from('wiki_posts').delete().eq('id', postId)
    if (error) return NextResponse.json({ message: '삭제 실패' }, { status: 500 })

    return NextResponse.json({ success: true })
  } catch (e) {
    console.error('[delete-post] error:', e)
    return NextResponse.json({ message: '서버 오류' }, { status: 500 })
  }
}
