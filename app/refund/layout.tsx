import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/site'

export const metadata: Metadata = pageMetadata({
  title: '환불정책',
  description:
    '포인트 충전과 유료 콘텐츠의 환불 기준을 안내합니다.',
  path: '/refund',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
