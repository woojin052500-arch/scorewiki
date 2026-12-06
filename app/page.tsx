import type { Metadata } from 'next'
import WikiPage from './wiki/page'

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
}

export default function HomePage() {
  return <WikiPage />
}
