import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/site'

export const metadata: Metadata = pageMetadata({
  title: '학습 상점: AI 면접·자소서·학습 자료',
  description:
    '포인트로 AI 예상 면접 질문, 자소서 첨삭, 학습 플랜, 오답노트 분석 같은 고입 준비 자료를 받아보세요.',
  path: '/shop',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
