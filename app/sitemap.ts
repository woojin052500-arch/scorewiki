import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'
import { fetchSitemapPosts } from '@/lib/wiki-meta'

// 1시간마다 다시 만들어 새 게시글이 자동으로 반영되게 한다.
export const revalidate = 3600

const STATIC_ROUTES: MetadataRoute.Sitemap = [
  { url: `${SITE_URL}/`, changeFrequency: 'daily', priority: 1 },
  { url: `${SITE_URL}/wiki`, changeFrequency: 'hourly', priority: 0.9 },
  { url: `${SITE_URL}/challenge`, changeFrequency: 'weekly', priority: 0.7 },
  { url: `${SITE_URL}/shop`, changeFrequency: 'weekly', priority: 0.7 },
  { url: `${SITE_URL}/shop/interview`, changeFrequency: 'weekly', priority: 0.7 },
  { url: `${SITE_URL}/shop/ai`, changeFrequency: 'weekly', priority: 0.6 },
  { url: `${SITE_URL}/shop/badges`, changeFrequency: 'weekly', priority: 0.5 },
  { url: `${SITE_URL}/terms`, changeFrequency: 'monthly', priority: 0.3 },
  { url: `${SITE_URL}/privacy`, changeFrequency: 'monthly', priority: 0.3 },
  { url: `${SITE_URL}/refund`, changeFrequency: 'monthly', priority: 0.3 },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await fetchSitemapPosts()

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_URL}/wiki/${post.id}`,
    lastModified: post.created_at ?? undefined,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  return [...STATIC_ROUTES, ...postRoutes]
}
