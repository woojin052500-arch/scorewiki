// app/api/badges/purchase/route.ts
// 보안 패치: p_price 양수 검증 + 잔액 체크 추가

import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const supabase = createRouteHandlerClient({ cookies });

  // 1. 인증 확인
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { badge_id } = body;

  // ─────────────────────────────────────────────
  // [PATCH 1] badge_id 타입/존재 검증
  // ─────────────────────────────────────────────
  if (!badge_id || typeof badge_id !== "string") {
    return NextResponse.json({ error: "Invalid badge_id" }, { status: 400 });
  }

  // ─────────────────────────────────────────────
  // 뱃지 정보 서버에서 직접 조회 (클라이언트 전달값 신뢰 금지)
  // ─────────────────────────────────────────────
  const { data: badge, error: badgeError } = await supabase
    .from("badges")
    .select("id, name, p_price, is_active")
    .eq("id", badge_id)
    .single();

  if (badgeError || !badge) {
    return NextResponse.json({ error: "Badge not found" }, { status: 404 });
  }

  // ─────────────────────────────────────────────
  // [PATCH 2] p_price 양수 검증
  // 음수이거나 0이면 구매 차단 (포인트 역방향 획득 방지)
  // ─────────────────────────────────────────────
  const p_price = badge.p_price;

  if (typeof p_price !== "number" || !Number.isFinite(p_price) || p_price <= 0) {
    return NextResponse.json(
      { error: "Invalid badge price. Price must be a positive number." },
      { status: 400 }
    );
  }

  if (!badge.is_active) {
    return NextResponse.json({ error: "This badge is not available." }, { status: 400 });
  }

  // ─────────────────────────────────────────────
  // 현재 유저 포인트 조회
  // ─────────────────────────────────────────────
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("points")
    .eq("id", session.user.id)
    .single();

  if (profileError || !profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  // ─────────────────────────────────────────────
  // [PATCH 3] 잔액 충분한지 체크
  // 포인트 부족 시 구매 차단
  // ─────────────────────────────────────────────
  const currentPoints: number = profile.points ?? 0;

  if (currentPoints < p_price) {
    return NextResponse.json(
      {
        error: "Insufficient points.",
        required: p_price,
        current: currentPoints,
        shortage: p_price - currentPoints,
      },
      { status: 402 }
    );
  }

  // ─────────────────────────────────────────────
  // 이미 보유 중인 뱃지인지 확인 (중복 구매 방지)
  // ─────────────────────────────────────────────
  const { data: existingBadge } = await supabase
    .from("user_badges")
    .select("id")
    .eq("user_id", session.user.id)
    .eq("badge_id", badge_id)
    .maybeSingle();

  if (existingBadge) {
    return NextResponse.json({ error: "Already owned." }, { status: 409 });
  }

  // ─────────────────────────────────────────────
  // 트랜잭션: 포인트 차감 + 뱃지 지급 (원자적 처리)
  // RPC를 사용해 race condition 방지
  // ─────────────────────────────────────────────
  const { error: rpcError } = await supabase.rpc("purchase_badge", {
    p_user_id: session.user.id,
    p_badge_id: badge_id,
    p_cost: p_price,
  });

  if (rpcError) {
    console.error("[purchase_badge RPC error]", rpcError);
    return NextResponse.json(
      { error: "Transaction failed. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    message: `'${badge.name}' 뱃지를 획득했습니다.`,
    spent: p_price,
    remaining: currentPoints - p_price,
  });
}
