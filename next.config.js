/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options',         value: 'DENY' },
          { key: 'X-Content-Type-Options',   value: 'nosniff' },
          { key: 'Referrer-Policy',          value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy',       value: 'camera=(), microphone=(), geolocation=(), payment=()' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://t1.daumcdn.net https://t1.kakaocdn.net https://ka-f.kakao.com",
              "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://ka-f.kakao.com https://t1.kakaocdn.net https://t1.daumcdn.net https://serv.ds.kakao.com https://*.kakao.com",
              "img-src 'self' data: blob: https://*.supabase.co https://*.kakaocdn.net https://*.daumcdn.net",
              "style-src 'self' 'unsafe-inline'",
              "font-src 'self' data:",
              "frame-src https://ka-f.kakao.com https://*.kakaocdn.net https://*.daumcdn.net https://t1.daumcdn.net",
              "worker-src 'self' blob:",
            ].join('; '),
          },
        ],
      },
      {
        source: '/api/(.*)',
        headers: [
          { key: 'Access-Control-Allow-Origin',  value: 'https://scorewiki.vercel.app' },
          { key: 'Access-Control-Allow-Methods', value: 'POST, OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type, Authorization' },
          { key: 'Access-Control-Max-Age',       value: '86400' },
        ],
      },
    ]
  },
}

module.exports = nextConfig
