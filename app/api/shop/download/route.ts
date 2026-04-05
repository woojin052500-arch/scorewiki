// app/api/shop/download/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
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
    const { userId, itemId, price } = await req.json()

    if (!userId || !itemId) {
      return NextResponse.json({ message: '필수 파라미터 누락' }, { status: 400 })
    }
    if (!PRICES[itemId] || PRICES[itemId] !== price) {
      return NextResponse.json({ message: '유효하지 않은 상품' }, { status: 400 })
    }

    // 포인트 체크
    const { data: profile } = await supabase
      .from('profiles').select('points').eq('id', userId).single()

    if (profile && profile.points < PRICES[itemId]) {
      return NextResponse.json(
        { message: `포인트 부족 (보유: ${profile.points}P)` },
        { status: 400 }
      )
    }

    // 포인트 차감
    await supabase.rpc('grant_points', {
      p_user_id: userId,
      p_amount: -PRICES[itemId],
      p_desc: `상점 구매: ${itemId}`,
    })

    // Supabase Storage에서 파일 가져오기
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
