"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { TrendingUp, Zap, Users } from "lucide-react";

// ─────────────────────────────────────────
// ⚙️  환경변수 — .env.local에 맞게 수정
// ─────────────────────────────────────────
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// ─────────────────────────────────────────
// 📌 수정 포인트
//   TABLE_NAME  : 결제 테이블 이름
//   AMOUNT_COL  : 금액 컬럼 이름
//   STATUS_COL  : 승인 상태 컬럼 이름
//   STATUS_VAL  : 승인 상태 값
// ─────────────────────────────────────────
const TABLE_NAME = "payments";
const AMOUNT_COL = "amount";
const STATUS_COL = "status";
const STATUS_VAL = "approved";

// ─────────────────────────────────────────
// 카운트업 훅
// ─────────────────────────────────────────
function useCountUp(target: number, duration = 1600) {
  const [display, setDisplay] = useState(target);
  const prev = useRef(target);

  useEffect(() => {
    const from = prev.current;
    const diff = target - from;
    if (diff === 0) return;

    const start = performance.now();
    let raf: number;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      // easeOutExpo
      const ease = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setDisplay(Math.round(from + diff * ease));
      if (t < 1) raf = requestAnimationFrame(tick);
      else prev.current = target;
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return display;
}

// ─────────────────────────────────────────
// 숫자 포맷 (원화)
// ─────────────────────────────────────────
function formatKRW(n: number) {
  if (n >= 10_000_000) return `${(n / 10_000_000).toFixed(1)}천만원`;
  if (n >= 1_000_000)  return `${(n / 10_000).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}만원`;
  if (n >= 10_000)     return `${Math.floor(n / 10_000)}만 ${(n % 10_000).toString().padStart(4,"0").replace(/^0+/,"") || ""}원`.trim();
  return `${n.toLocaleString("ko-KR")}원`;
}

// ─────────────────────────────────────────
// 메인 컴포넌트
// ─────────────────────────────────────────
export default function PaymentBanner() {
  const [total, setTotal] = useState<number>(0);
  const [buyerCount, setBuyerCount] = useState<number>(0);
  const [flash, setFlash] = useState(false);
  const animatedTotal = useCountUp(total, 1800);

  // ── 초기 로드 + 실시간 구독 ──
  useEffect(() => {
    // 1) 최초 합산 조회
    async function fetchTotal() {
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .select(`${AMOUNT_COL}, id`)
        .eq(STATUS_COL, STATUS_VAL)
        .gte(AMOUNT_COL, 5000); // 최소 5,000원 이상만

      if (error) { console.error(error); return; }

      const sum = (data ?? []).reduce((acc, row) => acc + (row[AMOUNT_COL] as number), 0);
      setTotal(sum);
      setBuyerCount(data?.length ?? 0);
    }
    fetchTotal();

    // 2) 실시간 INSERT/UPDATE 구독
    const channel = supabase
      .channel("payment-banner-realtime")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: TABLE_NAME,
          filter: `${STATUS_COL}=eq.${STATUS_VAL}`,
        },
        async () => {
          // 변경 감지 시 재집계
          await fetchTotal();
          // 번쩍 효과
          setFlash(true);
          setTimeout(() => setFlash(false), 800);
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  return (
    <>
      {/* ── 배너 본체 ── */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 9999,
          height: "44px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          background: flash
            ? "linear-gradient(90deg,#fde047,#fb923c,#fde047)"
            : "linear-gradient(90deg,#0f0f0f 0%,#1a1000 40%,#140800 60%,#0f0f0f 100%)",
          borderBottom: "1px solid rgba(251,191,36,0.25)",
          boxShadow: flash
            ? "0 0 30px rgba(251,191,36,0.8)"
            : "0 2px 20px rgba(0,0,0,0.6)",
          transition: "background 0.3s ease, box-shadow 0.3s ease",
          fontFamily: "'Noto Sans KR','Apple SD Gothic Neo',sans-serif",
        }}
      >
        {/* 배경 글로우 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "radial-gradient(ellipse 60% 200% at 50% 50%, rgba(251,191,36,0.08) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />

        {/* 콘텐츠 */}
        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            zIndex: 1,
          }}
        >
          {/* 아이콘 */}
          <TrendingUp
            size={14}
            style={{
              color: flash ? "#000" : "#4ade80",
              filter: flash ? "none" : "drop-shadow(0 0 6px #4ade80)",
              flexShrink: 0,
            }}
          />

          {/* 라벨 */}
          <span
            style={{
              fontSize: "12px",
              fontWeight: 700,
              color: flash ? "rgba(0,0,0,0.7)" : "rgba(255,255,255,0.45)",
              letterSpacing: "0.04em",
              flexShrink: 0,
            }}
          >
            누적 결제액
          </span>

          {/* 금액 */}
          <span
            style={{
              fontSize: "16px",
              fontWeight: 900,
              color: flash ? "#000" : "#fde047",
              textShadow: flash ? "none" : "0 0 14px rgba(253,224,71,0.6)",
              letterSpacing: "-0.5px",
              transition: "color 0.3s",
              minWidth: "90px",
              textAlign: "center",
            }}
          >
            {formatKRW(animatedTotal)}
          </span>

          {/* 구분선 */}
          <div
            style={{
              width: "1px",
              height: "14px",
              background: flash ? "rgba(0,0,0,0.2)" : "rgba(255,255,255,0.15)",
              flexShrink: 0,
            }}
          />

          {/* 구매자 수 */}
          <div style={{ display: "flex", alignItems: "center", gap: "4px", flexShrink: 0 }}>
            <Users
              size={12}
              style={{ color: flash ? "rgba(0,0,0,0.6)" : "rgba(255,255,255,0.4)" }}
            />
            <span
              style={{
                fontSize: "12px",
                fontWeight: 700,
                color: flash ? "rgba(0,0,0,0.7)" : "rgba(255,255,255,0.45)",
              }}
            >
              {buyerCount}명 구매
            </span>
          </div>

          {/* Zap 아이콘 */}
          <Zap
            size={13}
            style={{
              color: flash ? "#000" : "#fb923c",
              filter: flash ? "none" : "drop-shadow(0 0 5px #fb923c)",
              flexShrink: 0,
            }}
          />
        </div>

        {/* 흐르는 반짝임 효과 */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage:
              "linear-gradient(90deg, transparent 0%, rgba(251,191,36,0.07) 50%, transparent 100%)",
            backgroundSize: "200% 100%",
            animation: "shimmer 3s linear infinite",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* 배너 높이만큼 body 밀기 */}
      <div style={{ height: "44px" }} />

      {/* 애니메이션 정의 */}
      <style>{`
        @keyframes shimmer {
          0%   { background-position: -200% 0; }
          100% { background-position:  200% 0; }
        }
      `}</style>
    </>
  );
}
