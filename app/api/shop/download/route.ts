// app/api/shop/download/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const PRICES: Record<string, number> = { wrong_note: 300 }

// Supabase Storage에 올린 파일 URL
const FILE_URLS: Record<string, string> = {
  wrong_note: 'https://hzxvqvimlinqodvwkefp.supabase.co/storage/v1/object/public/files/scorewiki_premium_template-1.pdf',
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
    const { data: profile } = await supabaseAdmin
      .from('profiles').select('points').eq('id', userId).single()

    if (profile && profile.points < PRICES[itemId]) {
      return NextResponse.json(
        { message: `포인트가 부족해요. (보유: ${profile.points}P)` },
        { status: 400 }
      )
    }

    // 포인트 차감
    await supabaseAdmin.rpc('grant_points', {
      p_user_id: userId,
      p_amount: -PRICES[itemId],
      p_desc: `상점 구매: ${itemId}`,
    })

    // Supabase Storage에서 파일 가져오기
    const fileUrl = FILE_URLS[itemId]
    const fileRes = await fetch(fileUrl)

    if (!fileRes.ok) {
      return NextResponse.json({ message: '파일을 불러올 수 없어요.' }, { status: 500 })
    }

    const buf = await fileRes.arrayBuffer()

    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="scorewiki_wrong_note.pdf"',
        'Content-Length': buf.byteLength.toString(),
      },
    })
  } catch (e) {
    console.error('[download] error:', e)
    return NextResponse.json({ message: '서버 오류가 발생했어요.' }, { status: 500 })
  }
}
