'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase, getIsAdmin } from '@/lib/supabase'
import WikiList from '@/components/WikiList'
import WikiPostForm from '@/components/WikiPostForm'

const C = {
  navy:'#1a1c2e', navy2:'#252847', purple:'#6366f1', purpleL:'#818cf8',
  gold:'#fbbf24', bg:'#f9fafb', white:'#ffffff',
  gray1:'#f3f4f6', gray2:'#e5e7eb', gray3:'#9ca3af', gray4:'#6b7280', dark:'#111827',
}
const SHADOW = '0 2px 12px rgba(0,0,0,0.07)'
const BANNER_HEIGHT = 80
const NAV_H = 64
const BOTTOM_NAV_H = 68

type Board = '입시' | '자유'
type Tab = '전체'|'면접'|'내신'|'팁'|'잡담'|'합격후기'|'학교자랑'|'오늘의질문'
type Sort = 'recent'|'likes'|'score'

const TABS: Tab[] = ['전체','면접','내신','팁','잡담','합격후기','학교자랑','오늘의질문']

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
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [myPoints, setMyPoints] = useState(0)
  const [totalSales, setTotalSales] = useState(0)
  const [buyerCount, setBuyerCount] = useState(0)
  const [showSearch, setShowSearch] = useState(false)
  const [attendedToday, setAttendedToday] = useState(false)

  useEffect(() => {
    const init = async () => {
      const { data: { user: u } } = await supabase.auth.getUser()
      setUser(u)
      if (u) {
        const { data: p } = await supabase.from('profiles').select('*').eq('id', u.id).single()
        setProfile(p)
        setMyPoints(p?.points ?? 0)
        getIsAdmin().then(setIsAdmin)

        // 오늘 출석 여부 확인
        const today = new Date().toISOString().slice(0, 10)
        const { data: att } = await supabase
          .from('daily_attendance')
          .select('id')
          .eq('user_id', u.id)
          .eq('date', today)
          .maybeSingle()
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
  }, [])

  const handleAttendance = async () => {
    if (!user) return
    if (attendedToday) { alert('오늘은 이미 출석했어요!'); return }

    const today = new Date().toISOString().slice(0, 10)

    // daily_attendance에 오늘 행 삽입 (중복 방지)
    const { error: insertErr } = await supabase
      .from('daily_attendance')
      .insert({ user_id: user.id, date: today })

    if (insertErr) {
      // unique constraint 위반 = 이미 출석
      alert('오늘은 이미 출석했어요!')
      setAttendedToday(true)
      return
    }

    // 포인트 지급
    await supabase.rpc('grant_points', {
      p_user_id: user.id,
      p_amount: 10,
      p_desc: '출석 체크',
    })
    setMyPoints(p => p + 10)
    setAttendedToday(true)
    alert('출석 완료! +10P 지급됐어요 🎉')
  }

  const refreshPoints = async () => {
    if (!user) return
    const { data: p } = await supabase.from('profiles').select('points').eq('id', user.id).single()
    if (p) setMyPoints(p.points)
    setRefreshTrigger(t => t + 1)
  }

  const nickname = profile?.nickname ?? user?.email?.split('@')[0] ?? '게스트'
  const initial = nickname[0]?.toUpperCase() ?? 'G'

  return (
    <div style={{ minHeight: '100vh', background: C.bg,
      fontFamily: "-apple-system,'Apple SD Gothic Neo',sans-serif" }}>

      {/* NAV */}
      <nav style={{ position: 'sticky', top: `${BANNER_HEIGHT}px`, zIndex: 50,
        background: C.white, borderBottom: `1px solid ${C.gray2}`, height: `${NAV_H}px`,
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
                  style={{ display: 'flex', alignItems: 'center', gap: '5px', height: '34px',
                    padding: '0 10px', borderRadius: '10px', border: 'none',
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
              <button onClick={() => router.push('/wiki')}
                style={{ height: '34px', padding: '0 14px', borderRadius: '10px', border: 'none',
                  background: C.purple, color: C.white, fontSize: '12px', fontWeight: 700,
                  cursor: 'pointer', fontFamily: 'inherit' }}>로그인</button>
            )}
          </>
        )}
      </nav>

      <div style={{ padding: '16px 14px', paddingBottom: `${BOTTOM_NAV_H + 16}px` }}>

        {/* 유저 카드 */}
        {user && (
          <div style={{ borderRadius: '20px',
            background: `linear-gradient(135deg, ${C.navy} 0%, ${C.navy2} 100%)`,
            padding: '20px', marginBottom: '14px', position: 'relative', overflow: 'hidden',
            boxShadow: '0 8px 32px rgba(26,28,46,0.28)' }}>
            <div style={{ position: 'absolute', top: '-30px', right: '-30px', width: '120px',
              height: '120px', borderRadius: '50%', background: 'rgba(99,102,241,0.15)' }} />
            <div style={{ position: 'absolute', bottom: '-20px', left: '40%', width: '80px',
              height: '80px', borderRadius: '50%', background: 'rgba(251,191,36,0.08)' }} />

            <div style={{ display: 'flex', alignItems: 'flex-start',
              justifyContent: 'space-between', position: 'relative' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '46px', height: '46px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, #818cf8, #6366f1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '18px', fontWeight: 900, color: C.white,
                  border: '2px solid rgba(255,255,255,0.2)', flexShrink: 0 }}>
                  {initial}
                </div>
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: C.white, marginBottom: '2px' }}>
                    {nickname} 님
                  </div>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)' }}>
                    ScoreWiki 멤버
                  </div>
                </div>
              </div>

              {/* 출석 버튼 */}
              <button onClick={handleAttendance}
                style={{ width: '42px', height: '42px', borderRadius: '12px', border: 'none',
                  background: attendedToday ? 'rgba(255,255,255,0.08)' : 'rgba(251,191,36,0.15)',
                  cursor: attendedToday ? 'default' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '20px', position: 'relative', opacity: attendedToday ? 0.5 : 1 }}>
                {attendedToday ? '✅' : '⭐'}
                {!attendedToday && (
                  <div style={{ position: 'absolute', top: '-4px', right: '-4px', width: '14px',
                    height: '14px', borderRadius: '50%', background: '#10b981',
                    border: `2px solid ${C.navy}`, fontSize: '7px', color: C.white,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>+</div>
                )}
              </button>
            </div>

            <div style={{ marginTop: '18px', position: 'relative' }}>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.4)',
                letterSpacing: '1px', fontWeight: 600, marginBottom: '4px' }}>MY POINTS</div>
              <div style={{ fontSize: '30px', fontWeight: 900, color: C.gold, letterSpacing: '-1px' }}>
                {myPoints.toLocaleString()}
                <span style={{ fontSize: '14px', fontWeight: 700, marginLeft: '4px',
                  color: 'rgba(251,191,36,0.7)' }}>P</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '6px', marginTop: '14px',
              flexWrap: 'wrap', position: 'relative' }}>
              {profile?.role === 'admin' && (
                <span style={{ fontSize: '10px', fontWeight: 700, padding: '3px 9px',
                  borderRadius: '99px', background: 'rgba(99,102,241,0.3)',
                  color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.4)' }}>
                  👑 관리자
                </span>
              )}
              {profile?.is_pioneer && (
                <span style={{ fontSize: '10px', fontWeight: 700, padding: '3px 9px',
                  borderRadius: '99px', background: 'rgba(251,191,36,0.15)',
                  color: C.gold, border: '1px solid rgba(251,191,36,0.3)' }}>
                  🔥 개척자
                </span>
              )}
              <span style={{ fontSize: '10px', fontWeight: 600, padding: '3px 9px',
                borderRadius: '99px', background: 'rgba(255,255,255,0.1)',
                color: attendedToday ? 'rgba(16,185,129,0.8)' : 'rgba(255,255,255,0.5)' }}>
                {attendedToday ? '✅ 오늘 출석 완료' : '⭐ 출석 +10P'}
              </span>
            </div>
          </div>
        )}

        {/* 비로그인 */}
        {!user && (
          <div style={{ borderRadius: '20px',
            background: `linear-gradient(135deg, ${C.navy}, ${C.navy2})`,
            padding: '24px 20px', marginBottom: '14px', textAlign: 'center',
            boxShadow: '0 8px 32px rgba(26,28,46,0.25)' }}>
            <div style={{ fontSize: '28px', marginBottom: '10px' }}>🎓</div>
            <div style={{ fontSize: '17px', fontWeight: 900, color: C.white, marginBottom: '6px' }}>
              특목고 입시 족보 공유
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.5)',
              marginBottom: '16px', lineHeight: 1.7 }}>
              가입 즉시 100P 지급 · 족보 2개 바로 열람
            </div>
            <button onClick={() => router.push('/wiki')}
              style={{ height: '44px', padding: '0 28px', borderRadius: '12px', border: 'none',
                background: C.purple, color: C.white, fontSize: '14px', fontWeight: 800,
                cursor: 'pointer', fontFamily: 'inherit',
                boxShadow: '0 4px 16px rgba(99,102,241,0.4)' }}>
              무료 회원가입 →
            </button>
          </div>
        )}

        {/* 빠른 메뉴 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
          {[
            { icon:'🏫', label:'입시 족보', desc:'면접·내신·합격후기', bg:'#ede9fe', action:()=>setBoard('입시') },
            { icon:'💬', label:'자유 게시판', desc:'잡담·질문·정보공유', bg:'#e0f2fe', action:()=>setBoard('자유') },
            { icon:'🛒', label:'포인트 상점', desc:'AI 도구 · PDF 자료', bg:'#fef3c7', action:()=>router.push('/shop') },
            { icon:'🏆', label:'챌린지', desc:'참여하고 포인트 받기', bg:'#dcfce7', action:()=>router.push('/challenge') },
          ].map((item, i) => (
            <div key={i} onClick={item.action}
              style={{ background: C.white, borderRadius: '12px', padding: '14px 16px',
                display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer',
                boxShadow: SHADOW, border: `1px solid ${C.gray1}` }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px',
                background: item.bg, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '20px', flexShrink: 0 }}>
                {item.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '14px', fontWeight: 800, color: C.dark, marginBottom: '2px' }}>
                  {item.label}
                </div>
                <div style={{ fontSize: '11px', color: C.gray3 }}>{item.desc}</div>
              </div>
              <div style={{ fontSize: '18px', color: C.gray2 }}>›</div>
            </div>
          ))}
        </div>

        {/* 누적 결제 배너 */}
        <div style={{ borderRadius: '12px', background: C.white, padding: '12px 16px',
          marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '12px',
          boxShadow: SHADOW, border: `1px solid ${C.gray1}` }}>
          <div style={{ fontSize: '20px' }}>💳</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '11px', color: C.gray3, marginBottom: '2px' }}>누적 결제액</div>
            <div style={{ fontSize: '16px', fontWeight: 900, color: C.purple }}>
              {Math.floor(totalSales/10000)}만 {totalSales%10000}원
              <span style={{ fontSize: '11px', fontWeight: 500, color: C.gray3, marginLeft: '8px' }}>
                {buyerCount}명 구매
              </span>
            </div>
          </div>
          <button onClick={() => router.push('/points')}
            style={{ height: '32px', padding: '0 12px', borderRadius: '8px', border: 'none',
              background: C.purple, color: C.white, fontSize: '11px', fontWeight: 700,
              cursor: 'pointer', fontFamily: 'inherit', flexShrink: 0 }}>충전</button>
        </div>

        {/* 게시판 탭 */}
        <div style={{ display: 'flex', background: C.gray1, borderRadius: '12px',
          padding: '4px', marginBottom: '14px', gap: '4px' }}>
          {(['입시', '자유'] as Board[]).map(b => (
            <button key={b} onClick={() => { setBoard(b); setActiveTab('전체') }}
              style={{ flex: 1, height: '36px', borderRadius: '9px', border: 'none',
                background: board===b ? C.white : 'transparent',
                color: board===b ? C.navy : C.gray3,
                fontSize: '13px', fontWeight: board===b ? 800 : 500,
                cursor: 'pointer', fontFamily: 'inherit',
                boxShadow: board===b ? SHADOW : 'none', transition: 'all 0.15s' }}>
              {b==='입시' ? '📚 입시 족보' : '💬 자유 게시판'}
            </button>
          ))}
        </div>

        {/* 카테고리 탭 */}
        <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', marginBottom: '12px',
          paddingBottom: '4px', scrollbarWidth: 'none' }}>
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{ flexShrink: 0, height: '32px', padding: '0 14px', borderRadius: '99px',
                border: `1.5px solid ${activeTab===tab ? C.purple : C.gray2}`,
                background: activeTab===tab ? C.purple : C.white,
                color: activeTab===tab ? C.white : C.gray4,
                fontSize: '12px', fontWeight: activeTab===tab ? 700 : 500,
                cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s' }}>
              {tab}
            </button>
          ))}
        </div>

        {/* 정렬 + 글쓰기 */}
        <div style={{ display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', marginBottom: '12px' }}>
          <div style={{ display: 'flex', gap: '6px' }}>
            {([['recent','최신'],['likes','좋아요'],['score','정확도']] as [Sort,string][]).map(([s,label]) => (
              <button key={s} onClick={() => setSort(s)}
                style={{ height: '28px', padding: '0 10px', borderRadius: '8px',
                  border: `1px solid ${sort===s ? C.navy : C.gray2}`,
                  background: sort===s ? C.navy : C.white,
                  color: sort===s ? C.white : C.gray4,
                  fontSize: '11px', fontWeight: sort===s ? 700 : 500,
                  cursor: 'pointer', fontFamily: 'inherit' }}>
                {label}
              </button>
            ))}
          </div>
          {user && (
            <button onClick={() => setShowForm(true)}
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
          refreshTrigger={refreshTrigger}
          search={search}
          activeTab={activeTab}
          sort={sort}
          isUnlocked={isAdmin}
          board={board}
          myPoints={myPoints}
          onPointsChange={refreshPoints}
        />
      </div>

      {/* 하단 네비 */}
      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50,
        background: C.white, borderTop: `1px solid ${C.gray2}`,
        height: `${BOTTOM_NAV_H}px`, display: 'flex', alignItems: 'center',
        padding: '0 8px 8px', boxShadow: '0 -4px 16px rgba(0,0,0,0.06)' }}>
        {[
          { icon:'🏠', label:'홈', path:'/wiki', active:true },
          { icon:'🏆', label:'챌린지', path:'/challenge', active:false },
          { icon:'🛒', label:'상점', path:'/shop', active:false },
          { icon:'👤', label:'프로필', path:user?`/profile/${user?.id}`:'/wiki', active:false },
        ].map((item,i) => (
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

      {/* 글쓰기 폼 */}
      <WikiPostForm
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        onSuccess={() => { setShowForm(false); setRefreshTrigger(t => t+1); refreshPoints() }}
        defaultBoard={board}
      />
    </div>
  )
}
