// app/api/shop/ai/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Anthropic from '@anthropic-ai/sdk'
import {
  getVerifiedActiveUser, validateWhitelist, validateNumber,
  validateString, sanitizeInput, hasDangerousContent,
  hasForbiddenWords, checkRateLimit,
} from '@/lib/validate'

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const VALID_TYPES = ['interview','essay_check','study_plan','report','wrongnote'] as const
const PRICES: Record<string, number> = {
  ai_interview:1000, ai_essay_check:1500,
  ai_study_plan:800, ai_report:500, ai_wrongnote:1200,
}
const MIN_LEN: Record<string, number> = {
  interview:100, essay_check:100, study_plan:20, report:50, wrongnote:20,
}

function getPrompt(type: string, input: string, extra: string): string {
  switch (type) {
    case 'interview': return `당신은 특목고·영재학교 면접 전문 컨설턴트입니다.\n${extra?`지원 학교: ${extra}`:'지원 학교: 특목고'}\n자기소개서:\n${input}\n예상 면접 질문 10개를 JSON으로만 응답:\n{"questions":[{"num":1,"question":"질문","tip":"답변 핵심"}]}`
    case 'essay_check': return `당신은 특목고 자소서 첨삭 전문가입니다.\n자기소개서:\n${input}\n## 전체 총평\n## 강점\n## 개선 필요 사항\n## 최종 조언`
    case 'study_plan': return `당신은 특목고 입시 학습 플래너입니다.\n학생 정보:\n${input}\n## 학습 진단\n## 주차별 학습 플랜\n## 과목별 핵심 전략\n## 주의사항`
    case 'report': return `당신은 합격생 자소서 분석 전문가입니다.\n분석할 자소서:\n${input}\n## 합격생 핵심 패턴\n## 현재 자소서 분석\n## Gap 분석\n## 개선 방향`
    case 'wrongnote': return `당신은 특목고 학습 코치입니다.\n오답 목록:\n${input}\n## 취약점 분석\n## 핵심 원인 진단\n## 우선순위 전략\n## 추천 풀이법`
    default: return input
  }
}

export async function POST(req: NextRequest) {
  try {
    // 1. JWT + is_banned 동시 검증
    const user = await getVerifiedActiveUser(req)
    if (!user) return NextResponse.json({ message: '로그인이 필요하거나 접근이 제한됐어요.' }, { status: 401 })

    // 2. Rate limit (유저당 분당 5회)
    if (!checkRateLimit(`ai:${user.id}`, 5, 60_000)) {
      return NextResponse.json({ message: '요청이 너무 많아요. 잠시 후 다시 시도해주세요.' }, { status: 429 })
    }

    const body = await req.json()
    const { type, itemId, price, input, extra } = body

    // 3. 화이트리스트 검증
    const typeCheck = validateWhitelist(type, '기능 타입', VALID_TYPES)
    if (!typeCheck.ok) return NextResponse.json({ message: typeCheck.message }, { status: typeCheck.status })

    const itemCheck = validateWhitelist(itemId, '상품 ID', Object.keys(PRICES))
    if (!itemCheck.ok) return NextResponse.json({ message: itemCheck.message }, { status: itemCheck.status })

    // 4. price 검증 (양수 정수 + DB 값 일치)
    const priceCheck = validateNumber(price, '가격', { min: 1, integer: true })
    if (!priceCheck.ok) return NextResponse.json({ message: priceCheck.message }, { status: priceCheck.status })
    if (PRICES[itemId] !== price) return NextResponse.json({ message: '유효하지 않은 가격이에요.' }, { status: 400 })

    // 5. input 검증 (길이 + XSS + 금지어)
    const minLen = MIN_LEN[type] ?? 10
    const inputCheck = validateString(input, '입력 내용', { min: minLen, max: 5000 })
    if (!inputCheck.ok) return NextResponse.json({ message: inputCheck.message }, { status: inputCheck.status })

    if (hasDangerousContent(input)) return NextResponse.json({ message: '유효하지 않은 내용이 포함됐어요.' }, { status: 400 })
    if (hasForbiddenWords(input)) return NextResponse.json({ message: '부적절한 내용이 포함됐어요.' }, { status: 400 })

    const cleanInput = sanitizeInput(input)
    const cleanExtra = extra ? sanitizeInput(String(extra).slice(0, 100)) : ''

    // 6. 포인트 잔액 확인
    const { data: profile } = await supabaseAdmin
      .from('profiles').select('points').eq('id', user.id).single()
    if (!profile || profile.points < PRICES[itemId]) {
      return NextResponse.json({ message: `포인트 부족 (보유: ${profile?.points ?? 0}P / 필요: ${PRICES[itemId]}P)` }, { status: 400 })
    }

    // 7. 포인트 차감
    const { error: deductErr } = await supabaseAdmin.rpc('grant_points', {
      p_user_id: user.id, p_amount: -PRICES[itemId], p_desc: `상점: ${itemId}`,
    })
    if (deductErr) return NextResponse.json({ message: '포인트 차감 실패' }, { status: 500 })

    // 8. Claude API 호출
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6', max_tokens: 2500,
      messages: [{ role: 'user', content: getPrompt(type, cleanInput, cleanExtra) }],
    })
    const raw = message.content.filter(c => c.type === 'text').map(c => (c as any).text).join('')

    if (type === 'interview') {
      const cleaned = raw.replace(/```json|```/g, '').trim()
      const parsed = JSON.parse(cleaned)
      return NextResponse.json({ result: parsed.questions })
    }
    return NextResponse.json({ result: raw })

  } catch (e: any) {
    console.error('[ai] error:', e)
    return NextResponse.json({ message: 'AI 처리 중 오류가 발생했어요.' }, { status: 500 })
  }
}
