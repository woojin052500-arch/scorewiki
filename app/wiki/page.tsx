'use client'
import { useEffect, useState, useCallback } from 'react'
import { supabase, getIsAdmin } from '@/lib/supabase'
import AuthModal from '@/components/AuthModal'
import WikiList from '@/components/WikiList'
import WikiPostForm from '@/components/WikiPostForm'
import KakaoAd from '@/components/KakaoAd'
import RankingBoard from '@/components/RankingBoard'
import AdminPanel from '@/components/AdminPanel'
import NoticePopup from '@/components/NoticePopup'

const STORAGE_KEY = 'scorewiki_unlocked'
const TABS = ['전체', '면접', '내신', '팁'] as const

export default function WikiPage() {
  const [user, setUser] = useState<any>(null)
  const [search, setSearch] = useState('')
  const [activeTab, setActiveTab] = useState('전체')
  const [sort, setSort] = useState<'recent' | 'likes'>('recent')
  const [isUnlocked, setIsUnlocked] = useState(true) // 디버그용 true
  const [authOpen, setAuthOpen] = useState(false)
  const [postOpen, setPostOpen] = useState(false)
  const [listKey, setListKey] = useState(0)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null)
    })
    setIsUnlocked(localStorage.getItem(STORAGE_KEY) === 'true')
    getIsAdmin().then(setIsAdmin)
    return () => subscription.unsubscribe()
  }, [])

  const handlePostOpen = () => {
    if (!user) { setAuthOpen(true); return }
    setPostOpen(true)
  }

  const handleSuccess = useCallback(() => {
    setIsUnlocked(true)
    localStorage.setItem(STORAGE_KEY, 'true')
    setListKey(k => k + 1)
  }, [])

  const initials = (user?.user_metadata?.nickname?.[0] ?? user?.email?.[0] ?? 'U').toUpperCase()
  const displayName = user?.user_metadata?.nickname ?? user?.email?.split('@')[0] ?? ''

  return (
    <div style={{ minHeight: '100vh', background: '#f2f4f6', fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif" }}>

      {/* NAV */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', height: '56px',
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: '12px',
        position: 'sticky', top: 0, zIndex: 50 }}>
        <span style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '-0.8px', flex: 1 }}>
          Score<span style={{ color: '#3182f6' }}>Wiki</span>
        </span>
        {user ? (
          <div style={{ position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
              onClick={() => setUserMenuOpen(v => !v)}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#3182f6',
                color: '#fff', fontSize: '12px', fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {initials}
              </div>
              {!isMobile && <span style={{ fontSize: '13px', fontWeight: 600 }}>{displayName}</span>}
            </div>
            {userMenuOpen && (
              <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                background: '#fff', border: '1px solid #e5e8eb', borderRadius: '12px',
                minWidth: '160px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', overflow: 'hidden', zIndex: 100 }}>
                <div style={{ padding: '11px 14px', fontSize: '12px', color: '#8b95a1',
                  borderBottom: '1px solid #f2f4f6' }}>{user.email}</div>
                <button onClick={() => { supabase.auth.signOut(); setUserMenuOpen(false) }}
                  style={{ width: '100%', padding: '11px 14px', border: 'none',
                    background: 'transparent', fontSize: '13px', color: '#f04452',
                    cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>
                  로그아웃
                </button>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => setAuthOpen(true)}
              style={{ height: '36px', padding: '0 14px', borderRadius: '8px', border: '1px solid #e5e8eb',
                background: 'transparent', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                color: '#4e5968', fontFamily: 'inherit' }}>
              로그인
            </button>
            <button onClick={() => setAuthOpen(true)}
              style={{ height: '36px', padding: '0 14px', borderRadius: '8px', border: 'none',
                background: '#3182f6', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                color: '#fff', fontFamily: 'inherit' }}>
              회원가입
            </button>
          </div>
        )}
      </nav>

      {/* 모바일 카테고리 탭 */}
      {isMobile && (
        <div style={{ background: '#fff', borderBottom: '1px solid #e5e8eb',
          display: 'flex', padding: '0 12px', overflowX: 'auto' }}>
          {['전체', '면접', '내신', '팁'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{ flexShrink: 0, padding: '12px 16px', fontSize: '13px',
                fontWeight: activeTab === tab ? 700 : 500,
                color: activeTab === tab ? '#3182f6' : '#8b95a1',
                border: 'none', background: 'transparent', cursor: 'pointer',
                fontFamily: 'inherit',
                borderBottom: `2px solid ${activeTab === tab ? '#3182f6' : 'transparent'}` }}>
              {tab}
            </button>
          ))}
        </div>
      )}

      {/* 네비 바로 아래 광고 */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', padding: '10px 0' }}>
        <KakaoAd adUnit="DAN-7PA0fLrVXKXNsol4" width={320} height={100} />
      </div>

      <div style={{ display: 'flex' }}>

        {/* 사이드바 - PC만 */}
        {!isMobile && (
          <aside style={{ width: '210px', minWidth: '210px', background: '#fff',
            borderRight: '1px solid #e5e8eb', minHeight: 'calc(100vh - 56px)',
            padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: '1px' }}>
            {['전체', '면접', '내신', '팁'].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '9px 10px',
                  borderRadius: '8px', border: 'none', fontSize: '13px',
                  fontWeight: activeTab === tab ? 700 : 500,
                  color: activeTab === tab ? '#3182f6' : '#4e5968',
                  background: activeTab === tab ? '#ebf3fe' : 'transparent',
                  cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
                {tab}
              </button>
            ))}
            <div style={{ marginTop: '24px' }}>
              <KakaoAd adUnit="DAN-AEpQijOKBOBjKnqw" width={160} height={600} />
            </div>
          </aside>
        )}

        {/* 메인 */}
        <main style={{ flex: 1, padding: isMobile ? '16px 14px' : '24px 20px', minWidth: 0 }}>

          {/* 랭킹 보드 */}
          <RankingBoard onPostClick={handlePostOpen} />

          {/* 검색 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#fff',
            border: '1.5px solid #e5e8eb', borderRadius: '12px', padding: '0 14px', marginBottom: '16px' }}>
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="#8b95a1" strokeWidth="1.8">
              <circle cx="9" cy="9" r="6"/><path d="M15 15l-3-3" strokeLinecap="round"/>
            </svg>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="학교, 내용으로 검색"
              style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent',
                fontSize: '14px', color: '#191f28', padding: '13px 0', fontFamily: 'inherit' }} />
          </div>

          {/* 탭 - PC만 */}
          {!isMobile && (
            <div style={{ display: 'flex', borderBottom: '1.5px solid #e5e8eb', marginBottom: '14px' }}>
              {TABS.map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  style={{ padding: '10px 16px', fontSize: '13px', fontWeight: activeTab === tab ? 700 : 500,
                    color: activeTab === tab ? '#3182f6' : '#8b95a1', border: 'none', background: 'transparent',
                    cursor: 'pointer', fontFamily: 'inherit',
                    borderBottom: `2px solid ${activeTab === tab ? '#3182f6' : 'transparent'}`,
                    marginBottom: '-1.5px', transition: 'all .12s' }}>
                  {tab}
                </button>
              ))}
            </div>
          )}

          {/* 정렬 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '14px' }}>
            <span style={{ fontSize: '12px', color: '#8b95a1' }}>정렬</span>
            {(['recent', 'likes'] as const).map(s => (
              <button key={s} onClick={() => setSort(s)}
                style={{ height: '28px', padding: '0 12px', borderRadius: '99px',
                  border: '1px solid #e5e8eb', background: sort === s ? '#191f28' : 'transparent',
                  fontSize: '12px', fontWeight: sort === s ? 700 : 500,
                  color: sort === s ? '#fff' : '#8b95a1', cursor: 'pointer', fontFamily: 'inherit' }}>
                {s === 'recent' ? '최신순' : '좋아요순'}
              </button>
            ))}
          </div>

          {/* 게이트 + 리스트 */}
          <div style={{ position: 'relative', minHeight: isUnlocked ? 'auto' : '520px' }}>
            {!isUnlocked && (
              <div style={{ position: 'absolute', inset: 0, zIndex: 10,
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '16px',
                backdropFilter: 'blur(8px)', background: 'rgba(242,244,246,0.85)', borderRadius: '20px' }}>
                <div style={{
                  background: 'linear-gradient(135deg, #0f0c29, #302b63)',
                  borderRadius: '24px', padding: '36px 32px', textAlign: 'center',
                  maxWidth: '320px', width: '100%',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  position: 'relative', overflow: 'hidden'
                }}>
                  <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '120px', height: '120px',
                    borderRadius: '50%', background: 'rgba(49,130,246,0.2)', pointerEvents: 'none' }} />
                  <div style={{ position: 'absolute', bottom: '-40px', left: '-20px', width: '100px', height: '100px',
                    borderRadius: '50%', background: 'rgba(139,92,246,0.15)', pointerEvents: 'none' }} />
                  <div style={{ fontSize: '40px', marginBottom: '12px' }}>🔒</div>
                  <div style={{ fontSize: '18px', fontWeight: 800, color: '#fff',
                    letterSpacing: '-0.5px', marginBottom: '10px' }}>전체 족보 보기</div>
                  <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.6)', lineHeight: 1.7, marginBottom: '24px' }}>
                    족보를 하나 등록하면<br />모든 내용이 잠금 해제돼요.<br />
                    <span style={{ color: '#93c5fd', fontWeight: 700 }}>지금 바로 공유해보세요.</span>
                  </div>
                  <button onClick={handlePostOpen}
                    style={{ width: '100%', height: '50px',
                      background: 'linear-gradient(135deg, #3182f6, #8b5cf6)',
                      color: '#fff', border: 'none', borderRadius: '14px',
                      fontSize: '14px', fontWeight: 700, cursor: 'pointer',
                      fontFamily: 'inherit', boxShadow: '0 4px 20px rgba(49,130,246,0.4)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                      boxSizing: 'border-box' as const }}>
                    🚀 족보 등록하고 잠금 해제
                  </button>
                </div>
                <KakaoAd adUnit="DAN-Kt2y8MBm5gK6HGPE" width={300} height={250} style={{ maxWidth: '300px' }} />
              </div>
            )}
            <WikiList refreshTrigger={listKey} search={search} activeTab={activeTab} sort={sort} isUnlocked={isUnlocked} />
          </div>

          {/* 리스트 하단 광고 */}
          <div style={{ marginTop: '24px' }}>
            <KakaoAd adUnit="DAN-7PA0fLrVXKXNsol4" width={320} height={100} />
          </div>

          {/* 푸터 */}
          <div style={{ marginTop: '32px', paddingTop: '20px', borderTop: '1px solid #e5e8eb',
            textAlign: 'center', fontSize: '11px', color: '#8b95a1', lineHeight: 2 }}>
            <div>© 2026 염우진 · All rights reserved</div>
            <div>woojin052501@gmail.com · @dev_wj25</div>
          </div>
        </main>
      </div>

      {/* FAB */}
      <button onClick={handlePostOpen}
        style={{ position: 'fixed', bottom: '28px', right: '24px', height: '48px',
          padding: '0 22px', background: '#3182f6', color: '#fff', border: 'none',
          borderRadius: '12px', fontSize: '14px', fontWeight: 700, cursor: 'pointer',
          fontFamily: 'inherit', boxShadow: '0 4px 24px rgba(49,130,246,0.3)', zIndex: 40 }}>
        족보 등록
      </button>

      <NoticePopup />
      <AdminPanel isAdmin={isAdmin} />
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} onSuccess={() => setAuthOpen(false)} />
      <WikiPostForm isOpen={postOpen} onClose={() => setPostOpen(false)} onSuccess={handleSuccess} />
    </div>
  )
}