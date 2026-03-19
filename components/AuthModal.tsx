'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

type Mode = 'login' | 'signup'

export default function AuthModal({ isOpen, onClose, onSuccess }: Props) {
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nickname, setNickname] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!isOpen) return null

  const handleSubmit = async () => {
    setError('')
    if (!email || !password) { setError('이메일과 비밀번호를 입력해주세요.'); return }
    if (mode === 'signup' && !nickname) { setError('닉네임을 입력해주세요.'); return }
    setLoading(true)
    try {
      if (mode === 'login') {
        const { error: e } = await supabase.auth.signInWithPassword({ email, password })
        if (e) throw e
      } else {
        const { error: e } = await supabase.auth.signUp({
          email, password,
          options: { data: { nickname } }
        })
        if (e) throw e
      }
      onSuccess()
      onClose()
    } catch (e: any) {
      setError(e.message || '오류가 발생했어요.')
    } finally {
      setLoading(false)
    }
  }

  const handleSocial = async (provider: 'google' | 'kakao') => {
    await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` }
    })
  }

  const inputStyle = {
    width: '100%', background: '#f2f4f6', border: '1.5px solid #e5e8eb',
    borderRadius: '10px', padding: '12px 14px', fontSize: '14px',
    color: '#191f28', fontFamily: 'inherit', outline: 'none',
  }

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 70,
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{ background: '#fff', borderRadius: '20px', padding: '32px 28px',
        width: '100%', maxWidth: '360px', position: 'relative' }}>

        {/* 닫기 */}
        <button onClick={onClose} style={{ position: 'absolute', top: '18px', right: '18px',
          width: '28px', height: '28px', border: 'none', background: '#f2f4f6',
          borderRadius: '8px', cursor: 'pointer', fontSize: '13px', color: '#8b95a1' }}>
          ✕
        </button>

        {/* 로고 */}
        <div style={{ textAlign: 'center', marginBottom: '4px', fontSize: '20px',
          fontWeight: 800, letterSpacing: '-0.6px' }}>
          Score<span style={{ color: '#3182f6' }}>Wiki</span>
        </div>
        <div style={{ textAlign: 'center', fontSize: '12px', color: '#8b95a1', marginBottom: '20px' }}>
          {mode === 'login' ? '합격 족보를 함께 만들어가요.' : '지금 가입하고 족보를 공유하세요.'}
        </div>

        {/* 탭 */}
        <div style={{ display: 'flex', background: '#f2f4f6', borderRadius: '10px',
          padding: '3px', gap: '3px', marginBottom: '20px' }}>
          {(['login', 'signup'] as Mode[]).map(m => (
            <button key={m} onClick={() => { setMode(m); setError('') }}
              style={{ flex: 1, height: '34px', border: 'none', borderRadius: '8px',
                fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                background: mode === m ? '#fff' : 'transparent',
                color: mode === m ? '#191f28' : '#8b95a1',
                boxShadow: mode === m ? '0 1px 4px rgba(0,0,0,0.08)' : 'none' }}>
              {m === 'login' ? '로그인' : '회원가입'}
            </button>
          ))}
        </div>

        {/* 닉네임 (회원가입) */}
        {mode === 'signup' && (
          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#8b95a1', marginBottom: '6px' }}>닉네임</div>
            <input value={nickname} onChange={e => setNickname(e.target.value)}
              placeholder="예) 과학고준비생" maxLength={12} style={inputStyle} />
          </div>
        )}

        {/* 이메일 */}
        <div style={{ marginBottom: '12px' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#8b95a1', marginBottom: '6px' }}>이메일</div>
          <input value={email} onChange={e => setEmail(e.target.value)}
            type="email" placeholder="example@email.com" style={inputStyle} />
        </div>

        {/* 비밀번호 */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{ fontSize: '12px', fontWeight: 600, color: '#8b95a1', marginBottom: '6px' }}>비밀번호</div>
          <input value={password} onChange={e => setPassword(e.target.value)}
            type="password" placeholder="8자 이상" style={inputStyle}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
        </div>

        {error && <div style={{ fontSize: '12px', color: '#f04452', marginBottom: '10px' }}>{error}</div>}

        {/* 제출 */}
        <button onClick={handleSubmit} disabled={loading}
          style={{ width: '100%', height: '48px', background: loading ? '#e5e8eb' : '#3182f6',
            color: loading ? '#8b95a1' : '#fff', border: 'none', borderRadius: '12px',
            fontSize: '14px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit', marginBottom: '12px' }}>
          {loading ? '처리 중...' : mode === 'login' ? '로그인' : '가입하기'}
        </button>

        {/* 소셜 구분선 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px',
          margin: '4px 0 12px', fontSize: '11px', color: '#8b95a1' }}>
          <div style={{ flex: 1, height: '1px', background: '#e5e8eb' }} />
          <span>또는</span>
          <div style={{ flex: 1, height: '1px', background: '#e5e8eb' }} />
        </div>

        {/* Google */}
        <button onClick={() => handleSocial('google')}
          style={{ width: '100%', height: '44px', background: '#fff', border: '1px solid #e5e8eb',
            borderRadius: '10px', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
            fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: '8px', marginBottom: '8px', color: '#4e5968' }}>
          <svg width="16" height="16" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Google로 계속하기
        </button>

        {/* 카카오 */}
        <button onClick={() => handleSocial('kakao')}
          style={{ width: '100%', height: '44px', background: '#FEE500', border: 'none',
            borderRadius: '10px', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
            fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: '8px', color: '#3C1E1E' }}>
          <svg width="16" height="16" viewBox="0 0 24 24">
            <path fill="#3C1E1E" d="M12 3C6.48 3 2 6.56 2 10.92c0 2.75 1.73 5.17 4.36 6.6L5.2 21l4.5-2.97c.75.1 1.53.16 2.3.16 5.52 0 10-3.56 10-7.92C22 6.56 17.52 3 12 3z"/>
          </svg>
          카카오로 계속하기
        </button>
      </div>
    </div>
  )
}
