"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { hasValidPublicSupabaseEnv, getPublicSupabaseEnv } from "@/lib/supabase-env";

const supabaseEnv = hasValidPublicSupabaseEnv() ? getPublicSupabaseEnv() : null;
const supabase = supabaseEnv
  ? createClient(supabaseEnv.url, supabaseEnv.anonKey)
  : null;

const TABLE_NAME = "point_requests";
const AMOUNT_COL = "amount";
const STATUS_COL = "status";
const STATUS_VAL = "approved";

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

function formatKRW(n: number) {
  if (n >= 10_000_000)
    return `${(n / 10_000_000).toFixed(1)}천만원`;
  if (n >= 1_000_000)
    return `${Math.floor(n / 10_000).toLocaleString("ko-KR")}만원`;
  if (n >= 10_000)
    return `${Math.floor(n / 10_000)}만 ${String(n % 10_000).padStart(4, "0").replace(/^0+/, "") || ""}원`.trim();
  return `${n.toLocaleString("ko-KR")}원`;
}

export default function PaymentBanner() {
  const [total, setTotal] = useState<number>(0);
  const [buyerCount, setBuyerCount] = useState<number>(0);
  const [flash, setFlash] = useState(false);
  const animatedTotal = useCountUp(total, 1800);

  useEffect(() => {
    if (!supabase) return;

    async function fetchTotal() {
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .select(`${AMOUNT_COL}, id`)
        .eq(STATUS_COL, STATUS_VAL)
        .gte(AMOUNT_COL, 1000);
      if (error) { console.error(error); return; }
      const sum = (data ?? []).reduce(
        (acc, row) => acc + (row[AMOUNT_COL] as number), 0
      );
      setTotal(sum);
      setBuyerCount(data?.length ?? 0);
    }
    fetchTotal();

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
          await fetchTotal();
          setFlash(true);
          setTimeout(() => setFlash(false), 800);
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  return (
    <>
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 9998,
          height: "44px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          background: flash ? "#1c2533" : "#111827",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          transition: "background 0.3s ease",
          fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "11px", fontWeight: 500, color: "rgba(255,255,255,0.55)" }}>
            누적 결제액
          </span>
          <span
            style={{
              fontSize: "15px",
              fontWeight: 700,
              letterSpacing: "-0.4px",
              color: "#fff",
              minWidth: "82px",
              textAlign: "center",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {formatKRW(animatedTotal)}
          </span>
          <div style={{ width: "1px", height: "12px", background: "rgba(255,255,255,0.16)" }} />
          <span
            style={{
              fontSize: "11px",
              fontWeight: 500,
              color: "rgba(255,255,255,0.55)",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {buyerCount}명 구매
          </span>
        </div>
      </div>
      {/* 상단 고정 바 자리 확보 (CountdownBanner가 비활성일 때도 동일 높이 유지) */}
      <div style={{ height: "44px" }} />
    </>
  );
}
