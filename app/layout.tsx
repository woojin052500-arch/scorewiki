import type { Metadata } from 'next'
import CountdownBanner from '@/components/CountdownBanner'
import BannedGuard from '@/components/BannedGuard'
import { P, FONT } from '@/lib/theme'
import { SITE_DESCRIPTION, SITE_KEYWORDS, SITE_NAME, SITE_TITLE, SITE_URL } from '@/lib/site'

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  alternateName: '스코어위키',
  url: `${SITE_URL}/`,
  description: SITE_DESCRIPTION,
  inLanguage: 'ko-KR',
  publisher: {
    '@type': 'Organization',
    name: SITE_NAME,
    url: `${SITE_URL}/`,
  },
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  authors: [{ name: '염우진' }],
  creator: '염우진',
  publisher: SITE_NAME,
  category: 'education',
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: 'ko_KR',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: [
      'E5TEsQNn_l2dxapkL1Vjq-2hWVeVh7csifgYXS1CUZo',
      'b0Re8bRLomPAxLK_kvgfXX3lUafJtuijBWUQxdNVnTw',
    ],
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
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#111827" />
        <link rel="icon" href="/favicon.ico" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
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
        <BannedGuard>
          {children}
        </BannedGuard>
      </body>
    </html>
  )
}
