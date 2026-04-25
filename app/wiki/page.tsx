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

// 신규가입 보너스 마감 D-day 기준일 (원하는 날짜로 수정)
const BONUS_DEADLINE = new Date('2026-05-31T23:59:59')

type BoardKey = '입시' | '자유'

function useCountdown(target: Date) {
  const calc = () => {
    const diff = target.getTime() - Date.now()
    if (diff <= 0) return { days: 0, hours: 0, mins: 0, secs: 0 }
    const days = Math.floor(diff / 86400000)
    const hours = Math.floor((diff % 86400000) / 3600000)
    const mins = Math.floor((diff % 3600000) / 60000)
    const secs = Math.floor((diff % 60000) / 1000)
    return { days, hours, mins, secs }
  }
  const [t, setT] = useState(calc)
  useEffect(() => {
    const id = setInterval(() => setT(calc()), 1000)
    return () => clearInterval(id)
  }, [])
  return t
}

export default function WikiPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [search, setSearch] = useState('')
  const [board, setBoard] = useState<BoardKey>('입시')
  const [activeTab, setActiveTab] = useState('전체')
  const [sort, setSort] = useState<'recent' | 'likes' | 'score'>('recent')
  const [authOpen, setAuthOpen] = useState(false)
  const [postOpen, setPostOpen] = useState(false)
  const [listKey, setListKey] = useState(0)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [myPoints, setMyPoints] = useState(0)
  const [attendanceChecked, setAttendanceChecked] = useState(false)
  const [attendanceMsg, setAttendanceMsg] = useState('')
  const [totalRevenue, setTotalRevenue] = useState(0)
  const [totalBuyers, setTotalBuyers] = useState(0)

  const countdown = useCountdown(BONUS_DEADLINE)
  const isFreeBoard = board === '자유'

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

  // 누적 결제액 / 구매자 수 조회 (테이블명은 실제 프로젝트에 맞게 수정)
  useEffect(() => {
    supabase.from('point_purchases')
      .select('amount, user_id')
      .then(({ data }) => {
        if (!data) return
        setTotalRevenue(data.reduce((s, r) => s + (r.amount || 0), 0))
        setTotalBuyers(new Set(data.map((r: any) => r.user_id)).size)
      })
  }, [])

  const refreshPoints = async () => setMyPoints(await getMyPoints())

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

  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f2f4f6',
      fontFamily: "-apple-system,'Apple SD Gothic Neo','Malgun Gothic',sans-serif",
      paddingBottom: '70px',
    }}>

      {/* ── 상단 카운트다운 배너 ── */}
      <div style={{
        background: 'linear-gradient(90deg, #1a56db 0%, #3b82f6 100%)',
        padding: '9px 16px',
        textAlign: 'center',
        fontSize: '13px',
        color: '#fff',
        fontWeight: 600,
        letterSpacing: '-0.2px',
      }}>
        신규 가입 3배 보너스 혜택 마감까지&nbsp;
        <span style={{ fontWeight: 900, fontSize: '15px' }}>
          {countdown.days}일 {pad(countdown.hours)}:{pad(countdown.mins)}:{pad(countdown.secs)}
        </span>
      </div>

      {/* ── 누적 결제액 바 ── */}
      <div style={{
        background: '#fff',
        borderBottom: '1px solid #e5e8eb',
        display: 'flex',
        alignItems: 'center',
        padding: '7px 20px',
        fontSize: '12px',
        color: '#8b95a1',
        gap: '0',
      }}>
        <span style={{ flex: 1 }}>
          누적 결제액&nbsp;
          <span style={{ color: '#4e5968', fontWeight: 700 }}>
            {totalRevenue === 0 ? '—' : `${Math.floor(totalRevenue / 10000)}만 ${totalRevenue % 10000}원`}
          </span>
        </span>
        <div style={{ width: '1px', height: '12px', background: '#e5e8eb', margin: '0 14px' }} />
        <span>
          <span style={{ color: '#4e5968', fontWeight: 700 }}>{totalBuyers}</span>명 구매
        </span>
      </div>

      {/* ── NAV ── */}
      <nav style={{
        background: '#fff',
        borderBottom: '1px solid #e5e8eb',
        height: '52px',
        display: 'flex',
        alignItems: 'center',
        padding: '0 16px',
        gap: '8px',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}>
        <span style={{ fontSize: '20px', fontWeight: 900, letterSpacing: '-1px', flex: 1, color: '#191f28' }}>
          Score<span style={{ color: '#3b82f6' }}>Wiki</span>
        </span>

        {/* 검색 아이콘 버튼 */}
        <button
          onClick={() => document.getElementById('search-input')?.focus()}
          style={{
            width: '36px', height: '36px', borderRadius: '10px',
            border: '1px solid #e5e8eb', background: '#f8fafc',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer',
          }}>
          🔍
        </button>

        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button onClick={() => router.push('/points')}
              style={{
                display: 'flex', alignItems: 'center', gap: '4px',
                height: '32px', padding: '0 10px', borderRadius: '8px',
                background: '#3b82f6', border: 'none', cursor: 'pointer', fontFamily: 'inherit',
              }}>
              <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.8)' }}>P</span>
              <span style={{ fontSize: '12px', fontWeight: 800, color: '#fff' }}>
                {myPoints.toLocaleString()}
              </span>
            </button>
            <div style={{ position: 'relative' }}>
              <div
                style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#3b82f6', color: '#fff', fontSize: '13px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                onClick={() => setUserMenuOpen(v => !v)}>
                {initials}
              </div>
              {userMenuOpen && (
                <div style={{
                  position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                  background: '#fff', border: '1px solid #e5e8eb', borderRadius: '14px',
                  minWidth: '190px', boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                  overflow: 'hidden', zIndex: 100,
                }}>
                  <div style={{ padding: '11px 14px', fontSize: '12px', color: '#8b95a1', borderBottom: '1px solid #f2f4f6' }}>{user.email}</div>
                  <div style={{ padding: '11px 14px', fontSize: '13px', fontWeight: 700, color: '#3b82f6', borderBottom: '1px solid #f2f4f6', display: 'flex', justifyContent: 'space-between' }}>
                    <span>내 포인트</span><span>{myPoints.toLocaleString()}P</span>
                  </div>
                  {[
                    { label: '챌린지 방',     href: '/challenge' },
                    { label: '아바타 꾸미기', href: '/profile/customize' },
                    { label: '프로필 꾸미기', href: '/shop/badges' },
                    { label: '포인트 충전',   href: '/points' },
                    { label: '포인트 내역',   href: '/points/history' },
                    { label: '내 프로필',     href: `/profile/${user.id}` },
                  ].map(item => (
                    <button key={item.href}
                      onClick={() => { router.push(item.href); setUserMenuOpen(false) }}
                      style={{ width: '100%', padding: '11px 14px', border: 'none', background: 'transparent', fontSize: '13px', color: '#191f28', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>
                      {item.label}
                    </button>
                  ))}
                  <button onClick={() => { supabase.auth.signOut(); setUserMenuOpen(false) }}
                    style={{ width: '100%', padding: '11px 14px', border: 'none', background: 'transparent', fontSize: '13px', color: '#f04452', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}>
                    로그아웃
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '6px' }}>
            <button onClick={() => setAuthOpen(true)}
              style={{ height: '32px', padding: '0 13px', borderRadius: '8px', border: '1px solid #e5e8eb', background: 'transparent', fontSize: '13px', fontWeight: 600, cursor: 'pointer', color: '#4e5968', fontFamily: 'inherit' }}>
              로그인
            </button>
            <button onClick={() => setAuthOpen(true)}
              style={{ height: '32px', padding: '0 13px', borderRadius: '8px', border: 'none', background: '#3b82f6', fontSize: '13px', fontWeight: 700, cursor: 'pointer', color: '#fff', fontFamily: 'inherit' }}>
              회원가입
            </button>
          </div>
        )}
      </nav>

      {/* 출석 토스트 */}
      {attendanceMsg && (
        <div style={{ position: 'fixed', top: '100px', left: '50%', transform: 'translateX(-50%)', background: '#191f28', color: '#fff', padding: '10px 20px', borderRadius: '10px', fontSize: '13px', fontWeight: 600, zIndex: 200, boxShadow: '0 4px 16px rgba(0,0,0,0.15)', whiteSpace: 'nowrap' }}>
          {attendanceMsg}
        </div>
      )}

      <div style={{ padding: '16px 14px 0', maxWidth: '560px', margin: '0 auto' }}>

        {/* ── 최상위 개발 기여자 배너 ── */}
        <div
          onClick={() => router.push('/profile/2dfd8ee8-ebfe-4d70-91c7-a72b757c66c5')}
          style={{
            background: '#fff', borderRadius: '14px', padding: '12px 16px',
            display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer',
            marginBottom: '12px', border: '1px solid #fde68a',
          }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'linear-gradient(135deg,#ffd700,#b8860b)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '15px', fontWeight: 800, color: '#1a0a00', border: '2px solid #fde68a', flexShrink: 0 }}>백</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '14px', fontWeight: 800, color: '#191f28' }}>백상하</span>
              <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '99px', background: '#fef3c7', color: '#92400e', border: '1px solid #fde68a' }}>최상위 개발 기여자</span>
            </div>
            <div style={{ fontSize: '11px', color: '#8b95a1', marginTop: '2px' }}>@dev.grade3 · ScoreWiki 후원자</div>
          </div>
          <span style={{ fontSize: '16px', color: '#c7cdd4' }}>›</span>
        </div>

        {/* ── 히어로 카드 ── */}
        {!user && (
          <div style={{
            background: '#fff', borderRadius: '16px', padding: '22px 20px',
            display: 'flex', alignItems: 'center', gap: '14px',
            marginBottom: '12px', border: '1px solid #e5e8eb',
            boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
          }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '17px', fontWeight: 900, color: '#191f28', lineHeight: 1.3, marginBottom: '6px' }}>
                특목고 입시 족보 공유
              </div>
              <div style={{ fontSize: '12px', color: '#8b95a1', lineHeight: 1.6 }}>
                가입 즉시 100P · 족보 2개 바로 열람
              </div>
              <button
                onClick={() => setAuthOpen(true)}
                style={{
                  marginTop: '12px', height: '38px', padding: '0 20px', borderRadius: '10px',
                  background: '#3b82f6', color: '#fff', border: 'none',
                  fontSize: '13px', fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit',
                }}>
                무료 가입
              </button>
            </div>
            <div style={{ fontSize: '52px', flexShrink: 0 }}>🎓</div>
          </div>
        )}

        {/* ── 퀵 메뉴 아이콘 ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '12px' }}>
          {[
            { icon: '📅', label: '출석+10P', action: handleAttendance, done: attendanceChecked },
            { icon: '🛒', label: '학습 상점', action: () => router.push('/points') },
            { icon: '🏆', label: '챌린지', action: () => router.push('/challenge') },
            { icon: '🎨', label: '아바타', action: () => router.push('/profile/customize') },
          ].map((item) => (
            <button
              key={item.label}
              onClick={item.action}
              disabled={item.done}
              style={{
                background: '#fff', border: '1px solid #e5e8eb', borderRadius: '14px',
                padding: '14px 8px', display: 'flex', flexDirection: 'column',
                alignItems: 'center', gap: '6px', cursor: item.done ? 'default' : 'pointer',
                fontFamily: 'inherit', transition: 'box-shadow 0.15s',
                opacity: item.done ? 0.55 : 1,
              }}>
              <span style={{ fontSize: '24px' }}>{item.icon}</span>
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#4e5968' }}>{item.done ? '출석완료' : item.label}</span>
            </button>
          ))}
        </div>

        {/* ── 누적 결제액 카드 ── */}
        <div style={{
          background: '#fff', borderRadius: '14px', padding: '16px 18px',
          display: 'flex', alignItems: 'center', gap: '14px',
          marginBottom: '16px', border: '1px solid #e5e8eb',
        }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', flexShrink: 0 }}>💳</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '11px', color: '#8b95a1' }}>누적 결제액</div>
            <div style={{ fontSize: '18px', fontWeight: 900, color: '#191f28' }}>
              {totalRevenue === 0
                ? '0만 0원'
                : `${Math.floor(totalRevenue / 10000)}만 ${(totalRevenue % 10000).toLocaleString()}원`}
              &nbsp;<span style={{ fontSize: '13px', color: '#8b95a1', fontWeight: 600 }}>{totalBuyers}명</span>
            </div>
          </div>
          <button
            onClick={() => router.push('/points')}
            style={{
              height: '36px', padding: '0 16px', borderRadius: '10px', border: 'none',
              background: '#3b82f6', color: '#fff', fontSize: '13px', fontWeight: 700,
              cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0,
            }}>
            충전
          </button>
        </div>

        {/* ── 상단 광고 ── */}
        <div style={{
          background: '#fff', borderRadius: '14px', marginBottom: '12px',
          overflow: 'hidden', border: '1px solid #e5e8eb', textAlign: 'center',
        }}>
          <div style={{ fontSize: '10px', color: '#c7cdd4', padding: '6px 0 2px' }}>광고</div>
          <KakaoAdFit adUnitId="DAN-7PA0fLrVXKXNsol4" width={320} height={100} />
        </div>

        {/* ── 글쓰기 배너 ── */}
        <div style={{
          background: '#fff', borderRadius: '14px', padding: '14px 16px',
          display: 'flex', alignItems: 'center', gap: '12px',
          marginBottom: '14px', border: '1px solid #fde68a',
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '14px', fontWeight: 800, color: '#92400e' }}>족보 등록하고 포인트 받기</div>
            <div style={{ fontSize: '12px', color: '#b45309', marginTop: '2px' }}>글 작성 시 25P 즉시 지급</div>
          </div>
          <button
            onClick={handlePostOpen}
            style={{
              height: '36px', padding: '0 16px', borderRadius: '10px', border: 'none',
              background: '#d97706', color: '#fff', fontSize: '13px', fontWeight: 700,
              cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0,
            }}>
            글쓰기
          </button>
        </div>

        {/* ── 보드 탭 (카드형) ── */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '12px',
        }}>
          {(['입시', '자유'] as BoardKey[]).map(b => (
            <button
              key={b}
              onClick={() => { setBoard(b); setActiveTab('전체') }}
              style={{
                padding: '13px 12px', borderRadius: '14px', border: 'none',
                background: board === b ? '#191f28' : '#fff',
                boxShadow: board === b ? '0 4px 16px rgba(25,31,40,0.18)' : 'none',
                cursor: 'pointer', fontFamily: 'inherit',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                border: board === b ? 'none' : '1px solid #e5e8eb',
              }}>
              <span style={{ fontSize: '16px' }}>{b === '입시' ? '📚' : '💬'}</span>
              <span style={{ fontSize: '14px', fontWeight: 800, color: board === b ? '#fff' : '#4e5968' }}>
                {b === '입시' ? '입시 족보' : '자유 게시판'}
              </span>
              {b === '자유' && (
                <span style={{ fontSize: '9px', fontWeight: 700, background: '#e8faf3', color: '#00875a', padding: '1px 5px', borderRadius: '99px' }}>무료</span>
              )}
            </button>
          ))}
        </div>

        {/* ── 카테고리 탭 (필 형) ── */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '10px', flexWrap: 'wrap' }}>
          {BOARD_TABS[board].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                height: '32px', padding: '0 14px', borderRadius: '99px',
                border: '1px solid #e5e8eb',
                background: activeTab === tab ? '#3b82f6' : '#fff',
                fontSize: '13px', fontWeight: activeTab === tab ? 700 : 500,
                color: activeTab === tab ? '#fff' : '#8b95a1',
                cursor: 'pointer', fontFamily: 'inherit',
              }}>
              {tab}
            </button>
          ))}
        </div>

        {/* ── 정렬 ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '14px' }}>
          {(['recent', 'likes', 'score'] as const).map(s => (
            <button
              key={s}
              onClick={() => setSort(s)}
              style={{
                height: '30px', padding: '0 12px', borderRadius: '99px',
                border: '1px solid #e5e8eb',
                background: sort === s ? '#191f28' : '#fff',
                fontSize: '12px', fontWeight: sort === s ? 700 : 500,
                color: sort === s ? '#fff' : '#8b95a1',
                cursor: 'pointer', fontFamily: 'inherit',
              }}>
              {s === 'recent' ? '최신' : s === 'likes' ? '좋아요' : '정확도'}
            </button>
          ))}
        </div>

        {/* ── 검색 ── */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px', background: '#fff',
          border: '1.5px solid #e5e8eb', borderRadius: '12px', padding: '0 14px',
          marginBottom: '16px',
        }}>
          <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="#8b95a1" strokeWidth="1.8">
            <circle cx="9" cy="9" r="6"/><path d="M15 15l-3-3" strokeLinecap="round"/>
          </svg>
          <input
            id="search-input"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="검색"
            style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: '14px', color: '#191f28', padding: '12px 0', fontFamily: 'inherit' }}
          />
        </div>

        {/* ── 자유 게시판 안내 ── */}
        {isFreeBoard && (
          <div style={{ marginBottom: '12px', borderRadius: '12px', padding: '12px 16px', background: '#fff', border: '1px solid #86efac' }}>
            <div style={{ fontSize: '13px', fontWeight: 800, color: '#166634' }}>자유 게시판은 무료로 열람 가능해요!</div>
            <div style={{ fontSize: '12px', color: '#16a34a' }}>잡담, 합격후기, 학교자랑, 오늘의질문</div>
          </div>
        )}

        {/* ── 비로그인 + 입시 배너 ── */}
        {!user && !isFreeBoard && (
          <div onClick={() => setAuthOpen(true)} style={{ marginBottom: '12px', borderRadius: '14px', padding: '16px', background: 'linear-gradient(135deg,#eff6ff,#dbeafe)', border: '1px solid #bfdbfe', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '14px', fontWeight: 900, color: '#1e40af', marginBottom: '3px' }}>🎁 가입하면 100P 무료!</div>
              <div style={{ fontSize: '12px', color: '#3b82f6' }}>족보 2개 바로 열람 가능</div>
            </div>
            <div style={{ height: '36px', padding: '0 16px', borderRadius: '10px', background: '#3b82f6', color: '#fff', fontSize: '13px', fontWeight: 700, display: 'flex', alignItems: 'center', flexShrink: 0 }}>
              무료 가입 →
            </div>
          </div>
        )}

        {/* ── 포인트 부족 배너 ── */}
        {user && myPoints < 50 && !isFreeBoard && (
          <div onClick={() => router.push('/points')} style={{ marginBottom: '12px', borderRadius: '14px', cursor: 'pointer', background: '#fff', border: '1px solid #bfdbfe', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#1e40af' }}>포인트가 부족해요!</div>
              <div style={{ fontSize: '12px', color: '#3b82f6' }}>충전하고 모든 족보를 열람하세요</div>
            </div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: '#3b82f6', background: '#eff6ff', padding: '6px 12px', borderRadius: '8px', border: '1px solid #bfdbfe', flexShrink: 0 }}>충전하기</div>
          </div>
        )}

        {/* ── 랭킹 & D-day (입시) ── */}
        {board === '입시' && <RankingBoard onPostClick={handlePostOpen} />}
        {board === '입시' && <DdayWidget user={user} />}

        {/* ── 중간 광고 (입시) ── */}
        {board === '입시' && (
          <div style={{ marginBottom: '16px', borderRadius: '14px', overflow: 'hidden', background: '#fff', border: '1px solid #e5e8eb', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#c7cdd4', paddingTop: '8px' }}>광고</div>
            <KakaoAdFit adUnitId="DAN-Kt2y8MBm5gK6HGPE" width={300} height={250} />
          </div>
        )}

        {/* ── 게시글 목록 ── */}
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

        {/* ── 하단 광고 ── */}
        <div style={{ marginTop: '20px', borderRadius: '14px', overflow: 'hidden', background: '#fff', border: '1px solid #e5e8eb', textAlign: 'center' }}>
          <div style={{ fontSize: '10px', color: '#c7cdd4', paddingTop: '6px' }}>광고</div>
          <KakaoAdFit adUnitId="DAN-7PA0fLrVXKXNsol4" width={320} height={100} />
        </div>

        {/* ── 푸터 ── */}
        <div style={{ marginTop: '28px', paddingTop: '20px', borderTop: '1px solid #e5e8eb', textAlign: 'center', fontSize: '11px', color: '#8b95a1', lineHeight: 2.2 }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: '#4e5968', marginBottom: '4px' }}>우진에듀랩 (WJedulab)</div>
          <div>대표자: 염우진 &nbsp;|&nbsp; 사업자등록번호: 243-09-03290</div>
          <div>충청남도 천안시 서북구 시청로 39, 106동 1001호 (불당동, 대동다승아파트)</div>
          <div>업태/종목: 정보통신업 / 응용 소프트웨어 개발 및 공급업, 전자상거래 소매업</div>
          <div>이메일: woojin052501@gmail.com &nbsp;|&nbsp; @adlink_official</div>
          <div style={{ marginTop: '12px', padding: '14px 16px', borderRadius: '12px', background: '#f8fafc', border: '1px solid #e5e8eb', textAlign: 'left', lineHeight: 1.9 }}>
            <div style={{ fontWeight: 800, color: '#4e5968', marginBottom: '6px', fontSize: '11px' }}>거래 책임 고지</div>
            <div style={{ fontSize: '11px', color: '#8b95a1' }}>
              모든 거래에 대한 책임과 환불, 민원 등은 <b style={{ color: '#4e5968' }}>우진에듀랩(WJedulab)</b>에서 진행합니다.
            </div>
            <div style={{ fontSize: '11px', color: '#8b95a1' }}>민원 담당자: 염우진 &nbsp;|&nbsp; woojin052501@gmail.com</div>
            <div style={{ fontSize: '11px', color: '#8b95a1', marginTop: '4px' }}>
              포인트 소진 기한은 <b style={{ color: '#4e5968' }}>결제 시점부터 1년 이내</b>이며, 미사용 포인트는 소멸됩니다.
            </div>
            <div style={{ fontSize: '11px', color: '#8b95a1' }}>
              환불 처리는 <b style={{ color: '#4e5968' }}>결제 수단(카드)으로만 가능</b>하며, 현금 환불은 불가합니다.
            </div>
          </div>
          <div style={{ marginTop: '10px', display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {[{ label: '이용약관', href: '/terms' }, { label: '개인정보 처리방침', href: '/privacy' }, { label: '환불 정책', href: '/refund' }, { label: '포인트 내역', href: '/points/history' }].map(item => (
              <a key={item.href} href={item.href} style={{ color: '#4e5968', textDecoration: 'underline', fontWeight: 600, fontSize: '12px' }}>{item.label}</a>
            ))}
          </div>
          <div style={{ marginTop: '8px' }}>© 2026 우진에듀랩 · All rights reserved.</div>
          <div style={{ fontSize: '10px', color: '#c7cdd4', marginTop: '2px' }}>본 서비스의 포인트는 디지털 재화이며, 소진 기한은 결제일로부터 1년입니다.</div>
        </div>

      </div>{/* /padding wrapper */}

      {/* ── FAB ── */}
      <button
        onClick={handlePostOpen}
        style={{
          position: 'fixed', bottom: '82px', right: '20px',
          width: '52px', height: '52px',
          background: '#3b82f6', color: '#fff', border: 'none',
          borderRadius: '16px', fontSize: '24px', cursor: 'pointer',
          fontFamily: 'inherit', boxShadow: '0 6px 24px rgba(59,130,246,0.38)',
          zIndex: 40, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
        ✏️
      </button>

      {/* ── 하단 네비게이션 바 ── */}
      <nav style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        height: '64px',
        background: '#fff',
        borderTop: '1px solid #e5e8eb',
        display: 'flex',
        zIndex: 60,
      }}>
        {[
          { icon: '🏠', label: '홈', action: () => router.push('/'), active: true },
          { icon: '🏆', label: '챌린지', action: () => router.push('/challenge') },
          { icon: '🛒', label: '상점',   action: () => router.push('/points') },
          { icon: '👤', label: '프로필', action: () => user ? router.push(`/profile/${user.id}`) : setAuthOpen(true) },
        ].map((item) => (
          <button
            key={item.label}
            onClick={item.action}
            style={{
              flex: 1, border: 'none', background: 'transparent',
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', gap: '3px', cursor: 'pointer',
              fontFamily: 'inherit',
            }}>
            <span style={{ fontSize: '22px' }}>{item.icon}</span>
            <span style={{ fontSize: '10px', fontWeight: item.active ? 700 : 500, color: item.active ? '#3b82f6' : '#8b95a1' }}>
              {item.label}
            </span>
            {item.active && <div style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#3b82f6' }} />}
          </button>
        ))}
      </nav>

      <NoticePopup />
      <AdminPanel isAdmin={isAdmin} />
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)}
        onSuccess={() => { setAuthOpen(false); refreshPoints() }} />
      <WikiPostForm isOpen={postOpen} onClose={() => setPostOpen(false)}
        onSuccess={handleSuccess} defaultBoard={board} />
    </div>
  )
}
