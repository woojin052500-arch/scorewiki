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
type BoardKey = '입시' | '자유'

export default function WikiPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [search, setSearch] = useState('')
  const [board, setBoard] = useState<BoardKey>('입시')
  const [activeTab, setActiveTab] = useState('전체')
  const [sort, setSort] = useState<'recent' | 'likes' | 'score'>('score')
  const [authOpen, setAuthOpen] = useState(false)
  const [postOpen, setPostOpen] = useState(false)
  const [listKey, setListKey] = useState(0)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [myPoints, setMyPoints] = useState(0)
  const [attendanceChecked, setAttendanceChecked] = useState(false)
  const [attendanceMsg, setAttendanceMsg] = useState('')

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
    if (user) { refreshPoints(); checkTodayAttendance() }
    else setMyPoints(0)
  }, [user])

  const refreshPoints = async () => {
    const pts = await getMyPoints()
    setMyPoints(pts)
  }

  const checkTodayAttendance = async () => {
    if (!user) return
    const today = new Date().toISOString().split('T')[0]
    const { data } = await supabase
      .from('daily_attendance').select('id')
      .eq('user_id', user.id).eq('attended_date', today).maybeSingle()
    setAttendanceChecked(!!data)
  }

  const handleAttendance = async () => {
    if (!user) { setAuthOpen(true); return }
    const { data, error } = await supabase.rpc('check_attendance', { p_user_id: user.id })
    if (error) { setAttendanceMsg('오류가 발생했어요.'); return }
    const result = data as any
    setAttendanceMsg(result.message)
    if (result.success) { setAttendanceChecked(true); refreshPoints() }
    setTimeout(() => setAttendanceMsg(''), 3000)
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
    <div style={{ minHeight: '100vh', background: '#f8fafc',
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif" }}>

      {/* ── NAV ── */}
      <nav style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', height: '56px',
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: '8px',
        position: 'sticky', top: `${BANNER_HEIGHT}px`, zIndex: 50 }}>

        <span style={{ fontSize: '18px', fontWeight: 800, letterSpacing: '-0.8px',
          flex: 1, color: '#191f28' }}>
          Score<span style={{ color: '#3182f6' }}>Wiki</span>
        </span>

        {user && (
          <button onClick={handleAttendance} disabled={attendanceChecked}
            style={{ height: '30px', padding: '0 10px', borderRadius: '8px', border: 'none',
              background: attendanceChecked ? '#f2f4f6' : '#3182f6',
              color: attendanceChecked ? '#8b95a1' : '#fff',
              fontSize: '11px', fontWeight: 700,
              cursor: attendanceChecked ? 'not-allowed' : 'pointer',
              fontFamily: 'inherit', flexShrink: 0 }}>
            {attendanceChecked ? '출석완료' : '출석 +10P'}
          </button>
        )}

        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button onClick={() => router.push('/points')}
              style={{ display: 'flex', alignItems: 'center', gap: '4px',
                height: '30px', padding: '0 10px', borderRadius: '8px',
                background: '#3182f6', border: 'none', cursor: 'pointer',
                fontFamily: 'inherit' }}>
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.8)' }}>P</span>
              <span style={{ fontSize: '12px', fontWeight: 800, color: '#fff' }}>
                {myPoints.toLocaleString()}
              </span>
            </button>

            <div style={{ position: 'relative' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
                onClick={() => setUserMenuOpen(v => !v)}>
                <div style={{ width: '30px', height: '30px', borderRadius: '50%',
                  background: '#3182f6', color: '#fff', fontSize: '12px', fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {initials}
                </div>
                {!isMobile && (
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#191f28' }}>
                    {displayName}
                  </span>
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
                    <span>내 포인트</span>
                    <span>{myPoints.toLocaleString()}P</span>
                  </div>
                  {[
                    { label: '학습 상점',     href: '/shop' },
                    { label: '챌린지 방',     href: '/challenge' },
                    { label: '아바타 꾸미기', href: '/profile/customize' },
                    { label: '프로필 꾸미기', href: '/shop/badges' },
                    { label: '포인트 충전',   href: '/points' },
                    { label: '포인트 내역',   href: '/points/history' },
                    { label: '내 프로필',     href: `/profile/${user.id}` },
                  ].map(item => (
                    <button key={item.href}
                      onClick={() => { router.push(item.href); setUserMenuOpen(false) }}
                      style={{ width: '100%', padding: '11px 14px', border: 'none',
                        background: 'transparent', fontSize: '13px', color: '#191f28',
                        cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>
                      {item.label}
                    </button>
                  ))}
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
              style={{ height: '30px', padding: '0 12px', borderRadius: '8px',
                border: '1px solid #e5e8eb', background: 'transparent', fontSize: '12px',
                fontWeight: 600, cursor: 'pointer', color: '#4e5968', fontFamily: 'inherit' }}>
              로그인
            </button>
            <button onClick={() => setAuthOpen(true)}
              style={{ height: '30px', padding: '0 12px', borderRadius: '8px', border: 'none',
                background: '#3182f6', fontSize: '12px', fontWeight: 600,
                cursor: 'pointer', color: '#fff', fontFamily: 'inherit' }}>
              회원가입
            </button>
          </div>
        )}
      </nav>

      {attendanceMsg && (
        <div style={{ position: 'fixed', top: `${BANNER_HEIGHT + 64}px`, left: '50%',
          transform: 'translateX(-50%)', background: '#191f28', color: '#fff',
          padding: '10px 20px', borderRadius: '10px', fontSize: '13px', fontWeight: 600,
          zIndex: 200, boxShadow: '0 4px 16px rgba(0,0,0,0.15)', whiteSpace: 'nowrap' }}>
          {attendanceMsg}
        </div>
      )}

      {/* ── 메인 탭 바 ── */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e5e8eb',
        display: 'flex', overflowX: 'auto', padding: '0 4px' }}>
        {/* 입시 */}
        <button onClick={() => { setBoard('입시'); setActiveTab('전체') }}
          style={{ flexShrink: 0, padding: '13px 12px', fontSize: '13px',
            fontWeight: board === '입시' ? 800 : 500,
            color: board === '입시' ? '#191f28' : '#8b95a1',
            border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit',
            borderBottom: `2.5px solid ${board === '입시' ? '#191f28' : 'transparent'}`,
            marginBottom: '-1px' }}>
          입시
        </button>
        {/* 자유 */}
        <button onClick={() => { setBoard('자유'); setActiveTab('전체') }}
          style={{ flexShrink: 0, padding: '13px 12px', fontSize: '13px',
            fontWeight: board === '자유' ? 800 : 500,
            color: board === '자유' ? '#191f28' : '#8b95a1',
            border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit',
            borderBottom: `2.5px solid ${board === '자유' ? '#191f28' : 'transparent'}`,
            marginBottom: '-1px',
            display: 'flex', alignItems: 'center', gap: '4px' }}>
          자유
          <span style={{ fontSize: '9px', fontWeight: 700, background: '#e8faf3',
            color: '#00875a', padding: '1px 5px', borderRadius: '99px' }}>무료</span>
        </button>
        {/* 챌린지 */}
        <button onClick={() => router.push('/challenge')}
          style={{ flexShrink: 0, padding: '13px 12px', fontSize: '13px', fontWeight: 500,
            color: '#8b95a1', border: 'none', background: 'transparent', cursor: 'pointer',
            fontFamily: 'inherit', borderBottom: '2.5px solid transparent',
            marginBottom: '-1px', whiteSpace: 'nowrap' }}>
          챌린지
        </button>
        {/* 학습 상점 */}
        <button onClick={() => router.push('/shop')}
          style={{ flexShrink: 0, padding: '13px 12px', fontSize: '13px', fontWeight: 500,
            color: '#8b95a1', border: 'none', background: 'transparent', cursor: 'pointer',
            fontFamily: 'inherit', borderBottom: '2.5px solid transparent',
            marginBottom: '-1px',
            display: 'flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap' }}>
          학습 상점
          <span style={{ fontSize: '9px', fontWeight: 700, background: '#f0fdf4',
            color: '#166534', padding: '1px 5px', borderRadius: '99px' }}>NEW</span>
        </button>
        {/* 아바타 꾸미기 */}
        <button onClick={() => router.push('/profile/customize')}
          style={{ flexShrink: 0, padding: '13px 12px', fontSize: '13px', fontWeight: 500,
            color: '#8b95a1', border: 'none', background: 'transparent', cursor: 'pointer',
            fontFamily: 'inherit', borderBottom: '2.5px solid transparent',
            marginBottom: '-1px', whiteSpace: 'nowrap' }}>
          아바타
        </button>
        {/* 프로필 꾸미기 */}
        <button onClick={() => router.push('/shop/badges')}
          style={{ flexShrink: 0, padding: '13px 12px', fontSize: '13px', fontWeight: 500,
            color: '#8b95a1', border: 'none', background: 'transparent', cursor: 'pointer',
            fontFamily: 'inherit', borderBottom: '2.5px solid transparent',
            marginBottom: '-1px', whiteSpace: 'nowrap' }}>
          배지
        </button>
      </div>

      {/* ── 카테고리 탭 ── */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e5e8eb',
        display: 'flex', padding: '0 12px', overflowX: 'auto' }}>
        {BOARD_TABS[board].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            style={{ flexShrink: 0, padding: '10px 12px', fontSize: '13px',
              fontWeight: activeTab === tab ? 700 : 500,
              color: activeTab === tab ? '#3182f6' : '#8b95a1',
              border: 'none', background: 'transparent', cursor: 'pointer', fontFamily: 'inherit',
              borderBottom: `2px solid ${activeTab === tab ? '#3182f6' : 'transparent'}`,
              marginBottom: '-1px' }}>
            {tab}
          </button>
        ))}
      </div>

      {/* ── 상단 광고 ── */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e5e8eb', padding: '10px 0' }}>
        <KakaoAdFit adUnitId="DAN-7PA0fLrVXKXNsol4" width={320} height={100} />
      </div>

      {/* ── 최상위 개발 기여자 배너 ── */}
      <div onClick={() => router.push('/profile/2dfd8ee8-ebfe-4d70-91c7-a72b757c66c5')}
        style={{ background: '#fff', padding: '12px 16px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: '12px',
          borderBottom: '1px solid #e5e8eb' }}>
        <div style={{ width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg, #ffd700, #b8860b)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '15px', fontWeight: 800, color: '#1a0a00',
          border: '2px solid #fde68a' }}>백</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '14px', fontWeight: 800, color: '#191f28' }}>백상하</span>
            <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px',
              borderRadius: '99px', background: '#fef3c7', color: '#92400e',
              border: '1px solid #fde68a' }}>최상위 개발 기여자</span>
          </div>
          <div style={{ fontSize: '11px', color: '#8b95a1', marginTop: '2px' }}>
            @dev.grade3 · ScoreWiki 후원자
          </div>
        </div>
        <span style={{ fontSize: '14px', color: '#c7cdd4' }}>›</span>
      </div>

      <div style={{ display: 'flex' }}>

        {/* ── 사이드바 (PC만) ── */}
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
                background: '#3182f6', padding: '14px', color: '#fff' }}>
                <div style={{ fontSize: '11px', opacity: 0.8, marginBottom: '4px' }}>내 포인트</div>
                <div style={{ fontSize: '20px', fontWeight: 800 }}>
                  {myPoints.toLocaleString()}P
                </div>
                <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                  <button onClick={() => router.push('/points')}
                    style={{ flex: 1, height: '28px',
                      background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)',
                      borderRadius: '8px', fontSize: '11px', fontWeight: 600, color: '#fff',
                      cursor: 'pointer', fontFamily: 'inherit' }}>충전</button>
                  <button onClick={() => router.push('/points/history')}
                    style={{ flex: 1, height: '28px',
                      background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)',
                      borderRadius: '8px', fontSize: '11px', fontWeight: 600, color: '#fff',
                      cursor: 'pointer', fontFamily: 'inherit' }}>내역</button>
                </div>
              </div>
            )}

            {[
              { label: '🛒 학습 상점',    href: '/shop',              bg: '#f0fdf4', border: '#86efac', color: '#166534' },
              { label: '⚔️ 챌린지 방',   href: '/challenge',         bg: '#f0f4ff', border: '#c7d7fe', color: '#3b4dd4' },
              { label: '🎨 아바타 꾸미기', href: '/profile/customize', bg: '#fdf4ff', border: '#e9d5ff', color: '#7c3aed' },
              { label: '🏅 프로필 꾸미기', href: '/shop/badges',       bg: '#fef9c3', border: '#fde68a', color: '#92400e' },
            ].map(item => (
              <button key={item.href} onClick={() => router.push(item.href)}
                style={{ marginTop: '6px', width: '100%', padding: '9px 10px',
                  background: item.bg, border: `1px solid ${item.border}`,
                  borderRadius: '8px', color: item.color, fontSize: '12px', fontWeight: 700,
                  cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' }}>
                {item.label}
              </button>
            ))}

            <div style={{ marginTop: '16px' }}>
              <KakaoAdFit adUnitId="DAN-AEpQijOKBOBjKnqw" width={160} height={600} />
            </div>
          </aside>
        )}

        {/* ── 메인 콘텐츠 ── */}
        <main style={{ flex: 1, padding: isMobile ? '14px 14px' : '24px 20px', minWidth: 0 }}>

          {board === '입시' && <RankingBoard onPostClick={handlePostOpen} />}
          {board === '입시' && <DdayWidget user={user} />}

          {board === '입시' && (
            <div style={{ marginBottom: '16px', borderRadius: '12px', overflow: 'hidden',
              background: '#fff', border: '1px solid #e5e8eb' }}>
              <div style={{ fontSize: '10px', color: '#c7cdd4',
                textAlign: 'center', paddingTop: '8px' }}>광고</div>
              <KakaoAdFit adUnitId="DAN-Kt2y8MBm5gK6HGPE" width={300} height={250} />
            </div>
          )}

          {/* ── 빠른 접근 카드 (모바일용 4칸) ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px',
            marginBottom: '12px' }}>
            <div onClick={handleAttendance}
              style={{ borderRadius: '12px', padding: '11px 12px', background: '#fff',
                border: `1px solid ${attendanceChecked ? '#e5e8eb' : '#bfdbfe'}`,
                cursor: attendanceChecked ? 'default' : 'pointer' }}>
              <div style={{ fontSize: '11px', fontWeight: 800,
                color: attendanceChecked ? '#8b95a1' : '#1e40af' }}>
                {attendanceChecked ? '✅ 출석완료' : '출석 +10P'}
              </div>
              <div style={{ fontSize: '10px', color: '#8b95a1', marginTop: '2px' }}>7일 연속 50P</div>
            </div>
            <div onClick={() => router.push('/shop')}
              style={{ borderRadius: '12px', padding: '11px 12px',
                background: '#fff', border: '1px solid #86efac', cursor: 'pointer' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#166634' }}>
                🛒 학습 상점
              </div>
              <div style={{ fontSize: '10px', color: '#8b95a1', marginTop: '2px' }}>
                오답노트·AI 면접
              </div>
            </div>
            <div onClick={() => router.push('/challenge')}
              style={{ borderRadius: '12px', padding: '11px 12px',
                background: '#fff', border: '1px solid #c7d7fe', cursor: 'pointer' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#3b4dd4' }}>⚔️ 챌린지</div>
              <div style={{ fontSize: '10px', color: '#8b95a1', marginTop: '2px' }}>500P 배팅·상금</div>
            </div>
            <div onClick={() => router.push('/profile/customize')}
              style={{ borderRadius: '12px', padding: '11px 12px',
                background: '#fff', border: '1px solid #fde68a', cursor: 'pointer' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#92400e' }}>🎨 아바타</div>
              <div style={{ fontSize: '10px', color: '#8b95a1', marginTop: '2px' }}>캐릭터 커스텀</div>
            </div>
          </div>

          {/* 자유 게시판 안내 */}
          {isFreeBoard && (
            <div style={{ marginBottom: '12px', borderRadius: '12px', padding: '12px 14px',
              background: '#fff', border: '1px solid #86efac' }}>
              <div style={{ fontSize: '13px', fontWeight: 800, color: '#166634' }}>
                자유 게시판은 무료로 열람 가능해요!
              </div>
              <div style={{ fontSize: '12px', color: '#16a34a' }}>
                잡담, 합격후기, 학교자랑, 오늘의질문
              </div>
            </div>
          )}

          {/* 회원가입 배너 */}
          {!user && !isFreeBoard && (
            <div onClick={() => setAuthOpen(true)}
              style={{ marginBottom: '12px', borderRadius: '12px', padding: '14px',
                background: '#fff', border: '1px solid #bfdbfe', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#1e40af',
                  marginBottom: '2px' }}>지금 가입하면 100P 즉시 지급!</div>
                <div style={{ fontSize: '12px', color: '#3b82f6' }}>
                  족보 2개 바로 열람 가능
                </div>
              </div>
              <div style={{ height: '32px', padding: '0 14px', borderRadius: '8px',
                background: '#3182f6', color: '#fff', fontSize: '12px', fontWeight: 700,
                display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                무료 가입
              </div>
            </div>
          )}

          {/* 포인트 부족 배너 */}
          {user && myPoints < 50 && !isFreeBoard && (
            <div onClick={() => router.push('/points')}
              style={{ marginBottom: '12px', borderRadius: '12px', cursor: 'pointer',
                background: '#fff', border: '1px solid #bfdbfe', padding: '12px 14px',
                display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#1e40af' }}>
                  포인트가 부족해요!
                </div>
                <div style={{ fontSize: '12px', color: '#3b82f6' }}>
                  충전하고 모든 족보를 열람하세요
                </div>
              </div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#3182f6',
                background: '#eff6ff', padding: '6px 12px', borderRadius: '8px',
                border: '1px solid #bfdbfe', flexShrink: 0 }}>충전하기</div>
            </div>
          )}

          {/* 글쓰기 배너 */}
          <div style={{ marginBottom: '14px', borderRadius: '12px', padding: '12px 14px',
            background: '#fff', border: '1px solid #fde68a',
            display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: 800, color: '#92400e' }}>
                족보 등록하고 포인트 받기
              </div>
              <div style={{ fontSize: '12px', color: '#b45309' }}>글 작성 시 25P 즉시 지급</div>
            </div>
            <button onClick={handlePostOpen}
              style={{ height: '32px', padding: '0 14px', borderRadius: '8px',
                background: '#d97706', color: '#fff', border: 'none',
                fontSize: '12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
              글쓰기
            </button>
          </div>

          {/* 검색 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: '#fff',
            border: '1.5px solid #e5e8eb', borderRadius: '10px', padding: '0 14px',
            marginBottom: '14px' }}>
            <svg width="15" height="15" viewBox="0 0 20 20" fill="none"
              stroke="#8b95a1" strokeWidth="1.8">
              <circle cx="9" cy="9" r="6"/>
              <path d="M15 15l-3-3" strokeLinecap="round"/>
            </svg>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="검색"
              style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent',
                fontSize: '14px', color: '#191f28', padding: '12px 0', fontFamily: 'inherit' }} />
          </div>

          {/* 정렬 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
            <span style={{ fontSize: '12px', color: '#8b95a1' }}>정렬</span>
            {(['recent', 'likes', 'score'] as const).map(s => (
              <button key={s} onClick={() => setSort(s)}
                style={{ height: '28px', padding: '0 10px', borderRadius: '99px',
                  border: '1px solid #e5e8eb',
                  background: sort === s ? '#191f28' : '#fff',
                  fontSize: '12px', fontWeight: sort === s ? 700 : 500,
                  color: sort === s ? '#fff' : '#8b95a1',
                  cursor: 'pointer', fontFamily: 'inherit' }}>
                {s === 'recent' ? '최신' : s === 'likes' ? '좋아요' : '정확도'}
              </button>
            ))}
          </div>

          {/* 게시글 목록 */}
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

          {/* 하단 광고 */}
          <div style={{ marginTop: '24px' }}>
            <KakaoAdFit adUnitId="DAN-7PA0fLrVXKXNsol4" width={320} height={100} />
          </div>

          {/* ── 푸터 ── */}
          <div style={{ marginTop: '32px', paddingTop: '20px',
            borderTop: '1px solid #e5e8eb',
            textAlign: 'center', fontSize: '11px', color: '#8b95a1', lineHeight: 2.2 }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#4e5968', marginBottom: '4px' }}>
              우진에듀랩 (WJedulab)
            </div>
            <div>대표자: 염우진 · 사업자등록번호: 243-09-03290</div>
            <div>충청남도 천안시 서북구 시청로 39, 106동 1001호</div>
            <div>woojin052501@gmail.com</div>

            <div style={{ marginTop: '12px', padding: '12px 14px', borderRadius: '10px',
              background: '#f8fafc', border: '1px solid #e5e8eb', textAlign: 'left',
              lineHeight: 1.9 }}>
              <div style={{ fontWeight: 800, color: '#4e5968', marginBottom: '4px',
                fontSize: '11px' }}>거래 책임 고지</div>
              <div style={{ fontSize: '11px', color: '#8b95a1' }}>
                모든 거래에 대한 책임과 환불, 민원 등은
                <b style={{ color: '#4e5968' }}> 우진에듀랩(WJedulab)</b>에서 진행합니다.
              </div>
              <div style={{ fontSize: '11px', color: '#8b95a1' }}>
                민원 담당자: 염우진 · woojin052501@gmail.com
              </div>
              <div style={{ fontSize: '11px', color: '#8b95a1', marginTop: '4px' }}>
                포인트 소진 기한은
                <b style={{ color: '#4e5968' }}> 결제 시점부터 1년 이내</b>이며,
                미사용 포인트는 소멸됩니다.
              </div>
              <div style={{ fontSize: '11px', color: '#8b95a1' }}>
                환불 처리는
                <b style={{ color: '#4e5968' }}> 결제 수단(카드)으로만 가능</b>하며,
                현금 환불은 불가합니다.
              </div>
            </div>

            <div style={{ marginTop: '10px', display: 'flex', gap: '12px',
              justifyContent: 'center', flexWrap: 'wrap' }}>
              {[
                { label: '이용약관',        href: '/terms' },
                { label: '개인정보 처리방침', href: '/privacy' },
                { label: '환불 정책',        href: '/refund' },
                { label: '포인트 내역',      href: '/points/history' },
              ].map(item => (
                <a key={item.href} href={item.href}
                  style={{ color: '#4e5968', textDecoration: 'underline',
                    fontWeight: 600, fontSize: '12px' }}>
                  {item.label}
                </a>
              ))}
            </div>

            <div style={{ marginTop: '8px' }}>© 2026 우진에듀랩 · All rights reserved.</div>
            <div style={{ fontSize: '10px', color: '#c7cdd4', marginTop: '2px' }}>
              본 서비스의 포인트 소진 기한은 결제일로부터 1년입니다.
            </div>
          </div>
        </main>
      </div>

      {/* FAB */}
      <button onClick={handlePostOpen}
        style={{ position: 'fixed', bottom: '24px', right: '20px', height: '48px',
          padding: '0 20px', background: '#3182f6', color: '#fff', border: 'none',
          borderRadius: '12px', fontSize: '14px', fontWeight: 700, cursor: 'pointer',
          fontFamily: 'inherit', boxShadow: '0 4px 20px rgba(49,130,246,0.3)', zIndex: 40 }}>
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
