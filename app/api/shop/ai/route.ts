// app/api/shop/ai/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Anthropic from '@anthropic-ai/sdk'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const PRICES: Record<string, number> = {
  ai_interview:   1000,
  ai_essay_check: 1500,
  ai_study_plan:   800,
  ai_report:       500,
  ai_wrongnote:   1200,
}

function getPrompt(type: string, input: string, extra: string): string {
  switch (type) {
    case 'interview':
      return `당신은 특목고·영재학교 면접 전문 컨설턴트입니다.
${extra ? `지원 학교: ${extra}` : '지원 학교: 특목고 (일반)'}

자기소개서:
${input}

예상 면접 질문 10개를 JSON으로만 응답하세요:
{"questions":[{"num":1,"question":"질문","tip":"답변 핵심 포인트"}]}`

    case 'essay_check':
      return `당신은 특목고·영재학교 자기소개서 전문 첨삭 컨설턴트입니다.
아래 자소서를 문장력, 논리성, 표현의 구체성, 지원 동기의 명확성 측면에서 꼼꼼히 첨삭해주세요.

자기소개서:
${input}

## 전체 총평
## 강점
## 개선 필요 사항
## 최종 조언`

    case 'study_plan':
      return `당신은 특목고·영재학교 입시 전문 학습 플래너입니다.
아래 정보를 바탕으로 구체적인 맞춤 학습 플랜을 작성해주세요.

학생 정보:
${input}

## 학습 진단
## 주차별 학습 플랜
## 과목별 핵심 전략
## 주의사항 & 체크포인트`

    case 'report':
      return `당신은 특목고·영재학교 합격생 자소서를 수백 편 분석한 전문가입니다.
아래 자소서를 합격생 패턴과 비교 분석해주세요.

분석할 자소서:
${input}

## 합격생 자소서 핵심 패턴
## 현재 자소서 분석
## Gap 분석
## 구체적 개선 방향`

    case 'wrongnote':
      return `당신은 특목고·영재학교 입시 전문 학습 코치입니다.
아래 오답 목록을 분석하여 취약점과 학습 전략을 제시해주세요.

오답 목록:
${input}

## 취약점 분석
## 핵심 원인 진단
## 우선순위 학습 전략
## 추천 문제 유형 & 풀이법`

    default:
      return input
  }
}

export async function POST(req: NextRequest) {
  try {
    // ✅ 1. 서버에서 JWT로 유저 직접 검증 (클라이언트 userId 신뢰 X)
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

    const { type, itemId, price, input, extra } = await req.json()

    // ✅ 2. price 양수 체크
    if (!price || typeof price !== 'number' || price <= 0) {
      return NextResponse.json({ message: '유효하지 않은 가격이에요.' }, { status: 400 })
    }

    // ✅ 3. price가 실제 상품 가격과 일치하는지 검증
    const expectedPrice = PRICES[itemId]
    if (!expectedPrice || expectedPrice !== price) {
      return NextResponse.json({ message: '유효하지 않은 상품이에요.' }, { status: 400 })
    }

    if (!type || !input) {
      return NextResponse.json({ message: '필수 파라미터 누락' }, { status: 400 })
    }

    // ✅ 4. 서버에서 직접 포인트 조회 (검증된 user.id 사용)
    const { data: profile } = await supabaseAdmin
      .from('profiles').select('points').eq('id', user.id).single()

    const currentPoints = profile?.points ?? 0

    // ✅ 5. 잔액이 가격보다 많은지 체크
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
      p_desc: `상점: ${itemId}`,
    })
    if (deductErr) {
      console.error('[ai] deduct error:', deductErr)
      return NextResponse.json({ message: '포인트 차감 실패' }, { status: 500 })
    }

    // Claude API 호출
    const prompt = getPrompt(type, input.trim(), extra?.trim() ?? '')

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2500,
      messages: [{ role: 'user', content: prompt }],
    })

    const raw = message.content
      .filter(c => c.type === 'text')
      .map(c => (c as any).text)
      .join('')

    if (type === 'interview') {
      const cleaned = raw.replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(cleaned)
      return NextResponse.json({ result: parsed.questions })
    }

    return NextResponse.json({ result: raw })
  } catch (e: any) {
    console.error('[ai] error:', e)
    return NextResponse.json(
      { message: 'AI 처리 중 오류가 발생했어요.' },
      { status: 500 }
    )
  }
}
