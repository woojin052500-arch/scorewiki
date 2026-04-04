"use client";
import React, { useEffect, useRef } from "react";

interface Props {
  adUnit: string;
  width: number;
  height: number;
  style?: React.CSSProperties;
}

let scriptLoaded = false;

export default function KakaoAd({ adUnit, width, height, style }: Props) {
  const insRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!insRef.current) return;

    const loadAd = () => {
      if (!scriptLoaded) {
        scriptLoaded = true;
        const script = document.createElement("script");
        script.type = "text/javascript";
        script.src = "https://t1.daumcdn.net/kas/static/ba.min.js";
        script.async = true;
        document.head.appendChild(script);
      } else {
        try {
          const w = window as any;
          if (w.adfit) w.adfit.run();
        } catch (e) {}
      }
    };

    loadAd();
  }, [adUnit]);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        width: "100%",
        minHeight: `${height}px`,
        ...style,
      }}
    >
      <ins
        ref={insRef as any}
        className="kakao_ad_area"
        style={{ display: "none" }}
        data-ad-unit={adUnit}
        data-ad-width={String(width)}
        data-ad-height={String(height)}
      />
    </div>
  );
}
