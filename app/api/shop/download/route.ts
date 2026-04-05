// app/api/shop/download/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const PRICES: Record<string, number> = {
  wrong_note:  300,
  vocab_sheet: 200,
}

const FILE_URLS: Record<string, string> = {
  wrong_note:  'https://hzxvqvimlinqodvwkefp.supabase.co/storage/v1/object/public/files/scorewiki_premium_template-1.pdf',
  vocab_sheet: 'https://hzxvqvimlinqodvwkefp.supabase.co/storage/v1/object/public/files/vocab_sheet.pdf',
}

const FILE_NAMES: Record<string, string> = {
  wrong_note:  'scorewiki_wrong_note.pdf',
  vocab_sheet: 'scorewiki_vocab_sheet.pdf',
}

export async function POST(req: NextRequest) {
  try {
    // ✅ 1. 서버에서 JWT로 유저 직접 검증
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

    const { itemId, price } = await req.json()

    // ✅ 2. price 양수 체크
    if (!price || typeof price !== 'number' || price <= 0) {
      return NextResponse.json({ message: '유효하지 않은 가격이에요.' }, { status: 400 })
    }

    // ✅ 3. 상품 유효성 + 가격 일치 검증
    const expectedPrice = PRICES[itemId]
    if (!expectedPrice || expectedPrice !== price) {
      return NextResponse.json({ message: '유효하지 않은 상품이에요.' }, { status: 400 })
    }

    // ✅ 4. 서버에서 직접 포인트 조회
    const { data: profile } = await supabaseAdmin
      .from('profiles').select('points').eq('id', user.id).single()

    const currentPoints = profile?.points ?? 0

    // ✅ 5. 잔액 체크
    if (currentPoints < expectedPrice) {
      return NextResponse.json(
        { message: `포인트 부족 (보유: ${currentPoints}P / 필요: ${expectedPrice}P)` },
        { status: 400 }
      )
    }

    // 포인트 차감
    const { error: deductErr } = await supabaseAdmin.rpc('grant_points', {
      p_user_id: user.id,
      p_amount: -expectedPrice,
      p_desc: `상점 구매: ${itemId}`,
    })
    if (deductErr) {
      return NextResponse.json({ message: '포인트 차감 실패' }, { status: 500 })
    }

    // 파일 서빙
    const fileRes = await fetch(FILE_URLS[itemId])
    if (!fileRes.ok) {
      return NextResponse.json({ message: '파일을 불러올 수 없어요.' }, { status: 500 })
    }

    const buf = await fileRes.arrayBuffer()
    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${FILE_NAMES[itemId]}"`,
        'Content-Length': buf.byteLength.toString(),
      },
    })
  } catch (e) {
    console.error('[download] error:', e)
    return NextResponse.json({ message: '서버 오류' }, { status: 500 })
  }
}
