import type { Metadata } from 'next'
import PaymentBanner from '@/components/PaymentBanner'
import CountdownBanner from '@/components/CountdownBanner'
import BannedGuard from '@/components/BannedGuard'
import { P, FONT } from '@/lib/theme'

export const metadata: Metadata = {
  title: 'ScoreWiki - 고등학교 입시 족보 공유',
  description: '과학고, 외국어고, 국제고, 자사고 면접 질문, 내신 컷, 합격 팁을 공유하는 입시 커뮤니티',
  keywords: '과학고, 외국어고, 국제고, 자사고, 특목고, 입시, 면접, 내신, 합격, 족보',
  authors: [{ name: '염우진' }],
  openGraph: {
    title: 'ScoreWiki - 고등학교 입시 족보 공유',
    description: '과학고, 외국어고, 국제고, 자사고 면접 질문, 내신 컷, 합격 팁을 공유하는 입시 커뮤니티',
    url: 'https://scorewiki.vercel.app',
    siteName: 'ScoreWiki',
    locale: 'ko_KR',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'ScoreWiki - 고등학교 입시 족보 공유',
    description: '과학고, 외국어고, 국제고, 자사고 면접 질문, 내신 컷, 합격 팁을 공유하는 입시 커뮤니티',
  },
  metadataBase: new URL('https://scorewiki.vercel.app'),
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <head>
        <meta name="google-site-verification" content="E5TEsQNn_l2dxapkL1Vjq-2hWVeVh7csifgYXS1CUZo" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#111827" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body
        style={{
          margin: 0,
          padding: 0,
          background: P.bg,
          color: P.ink,
          fontFamily: FONT,
          WebkitFontSmoothing: 'antialiased',
        }}
      >
        <CountdownBanner />
        <PaymentBanner />
        <BannedGuard>
          {children}
        </BannedGuard>
      </body>
    </html>
  )
}
