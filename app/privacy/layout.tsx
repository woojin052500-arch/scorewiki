import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/site'

export const metadata: Metadata = pageMetadata({
  title: '개인정보처리방침',
  description:
    '스코어위키가 수집하는 정보와 이용 목적, 보관 기간, 이용자 권리를 안내합니다.',
  path: '/privacy',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
