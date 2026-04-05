// app/api/shop/purchase-badge/route.ts
// 배지 구매 API - 서버에서 JWT 검증 + 가격 서버에서 조회
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export async function POST(req: NextRequest) {
  try {
    // ✅ 1. JWT로 서버에서 유저 검증
    const authHeader = req.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json({ message: '로그인이 필요해요.' }, { status: 401 })
    }

    const supabaseUser = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: authHeader } } }
    )
    const { data: { user }, error: authError } = await supabaseUser.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ message: '인증에 실패했어요.' }, { status: 401 })
    }

    const { badgeId } = await req.json()

    if (!badgeId || typeof badgeId !== 'string') {
      return NextResponse.json({ message: '배지 ID가 없어요.' }, { status: 400 })
    }

    // ✅ 2. 가격은 클라이언트에서 받지 않고 DB에서 직접 조회
    // purchase_badge RPC가 내부에서 가격 조회하도록 수정됨
    const { data, error } = await supabaseAdmin.rpc('purchase_badge', {
      p_user_id: user.id,   // ✅ 검증된 user.id 사용
      p_badge_id: badgeId,
      // p_price 없음 — DB 함수 내부에서 badges 테이블 조회
    })

    if (error) {
      console.error('[purchase-badge] rpc error:', error)
      return NextResponse.json({ message: '서버 오류가 발생했어요.' }, { status: 500 })
    }

    const result = data as { success: boolean; message: string }
    return NextResponse.json(result, { status: result.success ? 200 : 400 })

  } catch (e) {
    console.error('[purchase-badge] error:', e)
    return NextResponse.json({ message: '서버 오류' }, { status: 500 })
  }
}
