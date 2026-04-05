// app/api/shop/ai/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Anthropic from '@anthropic-ai/sdk'

const supabase = createClient(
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

다음 형식으로 응답하세요:

## 전체 총평
(3-4문장으로 전체적인 평가)

## 강점
(잘 된 부분 2-3가지)

## 개선 필요 사항
(구체적인 개선점 3-5가지, 각각 원문 → 개선안 제시)

## 최종 조언
(면접관 관점에서 한마디)`

    case 'study_plan':
      return `당신은 특목고·영재학교 입시 전문 학습 플래너입니다.
아래 정보를 바탕으로 구체적인 맞춤 학습 플랜을 작성해주세요.

학생 정보:
${input}

다음 형식으로 응답하세요:

## 학습 진단
(현재 상황 분석)

## 주차별 학습 플랜
(Week 1~4 구체적 계획)

## 과목별 핵심 전략
(각 과목 공부법)

## 주의사항 & 체크포인트
(실천 팁)`

    case 'report':
      return `당신은 특목고·영재학교 합격생 자소서를 수백 편 분석한 전문가입니다.
아래 자소서를 합격생 패턴과 비교 분석해주세요.

분석할 자소서:
${input}

다음 형식으로 응답하세요:

## 합격생 자소서 핵심 패턴
(합격생들의 공통 특징 3-4가지)

## 현재 자소서 분석
(합격 패턴 대비 현재 자소서 평가)

## Gap 분석
(합격생과의 차이점, 보완해야 할 점)

## 구체적 개선 방향
(우선순위별 수정 제안)`

    case 'wrongnote':
      return `당신은 특목고·영재학교 입시 전문 학습 코치입니다.
아래 오답 목록을 분석하여 취약점과 학습 전략을 제시해주세요.

오답 목록:
${input}

다음 형식으로 응답하세요:

## 취약점 분석
(과목·유형별 패턴 파악)

## 핵심 원인 진단
(왜 이 유형에서 틀리는지)

## 우선순위 학습 전략
(어떤 것부터 어떻게 공부할지)

## 추천 문제 유형 & 풀이법
(취약 유형 극복 방법)`

    default:
      return input
  }
}

export async function POST(req: NextRequest) {
  try {
    const { userId, type, itemId, price, input, extra } = await req.json()

    if (!userId || !type || !input) {
      return NextResponse.json({ message: '필수 파라미터 누락' }, { status: 400 })
    }

    const expectedPrice = PRICES[itemId]
    if (!expectedPrice || expectedPrice !== price) {
      return NextResponse.json({ message: '유효하지 않은 상품' }, { status: 400 })
    }

    // 포인트 체크
    const { data: profile } = await supabase
      .from('profiles').select('points').eq('id', userId).single()

    if (profile && profile.points < expectedPrice) {
      return NextResponse.json(
        { message: `포인트 부족 (보유: ${profile.points}P / 필요: ${expectedPrice}P)` },
        { status: 400 }
      )
    }

    // 포인트 차감
    const { error: deductErr } = await supabase.rpc('grant_points', {
      p_user_id: userId,
      p_amount: -expectedPrice,
      p_desc: `상점: ${itemId}`,
    })
    if (deductErr) console.error('[ai] deduct error:', deductErr)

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

    // 면접 질문은 JSON 파싱, 나머지는 텍스트
    if (type === 'interview') {
      const cleaned = raw.replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(cleaned)
      return NextResponse.json({ result: parsed.questions })
    }

    return NextResponse.json({ result: raw })
  } catch (e: any) {
    console.error('[ai] error:', e)
    return NextResponse.json(
      { message: 'AI 처리 중 오류가 발생했어요. 잠시 후 다시 시도해주세요.' },
      { status: 500 }
    )
  }
}
