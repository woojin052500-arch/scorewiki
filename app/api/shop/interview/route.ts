// app/api/shop/interview/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Anthropic from '@anthropic-ai/sdk'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
const PRICE = 1000

export async function POST(req: NextRequest) {
  try {
    const { userId, essay, school } = await req.json()
    if (!userId || !essay || essay.trim().length < 100) {
      return NextResponse.json({ message: '자소서를 100자 이상 입력해주세요.' }, { status: 400 })
    }
    const { data: profile } = await supabaseAdmin
      .from('profiles').select('points').eq('id', userId).single()
    if (!profile || profile.points < PRICE) {
      return NextResponse.json({ message: `포인트 부족 (필요: ${PRICE}P)` }, { status: 400 })
    }
    // 포인트 먼저 차감
    const { error } = await supabaseAdmin.rpc('grant_points', {
      p_user_id: userId,
      p_amount: -PRICE,
      p_desc: 'AI 면접 질문 생성',
    })
    if (error) return NextResponse.json({ message: '포인트 차감 실패' }, { status: 500 })

    const schoolText = school?.trim() ? `지원 학교: ${school.trim()}` : '지원 학교: 특목고 (일반)'

    const message = await anthropic.messages.create({
      model: 'claude-opus-4-6',
      max_tokens: 2000,
      messages: [{
        role: 'user',
        content: `당신은 특목고·영재학교 면접 전문 컨설턴트입니다.
아래 자기소개서와 지원 학교를 분석하여 실제 면접에서 나올 가능성이 높은 예상 면접 질문 10개를 생성해주세요.

${schoolText}

자기소개서:
${essay.trim()}

다음 JSON 형식으로만 응답하세요. 마크다운 없이 JSON만:
{
  "questions": [
    { "num": 1, "question": "면접 질문 내용", "tip": "답변 핵심 포인트" }
  ]
}

질문은 자소서 내용을 파고드는 것, 지원 동기, 학업 계획, 인성, 상황 대처를 골고루 포함하세요.`
      }]
    })

    const raw = message.content.filter(c => c.type === 'text').map(c => (c as any).text).join('')
    const cleaned = raw.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(cleaned)
    return NextResponse.json({ questions: parsed.questions })
  } catch (e) {
    return NextResponse.json({ message: 'AI 생성 중 오류가 발생했어요.' }, { status: 500 })
  }
}
