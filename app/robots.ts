import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // 관리자·인증·결제 API·개인 포인트/프로필 편집은 크롤링 대상이 아니다.
        disallow: ['/api/', '/auth/', '/admin', '/points', '/profile/customize'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
