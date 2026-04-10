// app/api/shop/purchase-badge/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getVerifiedActiveUser, validateString, checkRateLimit } from '@/lib/validate'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const BADGE_ID_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/

export async function POST(req: NextRequest) {
  try {
    const user = await getVerifiedActiveUser(req)
    if (!user) return NextResponse.json({ message: '로그인이 필요해요.' }, { status: 401 })

    if (!checkRateLimit(`badge:${user.id}`, 5, 60_000)) {
      return NextResponse.json({ message: '요청이 너무 많아요.' }, { status: 429 })
    }

    const { badgeId } = await req.json()

    const badgeCheck = validateString(badgeId, '배지 ID', { min: 1, max: 64, pattern: BADGE_ID_PATTERN })
    if (!badgeCheck.ok) return NextResponse.json({ message: badgeCheck.message }, { status: badgeCheck.status })

    // badges 테이블에서 실제 존재 여부 확인
    const { data: badge } = await supabaseAdmin
      .from('badges').select('id, price, is_active').eq('id', badgeId).maybeSingle()
    if (!badge) return NextResponse.json({ message: '존재하지 않는 배지예요.' }, { status: 404 })
    if (!badge.is_active) return NextResponse.json({ message: '현재 구매할 수 없는 배지예요.' }, { status: 400 })

    const { data, error } = await supabaseAdmin.rpc('purchase_badge', {
      p_user_id: user.id, p_badge_id: badgeId,
    })
    if (error) return NextResponse.json({ message: '서버 오류' }, { status: 500 })

    const result = data as { success: boolean; message: string }
    return NextResponse.json(result, { status: result.success ? 200 : 400 })

  } catch (e) {
    console.error('[purchase-badge] error:', e)
    return NextResponse.json({ message: '서버 오류' }, { status: 500 })
  }
}
