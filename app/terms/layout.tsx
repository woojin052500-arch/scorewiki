import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/site'

export const metadata: Metadata = pageMetadata({
  title: '이용약관',
  description:
    '스코어위키 서비스 이용 조건과 회원의 권리·의무를 안내합니다.',
  path: '/terms',
})

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
