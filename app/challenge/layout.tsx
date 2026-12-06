import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/site'

export const metadata: Metadata = pageMetadata({
  title: '챌린지 방',
  description:
    '포인트를 걸고 겨루는 학습 챌린지 방 목록입니다. 방을 만들거나 참가해 보세요.',
  path: '/challenge',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
