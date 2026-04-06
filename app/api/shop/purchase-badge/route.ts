// app/api/shop/purchase-badge/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getVerifiedUser, validateString } from '@/lib/validate'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// 배지 ID 형식: 영문·숫자·언더스코어·하이픈만 허용
const BADGE_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/

export async function POST(req: NextRequest) {
  try {
    // 1. JWT 인증
    const user = await getVerifiedUser(req)
    if (!user) return NextResponse.json({ message: '로그인이 필요해요.' }, { status: 401 })

    const body = await req.json()
    const { badgeId } = body

    // 2. badgeId 형식 검증
    const badgeCheck = validateString(badgeId, '배지 ID', {
      min: 1, max: 64, pattern: BADGE_ID_PATTERN,
    })
    if (!badgeCheck.ok) return NextResponse.json({ message: badgeCheck.message }, { status: badgeCheck.status })

    // 3. badges 테이블에 실제로 존재하는지 확인
    const { data: badge } = await supabaseAdmin
      .from('badges').select('id, price, is_active').eq('id', badgeId).maybeSingle()
    if (!badge) return NextResponse.json({ message: '존재하지 않는 배지예요.' }, { status: 404 })
    if (!badge.is_active) return NextResponse.json({ message: '현재 구매할 수 없는 배지예요.' }, { status: 400 })

    // 4. DB 함수 호출 (가격은 DB 내부에서 조회 — 클라이언트 price 무시)
    const { data, error } = await supabaseAdmin.rpc('purchase_badge', {
      p_user_id: user.id,
      p_badge_id: badgeId,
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
