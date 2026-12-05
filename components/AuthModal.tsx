'use client'
import React, { useState } from 'react'
import { X } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { P, R, SHADOW } from '@/lib/theme'

interface Props {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}

type Mode = 'login' | 'signup'

function validatePassword(pw: string): string {
  if (pw.length < 8) return '비밀번호는 8자 이상이어야 해요.'
  if (/[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(pw)) return '비밀번호에 한글은 사용할 수 없어요.'
  if (!/^[a-zA-Z0-9!@]*$/.test(pw)) return '특수문자는 ! 와 @ 만 사용 가능해요.'
  return ''
}

export default function AuthModal({ isOpen, onClose, onSuccess }: Props) {
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [nickname, setNickname] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [showPrivacy, setShowPrivacy] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [pwError, setPwError] = useState('')

  if (!isOpen) return null

  const handlePasswordChange = (val: string) => {
    setPassword(val)
    if (mode === 'signup') setPwError(validatePassword(val))
  }

  const handleSubmit = async () => {
    setError('')
    if (!email || !password) { setError('이메일과 비밀번호를 입력해주세요.'); return }
    if (mode === 'signup') {
      if (!nickname) { setError('닉네임을 입력해주세요.'); return }
      if (!agreed) { setError('개인정보 수집에 동의해주세요.'); return }
      const pwErr = validatePassword(password)
      if (pwErr) { setError(pwErr); return }
    }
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
      onSuccess(); onClose()
    } catch (e: any) {
      setError(e.message || '오류가 발생했어요.')
    } finally {
      setLoading(false)
    }
  }

  const handleSocial = async (provider: 'google') => {
    await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` }
    })
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', boxSizing: 'border-box', background: P.fill,
    border: `1px solid ${P.line}`, borderRadius: R.md, padding: '12px 13px',
    fontSize: '13.5px', color: P.ink, fontFamily: 'inherit', outline: 'none', display: 'block',
  }
  const labelStyle: React.CSSProperties = {
    fontSize: '11.5px', fontWeight: 600, color: P.sub, marginBottom: '6px',
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(17,24,39,0.44)', zIndex: 70,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
    }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: P.surface, borderRadius: '18px', padding: '30px 26px 26px',
        width: '100%', maxWidth: '372px', position: 'relative',
        maxHeight: '90vh', overflowY: 'auto', boxShadow: SHADOW.pop,
      }}>

        <button onClick={onClose} aria-label="닫기"
          style={{
            position: 'absolute', top: '16px', right: '16px',
            width: '28px', height: '28px', border: 'none', background: 'transparent',
            borderRadius: R.sm, cursor: 'pointer', color: P.mute,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
          <X size={16} strokeWidth={1.8} />
        </button>

        <div style={{
          fontSize: '19px', fontWeight: 800, letterSpacing: '-0.7px', color: P.ink,
          marginBottom: '5px',
        }}>
          Score<span style={{ color: P.faint, fontWeight: 700 }}>Wiki</span>
        </div>
        <div style={{ fontSize: '12px', color: P.mute, marginBottom: '24px' }}>
          {mode === 'login' ? '합격 족보를 함께 만들어가요.' : '지금 가입하고 족보를 공유하세요.'}
        </div>

        <div style={{
          display: 'flex', background: P.fillStrong, borderRadius: R.md,
          padding: '3px', gap: '3px', marginBottom: '22px',
        }}>
          {(['login', 'signup'] as Mode[]).map(m => (
            <button key={m} onClick={() => { setMode(m); setError(''); setPwError('') }}
              style={{
                flex: 1, height: '34px', border: 'none', borderRadius: '7px',
                fontSize: '12.5px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                background: mode === m ? P.surface : 'transparent',
                color: mode === m ? P.ink : P.mute,
                boxShadow: mode === m ? '0 1px 2px rgba(17,24,39,0.08)' : 'none',
              }}>
              {m === 'login' ? '로그인' : '회원가입'}
            </button>
          ))}
        </div>

        {mode === 'signup' && (
          <div style={{ marginBottom: '14px' }}>
            <div style={labelStyle}>닉네임</div>
            <input value={nickname} onChange={e => setNickname(e.target.value)}
              placeholder="예) 과학고준비생" maxLength={12} style={inputStyle} />
          </div>
        )}

        <div style={{ marginBottom: '14px' }}>
          <div style={labelStyle}>이메일</div>
          <input value={email} onChange={e => setEmail(e.target.value)}
            type="email" placeholder="example@email.com" style={inputStyle} />
        </div>

        <div style={{ marginBottom: mode === 'signup' ? '6px' : '18px' }}>
          <div style={labelStyle}>비밀번호</div>
          <input value={password} onChange={e => handlePasswordChange(e.target.value)}
            type="password" placeholder="8자 이상, 영문+숫자" style={inputStyle}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
        </div>

        {mode === 'signup' && (
          <div style={{
            fontSize: '11px', color: pwError ? P.danger : P.mute,
            marginBottom: '16px', minHeight: '15px',
          }}>
            {pwError || '특수문자는 ! 와 @ 만 사용 가능해요.'}
          </div>
        )}

        {mode === 'signup' && (
          <div style={{
            background: P.fill, borderRadius: R.md, padding: '12px 13px', marginBottom: '16px',
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '8px' }}>
              <input type="checkbox" id="agree" checked={agreed} onChange={e => setAgreed(e.target.checked)}
                style={{ marginTop: '2px', cursor: 'pointer', accentColor: P.ink }} />
              <label htmlFor="agree" style={{
                fontSize: '11.5px', color: P.body, cursor: 'pointer', lineHeight: 1.55,
              }}>
                <span style={{ color: P.danger, fontWeight: 700 }}>[필수]</span> 개인정보 수집 및 이용에 동의합니다.
              </label>
            </div>
            <button onClick={() => setShowPrivacy(!showPrivacy)}
              style={{
                fontSize: '11px', color: P.sub, border: 'none', background: 'transparent',
                cursor: 'pointer', padding: 0, textDecoration: 'underline', textUnderlineOffset: '2px',
              }}>
              {showPrivacy ? '접기' : '개인정보처리방침 보기'}
            </button>
            {showPrivacy && (
              <div style={{
                marginTop: '8px', fontSize: '11px', color: P.mute, lineHeight: 1.7,
                maxHeight: '120px', overflowY: 'auto', background: P.surface,
                borderRadius: '8px', padding: '10px', border: `1px solid ${P.line}`,
              }}>
                <strong style={{ color: P.sub }}>수집 항목:</strong> 이메일, 닉네임<br />
                <strong style={{ color: P.sub }}>수집 목적:</strong> 회원 식별 및 서비스 제공<br />
                <strong style={{ color: P.sub }}>보유 기간:</strong> 회원 탈퇴 시까지<br />
                <strong style={{ color: P.sub }}>제3자 제공:</strong> 없음<br /><br />
                본 서비스는 ScoreWiki가 운영하며, 수집된 정보는 서비스 제공 목적 외로 사용되지 않습니다.
              </div>
            )}
          </div>
        )}

        {error && <div style={{ fontSize: '11.5px', color: P.danger, marginBottom: '10px' }}>{error}</div>}

        <button onClick={handleSubmit} disabled={loading}
          style={{
            width: '100%', height: '48px',
            background: loading ? P.fillStrong : P.ink,
            color: loading ? P.mute : '#fff', border: 'none', borderRadius: R.md,
            fontSize: '13.5px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
            fontFamily: 'inherit', marginBottom: '16px', boxSizing: 'border-box',
          }}>
          {loading ? '처리 중...' : mode === 'login' ? '로그인' : '가입하기'}
        </button>

        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          margin: '0 0 14px', fontSize: '11px', color: P.mute,
        }}>
          <div style={{ flex: 1, height: '1px', background: P.hairline }} />
          <span>또는</span>
          <div style={{ flex: 1, height: '1px', background: P.hairline }} />
        </div>

        <button onClick={() => handleSocial('google')}
          style={{
            width: '100%', height: '44px', background: P.surface, border: `1px solid ${P.line}`,
            borderRadius: R.md, fontSize: '12.5px', fontWeight: 600, cursor: 'pointer',
            fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: '8px', color: P.body, boxSizing: 'border-box',
          }}>
          <svg width="16" height="16" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Google로 계속하기
        </button>
      </div>
    </div>
  )
}
