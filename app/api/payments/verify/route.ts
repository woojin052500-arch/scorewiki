// app/api/payments/verify/route.ts
// PortOne V2 payment verification + Supabase point grant
// Flow: receive paymentId → get PortOne access token → query payment → validate → grant points

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// ─── Supabase admin client (service role — bypasses RLS) ─────────────────────
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,  // ⚠️ service role — server only, never expose
)

// ─── PortOne V2 API base URL ──────────────────────────────────────────────────
const PORTONE_API = 'https://api.portone.io'

// ─── Step 1: Get PortOne access token ────────────────────────────────────────
async function getPortOneToken(): Promise<string> {
  const res = await fetch(`${PORTONE_API}/login/api-secret`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      apiSecret: process.env.PORTONE_API_SECRET!,
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`PortOne token error: ${err}`)
  }

  const data = await res.json()
  // PortOne V2 response: { accessToken: "..." }
  return data.accessToken as string
}

// ─── Step 2: Query payment details from PortOne ───────────────────────────────
async function getPortOnePayment(paymentId: string, token: string) {
  const res = await fetch(`${PORTONE_API}/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`PortOne payment query error: ${err}`)
  }

  return res.json()
}

// ─── Main POST handler ────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { paymentId, amount, points, userId } = body as {
      paymentId: string
      amount: number
      points: number
      userId: string
    }

    // ── Basic input validation ────────────────────────────────────────────────
    if (!paymentId || !amount || !points || !userId) {
      return NextResponse.json(
        { success: false, message: '필수 파라미터가 누락됐어요.' },
        { status: 400 },
      )
    }

    // ── Validate points package is legitimate (prevent tampering) ────────────
    const VALID_PACKAGES: Record<number, number> = {
      1000:  150,
      3000:  450,
      5000:  850,
      10000: 2000,
      30000: 7500,
      50000: 15000,
    }

    if (!VALID_PACKAGES[amount] || VALID_PACKAGES[amount] !== points) {
      return NextResponse.json(
        { success: false, message: '유효하지 않은 결제 패키지에요.' },
        { status: 400 },
      )
    }

    // ── Check for duplicate payment (idempotency) ────────────────────────────
    const { data: existing } = await supabaseAdmin
      .from('payment_logs')
      .select('id')
      .eq('payment_id', paymentId)
      .maybeSingle()

    if (existing) {
      return NextResponse.json(
        { success: false, message: '이미 처리된 결제에요.' },
        { status: 409 },
      )
    }

    // ── Step 1: Get PortOne token ─────────────────────────────────────────────
    const token = await getPortOneToken()

    // ── Step 2: Fetch actual payment from PortOne ────────────────────────────
    const payment = await getPortOnePayment(paymentId, token)

    // ── Step 3: Strict validation ────────────────────────────────────────────
    // 3-a. Payment status must be 'PAID'
    if (payment.status !== 'PAID') {
      return NextResponse.json(
        { success: false, message: `결제 상태가 유효하지 않아요. (status: ${payment.status})` },
        { status: 400 },
      )
    }

    // 3-b. Amount must match exactly
    const paidAmount = payment.amount?.total ?? payment.amount
    if (paidAmount !== amount) {
      // Log suspicious mismatch
      console.error('[verify] Amount mismatch:', { expected: amount, actual: paidAmount, userId, paymentId })
      return NextResponse.json(
        { success: false, message: '결제 금액이 일치하지 않아요.' },
        { status: 400 },
      )
    }

    // 3-c. Currency must be KRW
    if (payment.currency && payment.currency !== 'KRW') {
      return NextResponse.json(
        { success: false, message: '통화가 올바르지 않아요.' },
        { status: 400 },
      )
    }

    // ── Step 4: Calculate total points (base + 10% new-open bonus) ───────────
    const bonusPoints = Math.round(points * 0.1)
    const totalPoints = points + bonusPoints

    // ── Step 5: Grant points to user ──────────────────────────────────────────
    // 5-a. Update profiles.points
    const { error: pointsError } = await supabaseAdmin.rpc('grant_points', {
      p_user_id: userId,
      p_amount: totalPoints,
      p_desc: `포인트 충전 (카드결제 ${amount.toLocaleString()}원 → ${totalPoints.toLocaleString()}P)`,
    })

    if (pointsError) {
      console.error('[verify] grant_points error:', pointsError)
      return NextResponse.json(
        { success: false, message: '포인트 지급 중 오류가 발생했어요.' },
        { status: 500 },
      )
    }

    // 5-b. Log payment for idempotency + admin records
    await supabaseAdmin.from('payment_logs').insert({
      payment_id:   paymentId,
      user_id:      userId,
      amount_krw:   amount,
      points_granted: totalPoints,
      portone_status: payment.status,
      method:       payment.method?.type ?? 'CARD',
      paid_at:      payment.paidAt ?? new Date().toISOString(),
    })

    // 5-c. (Optional) Insert point_requests as 'approved' for admin records
    await supabaseAdmin.from('point_requests').insert({
      user_id:       userId,
      amount:        amount,
      points:        totalPoints,
      status:        'approved',
      payment_id:    paymentId,
    }).throwOnError()

    // ── All done ──────────────────────────────────────────────────────────────
    return NextResponse.json({
      success: true,
      grantedPoints: totalPoints,
      message: `${totalPoints.toLocaleString()}P 지급 완료!`,
    })

  } catch (err: any) {
    console.error('[verify] Unexpected error:', err)
    return NextResponse.json(
      { success: false, message: '서버 오류가 발생했어요. 잠시 후 다시 시도해주세요.' },
      { status: 500 },
    )
  }
}
