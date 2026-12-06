import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/site'

export const metadata: Metadata = pageMetadata({
  title: '입시 족보 전체보기: 학교별 면접·내신·합격 후기',
  description:
    '과학고·외고·국제고·자사고 재학생이 올린 면접 질문, 내신 컷, 합격 팁을 학교별로 모아 봅니다. 자유게시판은 로그인 없이도 볼 수 있어요.',
  path: '/wiki',
})

export default function WikiLayout({ children }: { children: React.ReactNode }) {
  return children
}
