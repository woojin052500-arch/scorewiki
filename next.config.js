/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=()',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              // Next.js 인라인 스크립트 허용
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://t1.daumcdn.net https://ka-f.kakao.com",
              // Supabase + 카카오 AdFit API
              "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://ka-f.kakao.com https://analytics.google.com",
              // 이미지
              "img-src 'self' data: blob: https://*.supabase.co https://kakaocdn.net",
              // 스타일
              "style-src 'self' 'unsafe-inline'",
              // 폰트
              "font-src 'self' data:",
              // iframe (카카오 광고)
              "frame-src https://ka-f.kakao.com",
              // 카카오 AdFit worker
              "worker-src 'self' blob:",
            ].join('; '),
          },
        ],
      },
    ]
  },
}

module.exports = nextConfig
