import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'
import { fetchPostMeta } from '@/lib/wiki-meta'

const CATEGORY_LABEL: Record<string, string> = {
  면접: '면접 질문과 후기',
  내신: '내신 컷',
  팁: '합격 팁',
  합격후기: '합격 후기',
  학교자랑: '학교 이야기',
  오늘의질문: '오늘의 질문',
  잡담: '이야기',
}

function toExcerpt(content: string | null, maxLength = 110) {
  if (!content) return ''
  const text = content
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!text) return ''
  return text.length > maxLength ? `${text.slice(0, maxLength).trim()}…` : text
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const path = `/wiki/${params.id}`
  const post = await fetchPostMeta(params.id)

  if (!post) {
    const fallbackDescription =
      '과학고·외고·국제고·자사고 면접 질문과 내신 컷, 합격 후기를 공유하는 고입 정보 커뮤니티.'
    return {
      title: '입시 족보',
      description: fallbackDescription,
      alternates: { canonical: `${SITE_URL}${path}` },
      robots: { index: false, follow: true },
      openGraph: {
        title: '입시 족보 | ScoreWiki',
        description: fallbackDescription,
        url: `${SITE_URL}${path}`,
        siteName: 'ScoreWiki',
        locale: 'ko_KR',
        type: 'article',
      },
    }
  }

  const school = (post.school_name ?? '').trim() || '고등학교'
  const category = (post.category ?? '').trim() || '입시'
  const label = CATEGORY_LABEL[category] ?? category
  const title = `${school} ${label}`

  // 유료(입시) 게시글 본문은 포인트로 열람하는 내용이라 설명에 넣지 않는다.
  const isFreePost = post.board === '자유'
  const excerpt = isFreePost ? toExcerpt(post.content) : ''
  const description = excerpt
    ? `${school} ${category} · ${excerpt}`
    : `${school} ${category} 정보를 재학생이 직접 공유했습니다. 스코어위키에서 전체 내용을 확인하세요.`

  return {
    title,
    description,
    keywords: [school, `${school} ${category}`, `${school} 면접`, '입시 족보', '고입'],
    alternates: { canonical: `${SITE_URL}${path}` },
    openGraph: {
      title: `${title} | ScoreWiki`,
      description,
      url: `${SITE_URL}${path}`,
      siteName: 'ScoreWiki',
      locale: 'ko_KR',
      type: 'article',
      publishedTime: post.created_at ?? undefined,
    },
    twitter: {
      card: 'summary',
      title: `${title} | ScoreWiki`,
      description,
    },
  }
}

export default function WikiPostLayout({ children }: { children: React.ReactNode }) {
  return children
}
