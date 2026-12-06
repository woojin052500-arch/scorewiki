import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/site'

export const metadata: Metadata = pageMetadata({
  title: 'AI 학습 도구',
  description:
    'AI 예상 면접 질문, 자소서 첨삭, 맞춤 학습 플랜, 오답노트 분석을 포인트로 이용합니다.',
  path: '/shop/ai',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
