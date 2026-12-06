import type { Metadata } from 'next'

// 사이트 공통 SEO 상수. NEXT_PUBLIC_SITE_URL 이 없으면 운영 도메인을 쓴다.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://scorewiki.vercel.app'
).replace(/\/+$/, '')

export const SITE_NAME = 'ScoreWiki'

export const SITE_TITLE = 'ScoreWiki: 특목고·자사고 입시 족보와 면접 후기'

export const SITE_DESCRIPTION =
  '과학고·외고·국제고·자사고 면접 질문과 내신 컷, 합격 후기를 재학생이 직접 올리는 고입 정보 커뮤니티.'

export const SITE_KEYWORDS = [
  '특목고', '자사고', '외고', '과학고', '영재고', '국제고', '고입', '고등학교 입시',
  '입시 족보', '면접 후기', '면접 질문', '내신 컷', '합격 후기', 'ScoreWiki', '스코어위키',
]

export function pageMetadata(opts: {
  title: string
  description: string
  path: string
}): Metadata {
  const url = absoluteUrl(opts.path)
  const fullTitle = `${opts.title} | ${SITE_NAME}`
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url },
    openGraph: {
      title: fullTitle,
      description: opts.description,
      url,
      siteName: SITE_NAME,
      locale: 'ko_KR',
      type: 'website',
    },
    twitter: {
      card: 'summary',
      title: fullTitle,
      description: opts.description,
    },
  }
}

export function absoluteUrl(path = '/') {
  if (/^https?:\/\//.test(path)) return path
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}
