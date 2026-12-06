import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/site'

export const metadata: Metadata = pageMetadata({
  title: 'AI 모의면접',
  description:
    '학교와 자소서를 넣으면 AI가 예상 면접 질문을 만들어 주는 모의면접입니다.',
  path: '/shop/interview',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
