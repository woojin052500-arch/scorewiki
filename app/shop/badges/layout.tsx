import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/site'

export const metadata: Metadata = pageMetadata({
  title: '뱃지 상점',
  description:
    '포인트로 프로필 뱃지를 사고 장착해 스코어위키에서 나를 드러내 보세요.',
  path: '/shop/badges',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
