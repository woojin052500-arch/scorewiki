'use client'
import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  Search, CalendarCheck, ShoppingBag, Coins, Trophy, Palette,
  Home, User, PenLine, ChevronRight,
} from 'lucide-react'
import { supabase, getIsAdmin, getMyPoints } from '@/lib/supabase'
import { P, FONT, R, SHADOW } from '@/lib/theme'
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

type BoardKey = '입시' | '자유'

const QUICK_MENU = [
  { key: 'attendance', label: '출석 체크', Icon: CalendarCheck },
  { key: 'shop', label: '학습 상점', Icon: ShoppingBag },
  { key: 'points', label: '포인트', Icon: Coins },
  { key: 'challenge', label: '챌린지', Icon: Trophy },
  { key: 'avatar', label: '아바타', Icon: Palette },
] as const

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

  const handleQuickMenu = (key: string) => {
    if (key === 'attendance') { handleAttendance(); return }
    if (key === 'shop') { router.push('/shop'); return }
    if (key === 'points') { router.push('/points'); return }
    if (key === 'challenge') { router.push('/challenge'); return }
    if (key === 'avatar') { router.push('/profile/customize'); return }
  }

  const initials = (user?.user_metadata?.nickname?.[0] ?? user?.email?.[0] ?? 'U').toUpperCase()

  const ghostBtn: React.CSSProperties = {
    height: '30px', padding: '0 11px', borderRadius: R.sm,
    border: `1px solid ${P.line}`, background: P.surface,
    fontSize: '12px', fontWeight: 600, color: P.body,
    cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap',
  }
  const darkBtn: React.CSSProperties = {
    height: '30px', padding: '0 12px', borderRadius: R.sm,
    border: '1px solid #111827', background: P.ink,
    fontSize: '12px', fontWeight: 600, color: '#fff',
    cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap',
  }

  return (
    <div style={{ minHeight: '100vh', background: P.bg, fontFamily: FONT, paddingBottom: '72px' }}>

      {/* ── 상단 바 ── */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(255,255,255,0.94)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        borderBottom: `1px solid ${P.line}`,
      }}>
        <div style={{
          maxWidth: '560px', margin: '0 auto', height: '56px',
          display: 'flex', alignItems: 'center', gap: '8px', padding: '0 16px',
        }}>
          <button
            onClick={() => router.push('/')}
            aria-label="ScoreWiki 홈"
            style={{
              border: 'none', background: 'transparent', padding: 0, cursor: 'pointer',
              fontSize: '18px', fontWeight: 800, letterSpacing: '-0.6px',
              color: P.ink, fontFamily: 'inherit',
            }}>
            Score<span style={{ color: P.faint, fontWeight: 700 }}>Wiki</span>
          </button>

          <div style={{ flex: 1 }} />

          <button
            onClick={() => document.getElementById('search-input')?.focus()}
            aria-label="검색"
            style={{
              width: '32px', height: '32px', borderRadius: R.sm,
              border: 'none', background: 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', color: P.sub,
            }}>
            <Search size={18} strokeWidth={1.8} />
          </button>

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                onClick={() => router.push('/points')}
                style={{
                  display: 'flex', alignItems: 'center', gap: '4px',
                  height: '30px', padding: '0 10px', borderRadius: R.sm,
                  background: P.surface, border: `1px solid ${P.line}`,
                  cursor: 'pointer', fontFamily: 'inherit',
                }}>
                <span style={{
                  fontSize: '12px', fontWeight: 700, color: P.ink,
                  fontVariantNumeric: 'tabular-nums',
                }}>
                  {myPoints.toLocaleString()}
                </span>
                <span style={{ fontSize: '10px', fontWeight: 600, color: P.mute }}>P</span>
              </button>

              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setUserMenuOpen(v => !v)}
                  aria-label="내 메뉴"
                  style={{
                    width: '30px', height: '30px', borderRadius: '50%',
                    background: P.ink, color: '#fff', border: 'none',
                    fontSize: '12px', fontWeight: 700, cursor: 'pointer',
                    fontFamily: 'inherit',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                  {initials}
                </button>

                {userMenuOpen && (
                  <div style={{
                    position: 'absolute', top: 'calc(100% + 10px)', right: 0,
                    background: P.surface, border: `1px solid ${P.line}`,
                    borderRadius: R.lg, minWidth: '196px',
                    boxShadow: SHADOW.pop, overflow: 'hidden', zIndex: 100,
                  }}>
                    <div style={{
                      padding: '12px 14px', fontSize: '11px', color: P.mute,
                      borderBottom: `1px solid ${P.hairline}`,
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {user.email}
                    </div>
                    <div style={{
                      padding: '11px 14px', fontSize: '12px', fontWeight: 600, color: P.ink,
                      borderBottom: `1px solid ${P.hairline}`,
                      display: 'flex', justifyContent: 'space-between',
                    }}>
                      <span style={{ color: P.sub }}>내 포인트</span>
                      <span style={{ fontVariantNumeric: 'tabular-nums' }}>{myPoints.toLocaleString()}P</span>
                    </div>
                    {[
                      { label: '챌린지 방', href: '/challenge' },
                      { label: '아바타 꾸미기', href: '/profile/customize' },
                      { label: '프로필 꾸미기', href: '/shop/badges' },
                      { label: '포인트 충전', href: '/points' },
                      { label: '포인트 내역', href: '/points/history' },
                      { label: '내 프로필', href: `/profile/${user.id}` },
                    ].map(item => (
                      <button key={item.href}
                        onClick={() => { router.push(item.href); setUserMenuOpen(false) }}
                        style={{
                          width: '100%', padding: '11px 14px', border: 'none',
                          background: 'transparent', fontSize: '13px', color: P.body,
                          cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
                        }}>
                        {item.label}
                      </button>
                    ))}
                    <div style={{ borderTop: `1px solid ${P.hairline}` }}>
                      <button
                        onClick={() => { supabase.auth.signOut(); setUserMenuOpen(false) }}
                        style={{
                          width: '100%', padding: '11px 14px', border: 'none',
                          background: 'transparent', fontSize: '13px', color: P.danger,
                          cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit',
                        }}>
                        로그아웃
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '6px' }}>
              <button onClick={() => setAuthOpen(true)} style={{ ...ghostBtn, border: 'none', background: 'transparent', color: P.sub }}>
                로그인
              </button>
              <button onClick={() => setAuthOpen(true)} style={darkBtn}>
                시작하기
              </button>
            </div>
          )}
        </div>
      </header>

      {/* 출석 토스트 */}
      {attendanceMsg && (
        <div style={{
          position: 'fixed', top: '72px', left: '50%', transform: 'translateX(-50%)',
          background: P.ink, color: '#fff', padding: '10px 18px', borderRadius: R.md,
          fontSize: '12.5px', fontWeight: 600, zIndex: 200,
          boxShadow: SHADOW.pop, whiteSpace: 'nowrap',
        }}>
          {attendanceMsg}
        </div>
      )}

      <main style={{ padding: '20px 16px 0', maxWidth: '560px', margin: '0 auto' }}>

        {/* ── 히어로 ── */}
        {!user && (
          <section style={{
            background: P.surface, border: `1px solid ${P.line}`,
            borderRadius: R.xl, padding: '26px 22px 20px', marginBottom: '12px',
          }}>
            <div style={{
              fontSize: '10.5px', fontWeight: 700, letterSpacing: '0.14em',
              color: P.mute, textTransform: 'uppercase',
            }}>
              특목고 입시 족보
            </div>
            <h1 style={{
              margin: '12px 0 10px', fontSize: '25px', lineHeight: 1.32,
              letterSpacing: '-1px', fontWeight: 800, color: P.ink,
            }}>
              합격생의 면접 질문과<br />내신 컷을 한곳에서
            </h1>
            <p style={{
              margin: 0, fontSize: '13px', lineHeight: 1.7, color: P.sub,
              wordBreak: 'keep-all', overflowWrap: 'break-word',
            }}>
              과학고·외국어고·국제고·자사고 합격생이 직접 남긴 족보를 열람하고,
              내 학교 자료를 공유해 보세요.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '22px' }}>
              <button
                onClick={() => setAuthOpen(true)}
                style={{
                  height: '42px', padding: '0 20px', borderRadius: R.md,
                  background: P.ink, color: '#fff', border: 'none',
                  fontSize: '13.5px', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit',
                }}>
                무료로 시작하기
              </button>
              <button
                onClick={() => setAuthOpen(true)}
                style={{
                  border: 'none', background: 'transparent', padding: 0,
                  fontSize: '12.5px', fontWeight: 600, color: P.sub,
                  cursor: 'pointer', fontFamily: 'inherit',
                  display: 'flex', alignItems: 'center', gap: '3px',
                }}>
                로그인
                <ChevronRight size={14} strokeWidth={1.8} />
              </button>
            </div>

            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
              marginTop: '22px', paddingTop: '16px', borderTop: `1px solid ${P.hairline}`,
            }}>
              {[
                { label: '가입 즉시', value: '100P' },
                { label: '족보 등록', value: '25P' },
                { label: '족보 열람', value: '50P' },
              ].map((s, i) => (
                <div key={s.label} style={{
                  paddingLeft: i === 0 ? 0 : '14px',
                  borderLeft: i === 0 ? 'none' : `1px solid ${P.hairline}`,
                }}>
                  <div style={{ fontSize: '10.5px', color: P.mute, marginBottom: '3px' }}>{s.label}</div>
                  <div style={{
                    fontSize: '15px', fontWeight: 700, color: P.ink,
                    letterSpacing: '-0.3px', fontVariantNumeric: 'tabular-nums',
                  }}>
                    {s.value}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── 퀵 메뉴 ── */}
        <section style={{
          background: P.surface, border: `1px solid ${P.line}`,
          borderRadius: R.xl, marginBottom: '12px', overflow: 'hidden',
          display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)',
        }}>
          {QUICK_MENU.map(({ key, label, Icon }, i) => {
            const done = key === 'attendance' && attendanceChecked
            return (
              <button
                key={key}
                onClick={() => handleQuickMenu(key)}
                disabled={done}
                style={{
                  position: 'relative', padding: '15px 2px 13px',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '7px',
                  background: 'transparent', border: 'none',
                  cursor: done ? 'default' : 'pointer', fontFamily: 'inherit',
                }}>
                <Icon size={19} strokeWidth={1.6} color={done ? P.faint : P.ink} />
                <span style={{
                  fontSize: '10.5px', fontWeight: 600,
                  color: done ? P.mute : P.body, letterSpacing: '-0.2px',
                }}>
                  {done ? '출석 완료' : key === 'attendance' ? '출석 +10P' : label}
                </span>
                {i < QUICK_MENU.length - 1 && (
                  <span style={{
                    position: 'absolute', right: 0, top: '26%', height: '48%',
                    width: '1px', background: P.hairline,
                  }} />
                )}
              </button>
            )
          })}
        </section>

        {/* ── 요약 (누적 결제액 · 글쓰기) ── */}
        <section style={{
          background: P.surface, border: `1px solid ${P.line}`,
          borderRadius: R.xl, marginBottom: '16px', overflow: 'hidden',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '12px',
            padding: '14px 16px',
          }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '11px', color: P.mute, marginBottom: '3px' }}>누적 결제액</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <span style={{
                  fontSize: '17px', fontWeight: 700, color: P.ink,
                  letterSpacing: '-0.5px', fontVariantNumeric: 'tabular-nums',
                }}>
                  {totalRevenue === 0
                    ? '0원'
                    : `${Math.floor(totalRevenue / 10000)}만 ${(totalRevenue % 10000).toLocaleString()}원`}
                </span>
                <span style={{ fontSize: '12px', color: P.mute }}>{totalBuyers}명</span>
              </div>
            </div>
            <button onClick={() => router.push('/points')} style={ghostBtn}>
              충전
            </button>
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', gap: '12px',
            padding: '14px 16px', borderTop: `1px solid ${P.hairline}`,
          }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: P.ink, marginBottom: '2px' }}>
                족보를 등록하고 포인트 받기
              </div>
              <div style={{ fontSize: '11.5px', color: P.mute }}>글 작성 시 25P 즉시 지급</div>
            </div>
            <button onClick={handlePostOpen} style={darkBtn}>
              글쓰기
            </button>
          </div>
        </section>

        {/* ── 상단 광고 ── */}
        <div style={{
          background: P.bg, borderRadius: R.lg, marginBottom: '16px',
          overflow: 'hidden', border: `1px solid ${P.line}`, textAlign: 'center',
        }}>
          <div style={{
            fontSize: '9px', letterSpacing: '0.16em', color: P.faint, padding: '7px 0 2px',
          }}>
            AD
          </div>
          <KakaoAdFit adUnitId="DAN-7PA0fLrVXKXNsol4" width={320} height={100} />
        </div>

        {/* ── 게시판 전환 ── */}
        <div style={{
          display: 'flex', gap: '3px', padding: '3px',
          background: P.fillStrong, borderRadius: R.md, marginBottom: '18px',
        }}>
          {(['입시', '자유'] as BoardKey[]).map(b => (
            <button
              key={b}
              onClick={() => { setBoard(b); setActiveTab('전체') }}
              style={{
                flex: 1, height: '36px', borderRadius: R.sm,
                border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                background: board === b ? P.ink : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
              }}>
              <span style={{
                fontSize: '12.5px', fontWeight: 700,
                color: board === b ? '#fff' : P.sub,
              }}>
                {b === '입시' ? '입시 족보' : '자유 게시판'}
              </span>
              {b === '자유' && (
                <span style={{
                  fontSize: '9px', fontWeight: 700, padding: '1px 6px', borderRadius: '99px',
                  background: board === b ? 'rgba(255,255,255,0.16)' : P.surface,
                  color: board === b ? 'rgba(255,255,255,0.85)' : P.mute,
                  border: board === b ? 'none' : `1px solid ${P.line}`,
                }}>
                  무료
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── 목록 헤더: 카테고리 · 정렬 ── */}
        <div style={{
          display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
          gap: '12px', borderBottom: `1px solid ${P.line}`, marginBottom: '14px',
        }}>
          <div style={{ display: 'flex', gap: '18px', overflowX: 'auto', scrollbarWidth: 'none' }}>
            {BOARD_TABS[board].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  position: 'relative', border: 'none', background: 'transparent',
                  padding: '0 0 11px', cursor: 'pointer', fontFamily: 'inherit',
                  fontSize: '13px', fontWeight: activeTab === tab ? 700 : 500,
                  color: activeTab === tab ? P.ink : P.mute,
                  whiteSpace: 'nowrap',
                }}>
                {tab}
                {activeTab === tab && (
                  <span style={{
                    position: 'absolute', left: 0, right: 0, bottom: '-1px',
                    height: '2px', background: P.ink, borderRadius: '2px',
                  }} />
                )}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingBottom: '11px', flexShrink: 0 }}>
            {(['recent', 'likes', 'score'] as const).map(s => (
              <button
                key={s}
                onClick={() => setSort(s)}
                style={{
                  border: 'none', background: 'transparent', padding: 0,
                  cursor: 'pointer', fontFamily: 'inherit',
                  fontSize: '11.5px', fontWeight: sort === s ? 700 : 500,
                  color: sort === s ? P.ink : P.mute,
                }}>
                {s === 'recent' ? '최신' : s === 'likes' ? '좋아요' : '정확도'}
              </button>
            ))}
          </div>
        </div>

        {/* ── 검색 ── */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '10px', background: P.surface,
          border: `1px solid ${P.line}`, borderRadius: R.md, padding: '0 13px',
          marginBottom: '16px',
        }}>
          <Search size={15} strokeWidth={1.8} color={P.mute} />
          <input
            id="search-input"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="학교명이나 내용으로 검색"
            style={{
              flex: 1, border: 'none', outline: 'none', background: 'transparent',
              fontSize: '13px', color: P.ink, padding: '12px 0', fontFamily: 'inherit',
            }}
          />
        </div>

        {/* ── 자유 게시판 안내 ── */}
        {isFreeBoard && (
          <div style={{
            marginBottom: '14px', borderRadius: R.md, padding: '13px 16px',
            background: P.surface, border: `1px solid ${P.line}`,
          }}>
            <div style={{ fontSize: '12.5px', fontWeight: 700, color: P.ink, marginBottom: '2px' }}>
              자유 게시판은 무료로 열람할 수 있어요
            </div>
            <div style={{ fontSize: '11.5px', color: P.mute }}>
              잡담 · 합격후기 · 학교자랑 · 오늘의질문
            </div>
          </div>
        )}

        {/* ── 비로그인 안내 ── */}
        {!user && !isFreeBoard && (
          <div style={{
            marginBottom: '14px', borderRadius: R.md, padding: '14px 16px',
            background: P.surface, border: `1px solid ${P.line}`,
            display: 'flex', alignItems: 'center', gap: '12px',
          }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: P.ink, marginBottom: '2px' }}>
                가입하면 100P, 족보 2개 열람
              </div>
              <div style={{ fontSize: '11.5px', color: P.mute }}>포인트로 잠긴 족보를 열 수 있어요</div>
            </div>
            <button onClick={() => setAuthOpen(true)} style={darkBtn}>
              무료 가입
            </button>
          </div>
        )}

        {/* ── 포인트 부족 안내 ── */}
        {user && myPoints < 50 && !isFreeBoard && (
          <div style={{
            marginBottom: '14px', borderRadius: R.md, padding: '14px 16px',
            background: P.surface, border: `1px solid ${P.line}`,
            display: 'flex', alignItems: 'center', gap: '12px',
          }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: P.ink, marginBottom: '2px' }}>
                포인트가 부족해요
              </div>
              <div style={{ fontSize: '11.5px', color: P.mute }}>충전하면 모든 족보를 열람할 수 있어요</div>
            </div>
            <button onClick={() => router.push('/points')} style={ghostBtn}>
              충전하기
            </button>
          </div>
        )}

        {/* ── 랭킹 & D-day ── */}
        {board === '입시' && <RankingBoard onPostClick={handlePostOpen} />}
        {board === '입시' && <DdayWidget user={user} />}

        {/* ── 중간 광고 ── */}
        {board === '입시' && (
          <div style={{
            marginBottom: '16px', borderRadius: R.lg, overflow: 'hidden',
            background: P.bg, border: `1px solid ${P.line}`, textAlign: 'center',
          }}>
            <div style={{ fontSize: '9px', letterSpacing: '0.16em', color: P.faint, paddingTop: '8px' }}>
              AD
            </div>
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
        <div style={{
          marginTop: '24px', borderRadius: R.lg, overflow: 'hidden',
          background: P.bg, border: `1px solid ${P.line}`, textAlign: 'center',
        }}>
          <div style={{ fontSize: '9px', letterSpacing: '0.16em', color: P.faint, paddingTop: '7px' }}>
            AD
          </div>
          <KakaoAdFit adUnitId="DAN-7PA0fLrVXKXNsol4" width={320} height={100} />
        </div>

        {/* ── 푸터 ── */}
        <footer style={{
          marginTop: '36px', paddingTop: '24px', borderTop: `1px solid ${P.line}`,
          fontSize: '11px', color: P.mute, lineHeight: 2,
        }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: P.inkSoft, marginBottom: '6px' }}>
            우진에듀랩 (WJedulab)
          </div>
          <div>대표자 염우진 &nbsp;·&nbsp; 사업자등록번호 243-09-03290</div>
          <div>충청남도 천안시 서북구 시청로 39, 106동 1001호 (불당동, 대동다승아파트)</div>
          <div>정보통신업 / 응용 소프트웨어 개발 및 공급업, 전자상거래 소매업</div>
          <div>woojin052501@gmail.com &nbsp;·&nbsp; @adlink_official</div>

          <div style={{
            marginTop: '16px', paddingTop: '16px', borderTop: `1px solid ${P.hairline}`,
            lineHeight: 1.9,
          }}>
            <div style={{ fontWeight: 700, color: P.sub, marginBottom: '5px', fontSize: '11px' }}>
              거래 책임 고지
            </div>
            <div>
              모든 거래에 대한 책임과 환불, 민원 등은 <b style={{ color: P.sub, fontWeight: 700 }}>우진에듀랩(WJedulab)</b>에서 진행합니다.
            </div>
            <div>민원 담당자 염우진 &nbsp;·&nbsp; woojin052501@gmail.com</div>
            <div>
              포인트 소진 기한은 <b style={{ color: P.sub, fontWeight: 700 }}>결제 시점부터 1년 이내</b>이며, 미사용 포인트는 소멸됩니다.
            </div>
            <div>
              환불 처리는 <b style={{ color: P.sub, fontWeight: 700 }}>결제 수단(카드)으로만 가능</b>하며, 현금 환불은 불가합니다.
            </div>
          </div>

          <div style={{ marginTop: '16px', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
            {[
              { label: '이용약관', href: '/terms' },
              { label: '개인정보 처리방침', href: '/privacy' },
              { label: '환불 정책', href: '/refund' },
              { label: '포인트 내역', href: '/points/history' },
            ].map(item => (
              <a key={item.href} href={item.href} style={{
                color: P.sub, textDecoration: 'none', fontWeight: 600, fontSize: '11.5px',
              }}>{item.label}</a>
            ))}
          </div>
          <div style={{ marginTop: '14px', color: P.mute }}>
            © 2026 우진에듀랩 · All rights reserved.
          </div>
          <div style={{ fontSize: '10.5px', color: P.faint, marginTop: '2px' }}>
            본 서비스의 포인트는 디지털 재화이며, 소진 기한은 결제일로부터 1년입니다.
          </div>
        </footer>

      </main>

      {/* ── 글쓰기 FAB ── */}
      <button
        onClick={handlePostOpen}
        aria-label="글쓰기"
        style={{
          position: 'fixed', bottom: '84px',
          right: 'max(20px, calc(50% - 260px))',
          width: '50px', height: '50px',
          background: P.ink, color: '#fff', border: 'none',
          borderRadius: R.lg, cursor: 'pointer',
          boxShadow: '0 8px 24px rgba(17,24,39,0.24)',
          zIndex: 40, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
        <PenLine size={20} strokeWidth={1.8} />
      </button>

      {/* ── 하단 네비게이션 ── */}
      <nav style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, height: '64px',
        background: 'rgba(255,255,255,0.97)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
        borderTop: `1px solid ${P.line}`,
        zIndex: 60,
      }}>
        <div style={{
          maxWidth: '560px', margin: '0 auto', height: '100%',
          display: 'flex', alignItems: 'stretch',
        }}>
        {[
          { label: '홈', Icon: Home, active: true, action: () => router.push('/') },
          { label: '챌린지', Icon: Trophy, active: false, action: () => router.push('/challenge') },
          { label: '상점', Icon: ShoppingBag, active: false, action: () => router.push('/shop') },
          {
            label: '프로필', Icon: User, active: false,
            action: () => user ? router.push(`/profile/${user.id}`) : setAuthOpen(true),
          },
        ].map(({ label, Icon, active, action }) => (
          <button
            key={label}
            onClick={action}
            style={{
              flex: 1, border: 'none', background: 'transparent',
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', gap: '4px', cursor: 'pointer', fontFamily: 'inherit',
            }}>
            <Icon size={20} strokeWidth={active ? 2 : 1.6} color={active ? P.ink : P.mute} />
            <span style={{
              fontSize: '10px', fontWeight: active ? 700 : 500,
              color: active ? P.ink : P.mute,
            }}>
              {label}
            </span>
          </button>
          ))}
        </div>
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
