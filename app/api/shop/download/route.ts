// app/api/shop/download/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import path from 'path'
import fs from 'fs'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const PRICES: Record<string, number> = { wrong_note: 300 }

export async function POST(req: NextRequest) {
  try {
    const { userId, itemId, price } = await req.json()
    if (!userId || !itemId) {
      return NextResponse.json({ message: '필수 파라미터 누락' }, { status: 400 })
    }
    if (!PRICES[itemId] || PRICES[itemId] !== price) {
      return NextResponse.json({ message: '유효하지 않은 상품' }, { status: 400 })
    }
    const { data: profile } = await supabaseAdmin
      .from('profiles').select('points').eq('id', userId).single()
    if (!profile || profile.points < PRICES[itemId]) {
      return NextResponse.json({ message: '포인트가 부족해요.' }, { status: 400 })
    }
    const { error } = await supabaseAdmin.rpc('grant_points', {
      p_user_id: userId,
      p_amount: -PRICES[itemId],
      p_desc: `상점 구매: ${itemId}`,
    })
    if (error) return NextResponse.json({ message: '포인트 차감 실패' }, { status: 500 })

    // wrong.pdf → public/files/wrong.pdf 에 저장
    const filePath = path.join(process.cwd(), 'public', 'files', 'wrong.pdf')
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ message: '파일을 찾을 수 없어요.' }, { status: 404 })
    }
    const buf = fs.readFileSync(filePath)
    return new NextResponse(buf, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="scorewiki_wrong_note.pdf"',
        'Content-Length': buf.length.toString(),
      },
    })
  } catch (e) {
    return NextResponse.json({ message: '서버 오류' }, { status: 500 })
  }
}
