// app/api/shop/download/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { getVerifiedActiveUser, validateWhitelist, validateNumber, checkRateLimit } from '@/lib/validate'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const PRICES: Record<string, number> = { wrong_note: 300, vocab_sheet: 200 }
const FILE_URLS: Record<string, string> = {
  wrong_note:  'https://hzxvqvimlinqodvwkefp.supabase.co/storage/v1/object/public/files/scorewiki_premium_template-1.pdf',
  vocab_sheet: 'https://hzxvqvimlinqodvwkefp.supabase.co/storage/v1/object/public/files/vocab_sheet.pdf',
}
const FILE_NAMES: Record<string, string> = {
  wrong_note: 'scorewiki_wrong_note.pdf', vocab_sheet: 'scorewiki_vocab_sheet.pdf',
}

export async function POST(req: NextRequest) {
  try {
    // 1. JWT + ban 체크
    const user = await getVerifiedActiveUser(req)
    if (!user) return NextResponse.json({ message: '로그인이 필요해요.' }, { status: 401 })

    // 2. Rate limit
    if (!checkRateLimit(`download:${user.id}`, 10, 60_000)) {
      return NextResponse.json({ message: '요청이 너무 많아요.' }, { status: 429 })
    }

    const { itemId, price } = await req.json()

    // 3. 화이트리스트 + 가격 검증
    const itemCheck = validateWhitelist(itemId, '상품 ID', Object.keys(PRICES))
    if (!itemCheck.ok) return NextResponse.json({ message: itemCheck.message }, { status: itemCheck.status })

    const priceCheck = validateNumber(price, '가격', { min: 1, integer: true })
    if (!priceCheck.ok) return NextResponse.json({ message: priceCheck.message }, { status: priceCheck.status })
    if (PRICES[itemId] !== price) return NextResponse.json({ message: '유효하지 않은 가격이에요.' }, { status: 400 })

    // 4. 포인트 잔액 확인
    const { data: profile } = await supabaseAdmin
      .from('profiles').select('points').eq('id', user.id).single()
    if (!profile || profile.points < PRICES[itemId]) {
      return NextResponse.json({ message: `포인트 부족 (보유: ${profile?.points ?? 0}P)` }, { status: 400 })
    }

    // 5. 차감
    const { error } = await supabaseAdmin.rpc('grant_points', {
      p_user_id: user.id, p_amount: -PRICES[itemId], p_desc: `상점 구매: ${itemId}`,
    })
    if (error) return NextResponse.json({ message: '포인트 차감 실패' }, { status: 500 })

    // 6. 파일 서빙
    const fileRes = await fetch(FILE_URLS[itemId])
    if (!fileRes.ok) return NextResponse.json({ message: '파일을 불러올 수 없어요.' }, { status: 500 })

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
