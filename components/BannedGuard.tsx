// components/BannedGuard.tsx
// 앱 최상단에서 is_banned 체크 후 차단 화면 표시

'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function BannedGuard({ children }: { children: React.ReactNode }) {
  const [isBanned, setIsBanned] = useState(false)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    const check = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { setChecked(true); return }

      const { data: profile } = await supabase
        .from('profiles').select('is_banned').eq('id', user.id).single()

      if (profile?.is_banned) {
        setIsBanned(true)
      }
      setChecked(true)
    }
    check()

    // 로그인/로그아웃 시 재체크
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      check()
    })
    return () => subscription.unsubscribe()
  }, [])

  if (!checked) return null

  if (isBanned) return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex',
      alignItems: 'center', justifyContent: 'center', padding: '20px',
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif" }}>
      <div style={{ maxWidth: '360px', width: '100%', textAlign: 'center' }}>
        <div style={{ width: '72px', height: '72px', borderRadius: '20px',
          background: '#fff1f2', border: '2px solid #fecaca',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '32px', margin: '0 auto 20px' }}>
          🚫
        </div>
        <div style={{ fontSize: '20px', fontWeight: 900, color: '#191f28',
          marginBottom: '10px', letterSpacing: '-0.3px' }}>
          서비스 이용이 중지되었습니다
        </div>
        <div style={{ fontSize: '14px', color: '#8b95a1', lineHeight: 1.8,
          marginBottom: '24px' }}>
          운영 정책 위반으로 인해<br/>
          서비스 사용이 일시 중지되었습니다.<br/>
          문의사항은 아래 이메일로 연락해주세요.
        </div>
        <a href="mailto:woojin052501@gmail.com"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px',
            height: '44px', padding: '0 20px', borderRadius: '10px',
            background: '#191f28', color: '#fff', fontSize: '13px', fontWeight: 700,
            textDecoration: 'none' }}>
          ✉️ woojin052501@gmail.com
        </a>
        <div style={{ marginTop: '16px' }}>
          <button onClick={() => supabase.auth.signOut()}
            style={{ fontSize: '12px', color: '#8b95a1', background: 'none',
              border: 'none', cursor: 'pointer', fontFamily: 'inherit',
              textDecoration: 'underline' }}>
            로그아웃
          </button>
        </div>
        <div style={{ marginTop: '24px', fontSize: '11px', color: '#c7cdd4' }}>
          ScoreWiki · WJedulab
        </div>
      </div>
    </div>
  )

  return <>{children}</>
}
