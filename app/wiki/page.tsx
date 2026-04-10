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

const C = {
  navy:'#1a1c2e', navy2:'#252847', purple:'#6366f1',
  gold:'#fbbf24', bg:'#f9fafb', white:'#ffffff',
  gray1:'#f3f4f6', gray2:'#e5e7eb', gray3:'#9ca3af', gray4:'#6b7280', dark:'#111827',
}
const SHADOW = '0 2px 12px rgba(0,0,0,0.07)'
const BANNER_HEIGHT = 80
const BOTTOM_NAV_H = 68

const AD_IDS = {
  top: 'DAN-7PA0fLrVXKXNsol4',
  mid: 'DAN-Kt2y8MBm5gK6HGPE',
  side: 'DAN-AEpQijOKBOBjKnqw',
}

type Board = '입시' | '자유'
type Tab = '전체'|'면접'|'내신'|'팁'|'잡담'|'합격후기'|'학교자랑'|'오늘의질문'
type Sort = 'recent'|'likes'|'score'

const BOARD_TABS = {
  입시: ['전체','면접','내신','팁'],
  자유: ['전체','잡담','합격후기','학교자랑','오늘의질문'],
}

export default function WikiPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [board, setBoard] = useState<Board>('입시')
  const [activeTab, setActiveTab] = useState<Tab>('전체')
  const [sort, setSort] = useState<Sort>('recent')
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [listKey, setListKey] = useState(0)
  const [myPoints, setMyPoints] = useState(0)
  const [attendedToday, setAttendedToday] = useState(false)
  const [attendanceMsg, setAttendanceMsg] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [isMobile, setIsMobile] = useState(true)
  const [totalSales, setTotalSales] = useState(0)
  const [buyerCount, setBuyerCount] = useState(0)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  useEffect(() => {
    const init = async () => {
      const { data: { user: u } } = await supabase.auth.getUser()
      setUser(u)
      if (u) {
        const { data: p } = await supabase.from('profiles').select('*').eq('id', u.id).single()
        setProfile(p)
        setMyPoints(p?.points ?? 0)
        getIsAdmin().then(setIsAdmin)
        // 오늘 출석 여부
        const today = new Date().toISOString().slice(0, 10)
        const { data: att } = await supabase
          .from('daily_attendance').select('id')
          .eq('user_id', u.id).eq('date', today).maybeSingle()
        setAttendedToday(!!att)
      }
      const { data: sales } = await supabase
        .from('point_requests').select('amount').eq('status', 'completed')
      if (sales) setTotalSales(sales.reduce((a: number, b: any) => a + b.amount, 0))
      const { count } = await supabase
        .from('point_requests').select('user_id', { count: 'exact', head: true })
        .eq('status', 'completed')
      if (count) setBuyerCount(count)
    }
    init()
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  const refreshPoints = useCallback(async () => {
    const pts = await getMyPoints()
    setMyPoints(pts)
    setListKey(k => k + 1)
  }, [])

  const handleAttendance = async () => {
    if (!user) { setAuthOpen(true); return }
    if (attendedToday) { setAttendanceMsg('오늘은 이미 출석했어요!'); setTimeout(() => setAttendanceMsg(''), 2000); return }
    const today = new Date().toISOString().slice(0, 10)
    const { error } = await supabase.from('daily_attendance').insert({ user_id: user.id, date: today })
    if (error) { setAttendanceMsg('오늘은 이미 출석했어요!'); setAttendedToday(true); setTimeout(() => setAttendanceMsg(''), 2000); return }
    await supabase.rpc('grant_points', { p_user_id: user.id, p_amount: 10, p_desc: '출석 체크' })
    setMyPoints(p => p + 10)
    setAttendedToday(true)
    setAttendanceMsg('출석 완료! +10P 🎉')
    setTimeout(() => setAttendanceMsg(''), 2500)
  }

  const handlePostOpen = () => {
    if (!user) { setAuthOpen(true); return }
    setShowForm(true)
  }

  const handleSuccess = useCallback(() => {
    setShowForm(false); refreshPoints()
  }, [refreshPoints])

  const nickname = profile?.nickname ?? user?.email?.split('@')[0] ?? '게스트'
  const initial = nickname[0]?.toUpperCase() ?? 'G'
  const isFreeBoard = board === '자유'
  const tabs = BOARD_TABS[board] as Tab[]

  return (
    <div style={{ minHeight: '100vh', background: C.bg,
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif" }}>

      {/* ── NAV ── */}
      <nav style={{ position: 'sticky', top: `${BANNER_HEIGHT}px`, zIndex: 50,
        background: C.white, borderBottom: `1px solid ${C.gray2}`, height: '56px',
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: '10px',
        boxShadow: '0 1px 8px rgba(0,0,0,0.04)' }}>

        <div onClick={() => router.push('/wiki')}
          style={{ cursor: 'pointer', fontSize: '20px', fontWeight: 900,
            color: C.navy, letterSpacing: '-0.5px', flexShrink: 0 }}>
          Score<span style={{ color: C.purple }}>Wiki</span>
        </div>
        <div style={{ flex: 1 }} />

        {showSearch ? (
          <div style={{ display: 'flex', gap: '6px', flex: 1 }}>
            <input autoFocus value={searchInput} onChange={e => setSearchInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') { setSearch(searchInput); setShowSearch(false) } }}
              placeholder="학교명, 내용 검색..."
              style={{ flex: 1, height: '36px', borderRadius: '10px', padding: '0 12px',
                border: `1.5px solid ${C.purple}`, fontSize: '13px', outline: 'none',
                background: C.white, color: C.dark, fontFamily: 'inherit' }} />
            <button onClick={() => { setSearch(searchInput); setShowSearch(false) }}
              style={{ height: '36px', padding: '0 12px', borderRadius: '10px', border: 'none',
                background: C.purple, color: C.white, fontSize: '12px', fontWeight: 700,
                cursor: 'pointer', fontFamily: 'inherit' }}>검색</button>
            <button onClick={() => { setShowSearch(false); setSearchInput(''); setSearch('') }}
              style={{ height: '36px', width: '36px', borderRadius: '10px', border: 'none',
                background: C.gray1, color: C.gray4, cursor: 'pointer', fontSize: '14px' }}>✕</button>
          </div>
        ) : (
          <>
            <button onClick={() => setShowSearch(true)}
              style={{ width: '36px', height: '36px', borderRadius: '10px', border: 'none',
                background: C.gray1, cursor: 'pointer', fontSize: '16px',
                display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🔍</button>
            {user ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button onClick={() => router.push('/points')}
                  style={{ height: '34px', padding: '0 10px', borderRadius: '10px', border: 'none',
                    background: C.navy, cursor: 'pointer', fontFamily: 'inherit' }}>
                  <span style={{ fontSize: '11px', color: C.gold, fontWeight: 800 }}>
                    {myPoints.toLocaleString()}P
                  </span>
                </button>
                <div onClick={() => router.push(`/profile/${user.id}`)}
                  style={{ width: '34px', height: '34px', borderRadius: '50%',
                    background: C.purple, color: C.white, fontSize: '13px', fontWeight: 800,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', flexShrink: 0 }}>
                  {initial}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '6px' }}>
                <button onClick={() => setAuthOpen(true)}
                  style={{ height: '34px', padding: '0 12px', borderRadius: '10px',
                    border: `1px solid ${C.gray2}`, background: C.white, fontSize: '12px',
                    fontWeight: 600, cursor: 'pointer', color: C.gray4, fontFamily: 'inherit' }}>
                  로그인
                </button>
                <button onClick={() => setAuthOpen(true)}
                  style={{ height: '34px', padding: '0 12px', borderRadius: '10px', border: 'none',
                    background: C.purple, color: C.white, fontSize: '12px', fontWeight: 700,
                    cursor: 'pointer', fontFamily: 'inherit' }}>
                  회원가입
                </button>
              </div>
            )}
          </>
        )}
      </nav>

      {/* 출석 토스트 */}
      {attendanceMsg && (
        <div style={{ position: 'fixed', top: `${BANNER_HEIGHT + 64}px`, left: '50%',
          transform: 'translateX(-50%)', background: C.navy, color: C.white,
          padding: '10px 20px', borderRadius: '10px', fontSize: '13px', fontWeight: 700,
          zIndex: 200, boxShadow: '0 4px 16px rgba(0,0,0,0.2)', whiteSpace: 'nowrap' }}>
          {attendanceMsg}
        </div>
      )}

      {/* ── 상단 광고 ── */}
      <div style={{ background: C.white, borderBottom: `1px solid ${C.gray2}`,
        display: 'flex', justifyContent: 'center', padding: '10px 0' }}>
        <KakaoAdFit adUnitId={AD_IDS.top} width={320} height={100} />
      </div>

      {/* ── 개발 기여자 배너 ── */}
      <div onClick={() => router.push('/profile/2dfd8ee8-ebfe-4d70-91c7-a72b757c66c5')}
        style={{ background: C.white, padding: '10px 16px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: '12px',
          borderBottom: `1px solid ${C.gray2}` }}>
        <div style={{ width: '34px', height: '34px', borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg, #ffd700, #b8860b)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '14px', fontWeight: 800, color: '#1a0a00', border: '2px solid #fde68a' }}>백</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '13px', fontWeight: 800, color: C.dark }}>백상하</span>
            <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 7px',
              borderRadius: '99px', background: '#fef3c7', color: '#92400e',
              border: '1px solid #fde68a' }}>최상위 개발 기여자</span>
          </div>
          <div style={{ fontSize: '11px', color: C.gray3 }}>@dev.grade3 · ScoreWiki 후원자</div>
        </div>
        <span style={{ fontSize: '16px', color: C.gray2 }}>›</span>
      </div>

      <div style={{ display: 'flex' }}>

        {/* ── PC 사이드바 ── */}
        {!isMobile && (
          <aside style={{ width: '220px', minWidth: '220px', background: C.white,
            borderRight: `1px solid ${C.gray2}`, minHeight: 'calc(100vh - 56px)',
            padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>

            {/* 카테고리 */}
            {tabs.map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                style={{ width: '100%', padding: '9px 12px', borderRadius: '10px', border: 'none',
                  fontSize: '13px', fontWeight: activeTab === tab ? 700 : 500, textAlign: 'left',
                  color: activeTab === tab ? C.purple : C.gray4,
                  background: activeTab === tab ? '#ede9fe' : 'transparent',
                  cursor: 'pointer', fontFamily: 'inherit' }}>
                {tab}
              </button>
            ))}

            {/* 포인트 카드 (PC) */}
            {user && (
              <div style={{ marginTop: '12px', borderRadius: '14px',
                background: `linear-gradient(135deg, ${C.navy}, ${C.navy2})`,
                padding: '16px', color: C.white }}>
                <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.5)',
                  letterSpacing: '1px', marginBottom: '4px' }}>MY POINTS</div>
                <div style={{ fontSize: '22px', fontWeight: 900, color: C.gold }}>
                  {myPoints.toLocaleString()}P
                </div>
                <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
                  <button onClick={() => router.push('/points')}
                    style={{ flex: 1, height: '28px', background: 'rgba(255,255,255,0.15)',
                      border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px',
                      fontSize: '11px', fontWeight: 600, color: C.white, cursor: 'pointer',
                      fontFamily: 'inherit' }}>충전</button>
                  <button onClick={() => router.push('/points/history')}
                    style={{ flex: 1, height: '28px', background: 'rgba(255,255,255,0.15)',
                      border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px',
                      fontSize: '11px', fontWeight: 600, color: C.white, cursor: 'pointer',
                      fontFamily: 'inherit' }}>내역</button>
                </div>
              </div>
            )}

            {/* 빠른 링크 */}
            {[
              { label: '🛒 학습 상점', href: '/shop', bg: '#f0fdf4', border: '#86efac', color: '#166534' },
              { label: '🏆 챌린지 방', href: '/challenge', bg: '#f0f4ff', border: '#c7d7fe', color: '#3b4dd4' },
              { label: '🎨 아바타 꾸미기', href: '/profile/customize', bg: '#fdf4ff', border: '#e9d5ff', color: '#7c3aed' },
              { label: '🏅 프로필 꾸미기', href: '/shop/badges', bg: '#fef9c3', border: '#fde68a', color: '#92400e' },
            ].map(item => (
              <button key={item.href} onClick={() => router.push(item.href)}
                style={{ marginTop: '4px', width: '100%', padding: '9px 12px',
                  background: item.bg, border: `1px solid ${item.border}`, borderRadius: '10px',
                  color: item.color, fontSize: '12px', fontWeight: 700, cursor: 'pointer',
                  fontFamily: 'inherit', textAlign: 'left' }}>
                {item.label}
              </button>
            ))}

            {/* 사이드 광고 */}
            <div style={{ marginTop: '16px' }}>
              <KakaoAdFit adUnitId={AD_IDS.side} width={160} height={600} />
            </div>
          </aside>
        )}

        {/* ── 메인 콘텐츠 ── */}
        <main style={{ flex: 1, padding: isMobile ? '14px 14px' : '20px 20px',
          minWidth: 0, paddingBottom: `${BOTTOM_NAV_H + 16}px` }}>

          {/* 유저 카드 */}
          {user && (
            <div style={{ borderRadius: '20px',
              background: `linear-gradient(135deg, ${C.navy} 0%, ${C.navy2} 100%)`,
              padding: '20px', marginBottom: '14px', position: 'relative', overflow: 'hidden',
              boxShadow: '0 8px 32px rgba(26,28,46,0.28)' }}>
              <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '120px',
                height: '120px', borderRadius: '50%', background: 'rgba(99,102,241,0.15)' }} />

              <div style={{ display: 'flex', alignItems: 'flex-start',
                justifyContent: 'space-between', position: 'relative' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '50%',
                    background: 'linear-gradient(135deg, #818cf8, #6366f1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '17px', fontWeight: 900, color: C.white,
                    border: '2px solid rgba(255,255,255,0.2)', flexShrink: 0 }}>
                    {initial}
                  </div>
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: C.white, marginBottom: '2px' }}>
                      {nickname} 님
                    </div>
                    <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)' }}>ScoreWiki 멤버</div>
                  </div>
                </div>
                <button onClick={handleAttendance}
                  style={{ width: '42px', height: '42px', borderRadius: '12px', border: 'none',
                    background: attendedToday ? 'rgba(255,255,255,0.08)' : 'rgba(251,191,36,0.15)',
                    cursor: attendedToday ? 'default' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '20px', opacity: attendedToday ? 0.5 : 1 }}>
                  {attendedToday ? '✅' : '⭐'}
                </button>
              </div>

              <div style={{ marginTop: '16px', position: 'relative' }}>
                <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)',
                  letterSpacing: '1px', fontWeight: 600, marginBottom: '3px' }}>MY POINTS</div>
                <div style={{ fontSize: '28px', fontWeight: 900, color: C.gold, letterSpacing: '-1px' }}>
                  {myPoints.toLocaleString()}
                  <span style={{ fontSize: '13px', fontWeight: 700, marginLeft: '4px',
                    color: 'rgba(251,191,36,0.7)' }}>P</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '6px', marginTop: '12px', flexWrap: 'wrap', position: 'relative' }}>
                {profile?.role === 'admin' && (
                  <span style={{ fontSize: '10px', fontWeight: 700, padding: '3px 9px',
                    borderRadius: '99px', background: 'rgba(99,102,241,0.3)',
                    color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.4)' }}>👑 관리자</span>
                )}
                {profile?.is_pioneer && (
                  <span style={{ fontSize: '10px', fontWeight: 700, padding: '3px 9px',
                    borderRadius: '99px', background: 'rgba(251,191,36,0.15)',
                    color: C.gold, border: '1px solid rgba(251,191,36,0.3)' }}>🔥 개척자</span>
                )}
                <span style={{ fontSize: '10px', fontWeight: 600, padding: '3px 9px',
                  borderRadius: '99px', background: 'rgba(255,255,255,0.1)',
                  color: attendedToday ? 'rgba(16,185,129,0.8)' : 'rgba(255,255,255,0.5)' }}>
                  {attendedToday ? '✅ 출석 완료' : '⭐ 출석 +10P'}
                </span>
              </div>
            </div>
          )}

          {/* 비로그인 */}
          {!user && (
            <div style={{ borderRadius: '20px',
              background: `linear-gradient(135deg, ${C.navy}, ${C.navy2})`,
              padding: '22px 20px', marginBottom: '14px', textAlign: 'center',
              boxShadow: '0 8px 32px rgba(26,28,46,0.25)' }}>
              <div style={{ fontSize: '26px', marginBottom: '8px' }}>🎓</div>
              <div style={{ fontSize: '17px', fontWeight: 900, color: C.white, marginBottom: '6px' }}>
                특목고 입시 족보 공유
              </div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)', marginBottom: '14px', lineHeight: 1.7 }}>
                가입 즉시 100P 지급 · 족보 2개 바로 열람
              </div>
              <button onClick={() => setAuthOpen(true)}
                style={{ height: '44px', padding: '0 28px', borderRadius: '12px', border: 'none',
                  background: C.purple, color: C.white, fontSize: '14px', fontWeight: 800,
                  cursor: 'pointer', fontFamily: 'inherit',
                  boxShadow: '0 4px 16px rgba(99,102,241,0.4)' }}>
                무료 회원가입 →
              </button>
            </div>
          )}

          {/* 랭킹 + 디데이 (입시 게시판) */}
          {board === '입시' && <RankingBoard onPostClick={handlePostOpen} />}
          {board === '입시' && <DdayWidget user={user} />}

          {/* 중간 광고 (입시 게시판) */}
          {board === '입시' && (
            <div style={{ borderRadius: '14px', overflow: 'hidden', background: C.white,
              border: `1px solid ${C.gray1}`, marginBottom: '14px', boxShadow: SHADOW }}>
              <div style={{ fontSize: '10px', color: C.gray3, textAlign: 'center', paddingTop: '8px' }}>광고</div>
              <KakaoAdFit adUnitId={AD_IDS.mid} width={300} height={250} />
            </div>
          )}

          {/* 누적 결제 배너 */}
          <div style={{ borderRadius: '12px', background: C.white, padding: '12px 16px',
            marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '12px',
            boxShadow: SHADOW, border: `1px solid ${C.gray1}` }}>
            <div style={{ fontSize: '18px' }}>💳</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '11px', color: C.gray3, marginBottom: '1px' }}>누적 결제액</div>
              <div style={{ fontSize: '15px', fontWeight: 900, color: C.purple }}>
                {Math.floor(totalSales / 10000)}만 {totalSales % 10000}원
                <span style={{ fontSize: '11px', fontWeight: 500, color: C.gray3, marginLeft: '8px' }}>
                  {buyerCount}명 구매
                </span>
              </div>
            </div>
            <button onClick={() => router.push('/points')}
              style={{ height: '30px', padding: '0 12px', borderRadius: '8px', border: 'none',
                background: C.purple, color: C.white, fontSize: '11px', fontWeight: 700,
                cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0 }}>충전</button>
          </div>

          {/* 모바일 빠른 접근 카드 */}
          {isMobile && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '14px' }}>
              {[
                { icon:'📅', label:'출석 +10P', sub:attendedToday?'완료':'매일 지급', action:handleAttendance, border:attendedToday?C.gray2:'#bfdbfe', color:attendedToday?C.gray3:'#1d4ed8' },
                { icon:'🛒', label:'학습 상점', sub:'AI·PDF 자료', action:()=>router.push('/shop'), border:'#86efac', color:'#166534' },
                { icon:'🏆', label:'챌린지', sub:'500P 배팅·상금', action:()=>router.push('/challenge'), border:'#c7d7fe', color:'#3b4dd4' },
                { icon:'🎨', label:'아바타', sub:'캐릭터 커스텀', action:()=>router.push('/profile/customize'), border:'#fde68a', color:'#92400e' },
              ].map((item, i) => (
                <div key={i} onClick={item.action}
                  style={{ borderRadius: '12px', padding: '12px', background: C.white,
                    border: `1px solid ${item.border}`, cursor: 'pointer', boxShadow: SHADOW }}>
                  <div style={{ fontSize: '18px', marginBottom: '4px' }}>{item.icon}</div>
                  <div style={{ fontSize: '12px', fontWeight: 800, color: item.color }}>{item.label}</div>
                  <div style={{ fontSize: '10px', color: C.gray3, marginTop: '2px' }}>{item.sub}</div>
                </div>
              ))}
            </div>
          )}

          {/* 자유 게시판 안내 */}
          {isFreeBoard && (
            <div style={{ marginBottom: '12px', borderRadius: '12px', padding: '12px 14px',
              background: C.white, border: '1px solid #86efac', boxShadow: SHADOW }}>
              <div style={{ fontSize: '13px', fontWeight: 800, color: '#166534' }}>
                자유 게시판은 무료로 열람 가능해요!
              </div>
              <div style={{ fontSize: '12px', color: '#16a34a' }}>잡담, 합격후기, 학교자랑, 오늘의질문</div>
            </div>
          )}

          {/* 포인트 부족 배너 */}
          {user && myPoints < 50 && !isFreeBoard && (
            <div onClick={() => router.push('/points')}
              style={{ marginBottom: '12px', borderRadius: '12px', cursor: 'pointer',
                background: C.white, border: `1px solid ${C.gray2}`, padding: '12px 14px',
                display: 'flex', alignItems: 'center', gap: '10px', boxShadow: SHADOW }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: C.navy }}>포인트가 부족해요!</div>
                <div style={{ fontSize: '12px', color: C.gray3 }}>충전하고 모든 족보를 열람하세요</div>
              </div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: C.purple,
                background: '#ede9fe', padding: '6px 12px', borderRadius: '8px',
                border: '1px solid #ddd6fe', flexShrink: 0 }}>충전하기</div>
            </div>
          )}

          {/* 글쓰기 배너 */}
          <div style={{ marginBottom: '14px', borderRadius: '12px', padding: '12px 14px',
            background: C.white, border: '1px solid #fde68a',
            display: 'flex', alignItems: 'center', gap: '10px', boxShadow: SHADOW }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: 800, color: '#92400e' }}>족보 등록하고 포인트 받기</div>
              <div style={{ fontSize: '12px', color: '#b45309' }}>글 작성 시 25P 즉시 지급</div>
            </div>
            <button onClick={handlePostOpen}
              style={{ height: '32px', padding: '0 14px', borderRadius: '8px',
                background: '#d97706', color: C.white, border: 'none',
                fontSize: '12px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
              글쓰기
            </button>
          </div>

          {/* 게시판 탭 */}
          <div style={{ display: 'flex', background: C.gray1, borderRadius: '12px',
            padding: '4px', marginBottom: '12px', gap: '4px' }}>
            {(['입시', '자유'] as Board[]).map(b => (
              <button key={b} onClick={() => { setBoard(b); setActiveTab('전체') }}
                style={{ flex: 1, height: '36px', borderRadius: '9px', border: 'none',
                  background: board === b ? C.white : 'transparent',
                  color: board === b ? C.navy : C.gray3,
                  fontSize: '13px', fontWeight: board === b ? 800 : 500,
                  cursor: 'pointer', fontFamily: 'inherit',
                  boxShadow: board === b ? SHADOW : 'none', transition: 'all 0.15s' }}>
                {b === '입시' ? '📚 입시 족보' : '💬 자유 게시판'}
              </button>
            ))}
          </div>

          {/* 카테고리 탭 */}
          <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', marginBottom: '10px',
            paddingBottom: '4px', scrollbarWidth: 'none' }}>
            {tabs.map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                style={{ flexShrink: 0, height: '32px', padding: '0 14px', borderRadius: '99px',
                  border: `1.5px solid ${activeTab === tab ? C.purple : C.gray2}`,
                  background: activeTab === tab ? C.purple : C.white,
                  color: activeTab === tab ? C.white : C.gray4,
                  fontSize: '12px', fontWeight: activeTab === tab ? 700 : 500,
                  cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }}>
                {tab}
              </button>
            ))}
          </div>

          {/* 정렬 + 글쓰기 */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
            <div style={{ display: 'flex', gap: '6px' }}>
              {([['recent','최신'],['likes','좋아요'],['score','정확도']] as [Sort,string][]).map(([s,label]) => (
                <button key={s} onClick={() => setSort(s)}
                  style={{ height: '28px', padding: '0 10px', borderRadius: '8px',
                    border: `1px solid ${sort === s ? C.navy : C.gray2}`,
                    background: sort === s ? C.navy : C.white,
                    color: sort === s ? C.white : C.gray4,
                    fontSize: '11px', fontWeight: sort === s ? 700 : 500,
                    cursor: 'pointer', fontFamily: 'inherit' }}>
                  {label}
                </button>
              ))}
            </div>
            {user && (
              <button onClick={handlePostOpen}
                style={{ height: '34px', padding: '0 14px', borderRadius: '10px', border: 'none',
                  background: C.purple, color: C.white, fontSize: '12px', fontWeight: 700,
                  cursor: 'pointer', fontFamily: 'inherit',
                  boxShadow: '0 3px 12px rgba(99,102,241,0.35)',
                  display: 'flex', alignItems: 'center', gap: '5px' }}>
                ✏️ 글 등록
              </button>
            )}
          </div>

          {/* 게시글 목록 */}
          <WikiList
            refreshTrigger={listKey}
            search={search}
            activeTab={activeTab}
            sort={sort}
            isUnlocked={isFreeBoard || isAdmin}
            board={board}
            myPoints={myPoints}
            onPointsChange={refreshPoints}
          />

          {/* 하단 광고 */}
          <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'center',
            borderRadius: '14px', overflow: 'hidden', background: C.white,
            border: `1px solid ${C.gray1}`, boxShadow: SHADOW }}>
            <div>
              <div style={{ fontSize: '10px', color: C.gray3, textAlign: 'center', paddingTop: '8px' }}>광고</div>
              <KakaoAdFit adUnitId={AD_IDS.top} width={320} height={100} />
            </div>
          </div>

          {/* 푸터 */}
          <div style={{ marginTop: '28px', paddingTop: '20px', borderTop: `1px solid ${C.gray2}`,
            textAlign: 'center', fontSize: '11px', color: C.gray3, lineHeight: 2 }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: C.gray4, marginBottom: '4px' }}>
              우진에듀랩 (WJedulab)
            </div>
            <div>대표자: 염우진 · 사업자등록번호: 243-09-03290</div>
            <div>충청남도 천안시 서북구 시청로 39, 106동 1001호</div>
            <div>woojin052501@gmail.com</div>
            <div style={{ marginTop: '10px', display: 'flex', gap: '10px',
              justifyContent: 'center', flexWrap: 'wrap' }}>
              {[{label:'이용약관',href:'/terms'},{label:'개인정보 처리방침',href:'/privacy'},
                {label:'환불 정책',href:'/refund'},{label:'포인트 내역',href:'/points/history'}
              ].map(item => (
                <a key={item.href} href={item.href}
                  style={{ color: C.gray4, textDecoration: 'underline', fontSize: '12px', fontWeight: 600 }}>
                  {item.label}
                </a>
              ))}
            </div>
            <div style={{ marginTop: '8px' }}>© 2026 우진에듀랩 · All rights reserved.</div>
          </div>
        </main>
      </div>

      {/* ── 하단 네비 (모바일) ── */}
      {isMobile && (
        <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50,
          background: C.white, borderTop: `1px solid ${C.gray2}`,
          height: `${BOTTOM_NAV_H}px`, display: 'flex', alignItems: 'center',
          padding: '0 8px 8px', boxShadow: '0 -4px 16px rgba(0,0,0,0.06)' }}>
          {[
            { icon:'🏠', label:'홈', path:'/wiki', active:true },
            { icon:'🏆', label:'챌린지', path:'/challenge', active:false },
            { icon:'🛒', label:'상점', path:'/shop', active:false },
            { icon:'👤', label:'프로필', path:user?`/profile/${user?.id}`:'/wiki', active:false },
          ].map((item, i) => (
            <button key={i} onClick={() => router.push(item.path)}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', gap: '3px', height: '100%', border: 'none',
                background: 'transparent', cursor: 'pointer', position: 'relative',
                fontFamily: 'inherit' }}>
              <span style={{ fontSize: '20px', lineHeight: 1 }}>{item.icon}</span>
              <span style={{ fontSize: '10px', fontWeight: item.active ? 700 : 500,
                color: item.active ? C.purple : C.gray3 }}>{item.label}</span>
              {item.active && (
                <div style={{ position: 'absolute', bottom: '2px', width: '4px', height: '4px',
                  borderRadius: '50%', background: C.purple }} />
              )}
            </button>
          ))}
        </nav>
      )}

      {/* FAB (PC) */}
      {!isMobile && user && (
        <button onClick={handlePostOpen}
          style={{ position: 'fixed', bottom: '28px', right: '24px', height: '48px',
            padding: '0 22px', background: C.purple, color: C.white, border: 'none',
            borderRadius: '12px', fontSize: '14px', fontWeight: 700, cursor: 'pointer',
            fontFamily: 'inherit', boxShadow: '0 4px 20px rgba(99,102,241,0.4)', zIndex: 40 }}>
          ✏️ 글 등록
        </button>
      )}

      {/* ── 모달/패널 ── */}
      <NoticePopup />
      <AdminPanel isAdmin={isAdmin} />
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)}
        onSuccess={() => { setAuthOpen(false); refreshPoints() }} />
      <WikiPostForm isOpen={showForm} onClose={() => setShowForm(false)}
        onSuccess={handleSuccess} defaultBoard={board} />
    </div>
  )
}
