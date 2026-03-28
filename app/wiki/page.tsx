'use client'
import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, getIsAdmin, getMyPoints } from '@/lib/supabase'
import AuthModal from '@/components/AuthModal'
import WikiList from '@/components/WikiList'
import WikiPostForm from '@/components/WikiPostForm'
import KakaoAdFit from '@/components/KakaoAdFit'
import RankingBoard from '@/components/RankingBoard'
import AdminPanel from '@/components/AdminPanel'
import NoticePopup from '@/components/NoticePopup'
import DdayWidget from '@/components/DdayWidget'

const BOARD_TABS = {
  입시: ['전체', '면접', '내신', '팁'],
  자유: ['전체', '잡담', '합격후기', '학교자랑', '오늘의질문'],
}

const BANNER_HEIGHT = 80

export default function WikiPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [search, setSearch] = useState('')
  const [board, setBoard] = useState<'입시' | '자유'>('입시')
  const [activeTab, setActiveTab] = useState('전체')
  const [sort, setSort] = useState<'recent' | 'likes' | 'score'>('score')
  const [authOpen, setAuthOpen] = useState(false)
  const [postOpen, setPostOpen] = useState(false)
  const [listKey, setListKey] = useState(0)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [myPoints, setMyPoints] = useState(0)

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
    getIsAdmin().then(setIsAdmin)
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (user) refreshPoints()
    else setMyPoints(0)
  }, [user])

  const refreshPoints = async () => {
    const pts = await getMyPoints()
    setMyPoints(pts)
  }

  const handleBoardChange = (b: '입시' | '자유') => {
    setBoard(b)
    setActiveTab('전체')
  }

  const handlePostOpen = () => {
    if (!user) { setAuthOpen(true); return }
    setPostOpen(true)
  }

  const handleSuccess = useCallback(() => {
    setListKey(k => k + 1)
    refreshPoints()
  }, [])

  const initials = (user?.user_metadata?.nickname?.[0] ?? user?.email?.[0] ?? 'U').toUpperCase()
  const displayName = user?.user_metadata?.nickname ?? user?.email?.split('@')[0] ?? ''
  const isFreeBoard = board === '자유'

  return (
    <div style={{ minHeight: '100vh', background: '#f2f4f6',
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif" }}>

      {/* NAV */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', height: '56px',
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: '8px',
        position: 'sticky', top: `${BANNER_HEIGHT}px`, zIndex: 50 }}>

        {/* 로고 */}
        <span style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '-0.8px', flex: 1 }}>
          Score<span style={{ color: '#3182f6' }}>Wiki</span>
        </span>

        {/* 챌린지 방 버튼 - 항상 표시 */}
        <button onClick={() => router.push('/challenge')}
          style={{ display: 'flex', alignItems: 'center', gap: '4px',
            height: '32px', padding: '0 10px', borderRadius: '8px',
            background: 'linear-gradient(135deg, #1e1b4b, #312e81)',
            border: '1px solid rgba(99,102,241,0.4)',
            color: '#a5b4fc', fontSize: '12px', fontWeight: 700,
            cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0 }}>
          ⚔️ {!isMobile && '챌린지'}
        </button>

        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {/* 포인트 버튼 */}
            <button onClick={() => router.push('/points')}
              style={{ display: 'flex', alignItems: 'center', gap: '4px',
                height: '32px', padding: '0 10px', borderRadius: '8px',
                background: 'linear-gradient(135deg, #3182f6, #6366f1)',
                border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.8)' }}>⚡</span>
              <span style={{ fontSize: '12px', fontWeight: 800, color: '#fff' }}>
                {myPoints.toLocaleString()}P
              </span>
              {!isMobile && (
                <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.7)',
                  background: 'rgba(255,255,255,0.2)', padding: '1px 5px', borderRadius: '99px' }}>
                  충전
                </span>
              )}
            </button>

            {/* 유저 메뉴 */}
            <div style={{ position: 'relative' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
                onClick={() => setUserMenuOpen(v => !v)}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%',
                  background: '#3182f6', color: '#fff', fontSize: '12px', fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {initials}
                </div>
                {!isMobile && (
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>{displayName}</span>
                )}
              </div>
              {userMenuOpen && (
                <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                  background: '#fff', border: '1px solid #e5e8eb', borderRadius: '12px',
                  minWidth: '180px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                  overflow: 'hidden', zIndex: 100 }}>
                  <div style={{ padding: '11px 14px', fontSize: '12px', color: '#8b95a1',
                    borderBottom: '1px solid #f2f4f6' }}>{user.email}</div>
                  <div style={{ padding: '11px 14px', fontSize: '13px', fontWeight: 700,
                    color: '#3182f6', borderBottom: '1px solid #f2f4f6',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>⚡ 내 포인트</span>
                    <span>{myPoints.toLocaleString()}P</span>
                  </div>
                  <button onClick={() => { router.push('/challenge'); setUserMenuOpen(false) }}
                    style={{ width: '100%', padding: '11px 14px', border: 'none',
                      background: 'transparent', fontSize: '13px', color: '#191f28',
                      cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>
                    ⚔️ 챌린지 방
                  </button>
                  <button onClick={() => { router.push('/points'); setUserMenuOpen(false) }}
                    style={{ width: '100%', padding: '11px 14px', border: 'none',
                      background: 'transparent', fontSize: '13px', color: '#191f28',
                      cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>
                    💰 포인트 충전
                  </button>
                  <button onClick={() => { router.push(`/profile/${user.id}`); setUserMenuOpen(false) }}
                    style={{ width: '100%', padding: '11px 14px', border: 'none',
                      background: 'transparent', fontSize: '13px', color: '#191f28',
                      cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>
                    내 프로필
                  </button>
                  <button onClick={() => { supabase.auth.signOut(); setUserMenuOpen(false) }}
                    style={{ width: '100%', padding: '11px 14px', border: 'none',
                      background: 'transparent', fontSize: '13px', color: '#f04452',
                      cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>
                    로그아웃
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '6px' }}>
            <button onClick={() => setAuthOpen(true)}
              style={{ height: '32px', padding: '0 12px', borderRadius: '8px',
                border: '1px solid #e5e8eb', background: 'transparent', fontSize: '12px',
                fontWeight: 600, cursor: 'pointer', color: '#4e5968', fontFamily: 'inherit' }}>
              로그인
            </button>
            <button onClick={() => setAuthOpen(true)}
              style={{ height: '32px', padding: '0 12px', borderRadius: '8px', border: 'none',
                background: '#3182f6', fontSize: '12px', fontWeight: 600,
                cursor: 'pointer', color: '#fff', fontFamily: 'inherit' }}>
              회원가입
            </button>
          </div>
        )}
      </nav>

      {/* 게시판 탭 */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e5e8eb',
        display: 'flex', padding: '0 16px' }}>
        {(['입시', '자유'] as const).map(b => (
          <button key={b} onClick={() => handleBoardChange(b)}
            style={{ padding: '14px 20px', fontSize: '14px',
              fontWeight: board === b ? 800 : 500,
              color: board === b ? '#191f28' : '#8b95a1',
              border: 'none', background: 'transparent', cursor: 'pointer',
              fontFamily: 'inherit',
              borderBottom: `2.5px solid ${board === b ? '#191f28' : 'transparent'}`,
              marginBottom: '-1px' }}>
            {b === '입시' ? '📚 입시' : '💬 자유'}
            {b === '자유' && (
              <span style={{ marginLeft: '5px', fontSize: '10px', fontWeight: 700,
                background: '#e8faf3', color: '#00875a',
                padding: '1px 6px', borderRadius: '99px' }}>무료</span>
            )}
          </button>
        ))}
      </div>

      {/* 카테고리 탭 */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e5e8eb',
        display: 'flex', padding: '0 12px', overflowX: 'auto' }}>
        {BOARD_TABS[board].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            style={{ flexShrink: 0, padding: '10px 14px', fontSize: '13px',
              fontWeight: activeTab === tab ? 700 : 500,
              color: activeTab === tab ? '#3182f6' : '#8b95a1',
              border: 'none', background: 'transparent', cursor: 'pointer',
              fontFamily: 'inherit',
              borderBottom: `2px solid ${activeTab === tab ? '#3182f6' : 'transparent'}`,
              marginBottom: '-1px' }}>
            {tab}
          </button>
        ))}
      </div>

      {/* 상단 광고 */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', padding: '10px 0' }}>
        <KakaoAdFit adUnitId="DAN-7PA0fLrVXKXNsol4" width={320} height={100} />
      </div>

      {/* 최상위 개발 기여자 배너 */}
      <div onClick={() => router.push('/profile/2dfd8ee8-ebfe-4d70-91c7-a72b757c66c5')}
        style={{ background: 'linear-gradient(135deg, #1a0a00 0%, #3d2000 30%, #7c5200 60%, #3d2000 80%, #1a0a00 100%)',
          padding: '12px 20px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: '12px',
          borderBottom: '1px solid rgba(255,215,0,0.3)',
          position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse at center, rgba(255,215,0,0.15) 0%, transparent 70%)',
          pointerEvents: 'none' }} />
        <div style={{ width: '40px', height: '40px', borderRadius: '50%',
          background: 'linear-gradient(135deg, #ffd700, #b8860b)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '18px', fontWeight: 800, color: '#1a0a00', flexShrink: 0,
          boxShadow: '0 0 10px rgba(255,215,0,0.6)',
          border: '2px solid rgba(255,236,139,0.8)' }}>백</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '14px', fontWeight: 800, color: '#fff',
              textShadow: '0 0 8px rgba(255,215,0,0.5)' }}>백상하</span>
            <span style={{ fontSize: '10px', fontWeight: 800, padding: '2px 8px',
              borderRadius: '99px',
              background: 'linear-gradient(135deg, #b8860b, #ffd700, #ffec8b, #ffd700, #b8860b)',
              color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,0.4)',
              boxShadow: '0 0 8px rgba(255,215,0,0.7)',
              border: '1px solid rgba(255,236,139,0.5)' }}>
              🚀 최상위 개발 기여자
            </span>
          </div>
          <div style={{ fontSize: '11px', color: 'rgba(255,215,0,0.7)', marginTop: '2px' }}>
            @dev.grade3 · ScoreWiki 후원자
          </div>
        </div>
        <span style={{ position: 'absolute', top: '6px', right: '60px', fontSize: '10px',
          color: '#ffd700', filter: 'drop-shadow(0 0 3px #ffd700)' }}>✦</span>
        <span style={{ position: 'absolute', bottom: '6px', right: '80px',
          fontSize: '8px', color: '#f59e0b' }}>✦</span>
        <span style={{ position: 'absolute', top: '8px', right: '30px',
          fontSize: '7px', color: '#ffec8b' }}>•</span>
        <span style={{ position: 'absolute', bottom: '8px', right: '40px', fontSize: '9px',
          color: '#ffd700', filter: 'drop-shadow(0 0 2px #ffd700)' }}>★</span>
        <div style={{ fontSize: '16px', color: 'rgba(255,215,0,0.6)', flexShrink: 0 }}>›</div>
      </div>

      <div style={{ display: 'flex' }}>

        {/* 사이드바 - PC만 */}
        {!isMobile && (
          <aside style={{ width: '210px', minWidth: '210px', background: '#fff',
            borderRight: '1px solid #e5e8eb', minHeight: 'calc(100vh - 56px)',
            padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: '1px' }}>
            {BOARD_TABS[board].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                style={{ width: '100%', display: 'flex', alignItems: 'center',
                  padding: '9px 10px', borderRadius: '8px', border: 'none', fontSize: '13px',
                  fontWeight: activeTab === tab ? 700 : 500,
                  color: activeTab === tab ? '#3182f6' : '#4e5968',
                  background: activeTab === tab ? '#ebf3fe' : 'transparent',
                  cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
                {tab}
              </button>
            ))}
            {user && (
              <div style={{ marginTop: '16px', borderRadius: '12px',
                background: 'linear-gradient(135deg, #3182f6, #6366f1)',
                padding: '14px', color: '#fff' }}>
                <div style={{ fontSize: '11px', opacity: 0.8, marginBottom: '4px' }}>내 포인트</div>
                <div style={{ fontSize: '20px', fontWeight: 800 }}>
                  {myPoints.toLocaleString()}P
                </div>
                <button onClick={() => router.push('/points')}
                  style={{ marginTop: '10px', width: '100%', height: '30px',
                    background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)',
                    borderRadius: '8px', fontSize: '12px', fontWeight: 600, color: '#fff',
                    cursor: 'pointer', fontFamily: 'inherit' }}>
                  + 포인트 충전
                </button>
              </div>
            )}
            {/* 챌린지 방 링크 */}
            <button onClick={() => router.push('/challenge')}
              style={{ marginTop: '10px', width: '100%', padding: '10px',
                background: 'linear-gradient(135deg, #1e1b4b, #312e81)',
                border: '1px solid rgba(99,102,241,0.3)', borderRadius: '10px',
                color: '#818cf8', fontSize: '12px', fontWeight: 700,
                cursor: 'pointer', fontFamily: 'inherit', textAlign: 'center' }}>
              ⚔️ 챌린지 방 입장
            </button>
            <div style={{ marginTop: '16px' }}>
              <KakaoAdFit adUnitId="DAN-AEpQijOKBOBjKnqw" width={160} height={600} />
            </div>
          </aside>
        )}

        {/* 메인 */}
        <main style={{ flex: 1, padding: isMobile ? '16px 14px' : '24px 20px', minWidth: 0 }}>

          {board === '입시' && <RankingBoard onPostClick={handlePostOpen} />}
          {board === '입시' && <DdayWidget user={user} />}

          {board === '입시' && (
            <div style={{ marginBottom: '16px', borderRadius: '16px', overflow: 'hidden',
              background: '#fff', border: '1px solid #f2f4f6' }}>
              <div style={{ fontSize: '10px', color: '#c7cdd4',
                textAlign: 'center', paddingTop: '8px' }}>광고</div>
              <KakaoAdFit adUnitId="DAN-Kt2y8MBm5gK6HGPE" width={300} height={250} />
            </div>
          )}

          {/* 챌린지 방 홍보 배너 */}
          <div onClick={() => router.push('/challenge')}
            style={{ marginBottom: '12px', borderRadius: '16px', padding: '16px',
              background: 'linear-gradient(135deg, #1e1b4b, #312e81)',
              border: '1px solid rgba(99,102,241,0.3)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '12px', flexShrink: 0,
              background: 'rgba(99,102,241,0.2)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', fontSize: '22px' }}>⚔️</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: 800, color: '#a5b4fc', marginBottom: '3px' }}>
                챌린지 방 오픈! 500P 배팅하고 상금 받기
              </div>
              <div style={{ fontSize: '11px', color: 'rgba(165,180,252,0.6)' }}>
                미라클모닝 · 순공인증 · 오답노트 · 영단어 테스트
              </div>
            </div>
            <div style={{ fontSize: '18px', color: 'rgba(165,180,252,0.5)' }}>›</div>
          </div>

          {/* 자유 게시판 무료 안내 */}
          {isFreeBoard && (
            <div style={{ marginBottom: '12px', borderRadius: '16px', padding: '14px 16px',
              background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)',
              border: '1px solid #86efac',
              display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '20px' }}>🆓</span>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#166534' }}>
                  자유 게시판은 무료로 열람 가능해요!
                </div>
                <div style={{ fontSize: '12px', color: '#16a34a' }}>
                  잡담, 합격후기, 학교자랑, 오늘의질문 — 포인트 없이 모두 볼 수 있어요
                </div>
              </div>
            </div>
          )}

          {/* 회원가입 300P 배너 - 비로그인 + 입시 탭 */}
          {!user && !isFreeBoard && (
            <div onClick={() => setAuthOpen(true)}
              style={{ marginBottom: '12px', borderRadius: '16px', padding: '16px',
                background: 'linear-gradient(135deg, #f0fdf4, #ecfdf5)',
                border: '1px solid #86efac', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', flexShrink: 0,
                background: '#16a34a', display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '22px' }}>🎁</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#166534', marginBottom: '3px' }}>
                  지금 가입하면 300P 즉시 지급!
                </div>
                <div style={{ fontSize: '12px', color: '#16a34a', lineHeight: 1.5 }}>
                  가입 즉시 <span style={{ fontWeight: 700 }}>300P 무료 지급</span> ·
                  족보 6개 바로 열람 가능
                </div>
              </div>
              <div style={{ flexShrink: 0, height: '36px', padding: '0 14px',
                borderRadius: '10px', background: '#16a34a', color: '#fff',
                fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center' }}>
                무료 가입 →
              </div>
            </div>
          )}

          {/* 포인트 부족 배너 - 입시 탭만 */}
          {user && myPoints < 50 && !isFreeBoard && (
            <div onClick={() => router.push('/points')}
              style={{ marginBottom: '12px', borderRadius: '16px', cursor: 'pointer',
                background: 'linear-gradient(135deg, #ebf3fe, #eef2ff)',
                border: '1px solid #bfdbfe', padding: '14px 16px',
                display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '20px' }}>⚡</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#1e40af' }}>
                  포인트가 부족해요!
                </div>
                <div style={{ fontSize: '12px', color: '#3b82f6' }}>
                  충전하고 모든 족보를 열람하세요 →
                </div>
              </div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#3182f6',
                background: '#fff', padding: '6px 12px', borderRadius: '8px',
                border: '1px solid #bfdbfe', flexShrink: 0 }}>충전하기</div>
            </div>
          )}

          {/* 글 작성 포인트 안내 배너 */}
          <div style={{ marginBottom: '16px', borderRadius: '16px', padding: '14px 16px',
            background: 'linear-gradient(135deg, #fffbeb, #fef9c3)',
            border: '1px solid #fde68a',
            display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '20px' }}>✍️</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: 800, color: '#92400e' }}>
                족보 등록하고 포인트 받기
              </div>
              <div style={{ fontSize: '12px', color: '#b45309', lineHeight: 1.5 }}>
                글 작성 시 <span style={{ fontWeight: 700 }}>100P 즉시 지급</span> ·
                모은 포인트로 다른 족보 열람 가능
              </div>
            </div>
            <button onClick={handlePostOpen}
              style={{ flexShrink: 0, height: '34px', padding: '0 14px', borderRadius: '10px',
                background: '#d97706', color: '#fff', border: 'none',
                fontSize: '12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
              ✍️ 글쓰기
            </button>
          </div>

          {/* 검색 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#fff',
            border: '1.5px solid #e5e8eb', borderRadius: '12px', padding: '0 14px',
            marginBottom: '16px' }}>
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none"
              stroke="#8b95a1" strokeWidth="1.8">
              <circle cx="9" cy="9" r="6"/><path d="M15 15l-3-3" strokeLinecap="round"/>
            </svg>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="검색"
              style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent',
                fontSize: '14px', color: '#191f28', padding: '13px 0',
                fontFamily: 'inherit' }} />
          </div>

          {/* 정렬 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '14px' }}>
            <span style={{ fontSize: '12px', color: '#8b95a1' }}>정렬</span>
            {(['recent', 'likes', 'score'] as const).map(s => (
              <button key={s} onClick={() => setSort(s)}
                style={{ height: '28px', padding: '0 12px', borderRadius: '99px',
                  border: '1px solid #e5e8eb',
                  background: sort === s ? '#191f28' : 'transparent',
                  fontSize: '12px', fontWeight: sort === s ? 700 : 500,
                  color: sort === s ? '#fff' : '#8b95a1',
                  cursor: 'pointer', fontFamily: 'inherit' }}>
                {s === 'recent' ? '최신순' : s === 'likes' ? '좋아요순' : '정확도순'}
              </button>
            ))}
          </div>

          <WikiList
            refreshTrigger={listKey}
            search={search}
            activeTab={activeTab}
            sort={sort}
            isUnlocked={isFreeBoard}
            board={board}
            myPoints={myPoints}
            onPointsChange={refreshPoints}
          />

          <div style={{ marginTop: '24px' }}>
            <KakaoAdFit adUnitId="DAN-7PA0fLrVXKXNsol4" width={320} height={100} />
          </div>

          <div style={{ marginTop: '32px', paddingTop: '20px', borderTop: '1px solid #e5e8eb',
            textAlign: 'center', fontSize: '11px', color: '#8b95a1', lineHeight: 2 }}>
            <div>© 2026 염우진 · All rights reserved</div>
            <div>woojin052501@gmail.com · @adlink_official</div>
            <div style={{ marginTop: '4px' }}>
              <a href="/terms" style={{ color: '#8b95a1', textDecoration: 'underline' }}>
                이용약관 및 면책조항
              </a>
            </div>
          </div>
        </main>
      </div>

      {/* FAB */}
      <button onClick={handlePostOpen}
        style={{ position: 'fixed', bottom: '28px', right: '24px', height: '48px',
          padding: '0 22px', background: '#3182f6', color: '#fff', border: 'none',
          borderRadius: '12px', fontSize: '14px', fontWeight: 700, cursor: 'pointer',
          fontFamily: 'inherit', boxShadow: '0 4px 24px rgba(49,130,246,0.3)', zIndex: 40 }}>
        글 등록
      </button>

      <NoticePopup />
      <AdminPanel isAdmin={isAdmin} />
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)}
        onSuccess={() => { setAuthOpen(false); refreshPoints() }} />
      <WikiPostForm isOpen={postOpen} onClose={() => setPostOpen(false)}
        onSuccess={handleSuccess} defaultBoard={board} />
    </div>
  )
}
